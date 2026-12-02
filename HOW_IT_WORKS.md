# pf-traffic-viewer — how it works

A local service that taps into the live air-traffic feed of
[Project Flight](https://canary.project-flight.com), decodes it, and re-serves
it as plain JSON/SSE that anything can consume — including a map web page and
scope integrations like EuroScope.

```
Project Flight servers (Roblox game)
        |
        | protobuf + AES-256-GCM over WebSocket (~every 5s)
        v
Chrome (real browser, real profile)  <-- the site's own JS opens the gateway WS
        |
        | Playwright listens to WS frames ("wire tap")
        v
gatewayDecoder.ts  -- unwrap envelope -> AES-GCM decrypt -> protobuf decode
        |
        | EventEmitter events ('aircraft', 'metrics:update', ...)
        v
server.ts (Express, localhost:4050)  -->  /api/aircraft, /api/servers, /api/events (SSE)
        |                                     |
        v                                     v
public/index.html (map + table +        EuroScope / any external
server dropdown)                        consumer polling JSON
```

## Why a browser is involved

The gateway WebSocket (`wss://api.project-flight.com/v4/traffic/gateway`) sits
behind a browser challenge (Cloudflare-style "Just a moment..." check) and the
site's own JavaScript is what establishes the connection and performs the
handshake. Instead of reimplementing that, `trafficStream.ts` launches a real
Chrome (persistent profile in `.pw-profile/`, so login/challenge cookies
survive restarts), opens the site, waits for the challenge to clear, and then
**listens in on the WebSocket frames** with Playwright's `page.on('websocket')`.

Nothing is injected or modified — the site plays its normal traffic; we just
read the frames as they arrive.

## The decode pipeline (`gatewayDecoder.ts`)

Every binary WS frame is a `trackerdata.EncryptedMessage` protobuf with a
single field: the encrypted payload.

1. **Envelope unwrap** — tiny hand-rolled varint reader strips the protobuf
   wrapper to get the raw `data` bytes.
2. **AES-256-GCM decrypt** — the data is `12-byte IV || ciphertext+tag`.
   The key is derived from a secret found in the site's JS bundle:
   - initial key = `SHA-256(SECRET)[0..32]`
   - **the key rotates after every message**: next = `SHA-256(hex(key))[0..32]`
  - the SECRET is read from the `PF_GATEWAY_SECRET` environment variable
    (not shipped; see FINDING_THE_SECRET.md)
   - frames must therefore be decrypted strictly in arrival order
     (`decodeChain` promise guarantees this).
   - If a frame is missed, `push()` walks the rotation chain up to 8 steps to
     resync; if that fails the frame is reported as undecodable.
3. **Protobuf decode** — `gatewaySchema.ts` holds the message schema
   (field numbers, names, types) extracted from the site's JS
   (dump the site's bundles yourself with `npm run dump-chunks`). `decodeMessage()` walks
   the bytes and emits plain objects with **snake_case** field names, e.g.
   `server_id`, `roblox_username`, `on_ground`.

The result is a `ServerMessage`; when it contains `planes.planes`, that's the
full world snapshot (~300 aircraft) — a full refresh, not deltas.

## Files

| File | Purpose |
|---|---|
| `trafficStream.ts` | Playwright browser session, WS wire tap, metrics polling, gateway reconnect/reload logic. Emits events. |
| `gatewayDecoder.ts` | Envelope unwrap, AES-GCM decrypt with per-message key rotation, protobuf decode. |
| `gatewaySchema.ts` | Wire schema (field numbers/names/types) reverse-engineered from the site bundle. |
| `server.ts` | Express server on **:4050**. Static UI + JSON/SSE API. Wires stream events to SSE broadcasts. |
| `public/index.html` | Self-contained UI: canvas world map, live table, server dropdown, metrics panel. |
| `tools/` | Self-service reverse-engineering helpers: `dump-chunks.ts` saves the site's JS bundles, `find-secret.cjs` narrows the secret search, `verify-frame.cjs` checks a candidate offline. |

## Data model

One aircraft (`Plane`) has 11 fields:

`server_id` (Roblox **game server** UUID — shared by all aircraft on the same
server), `callsign`, `roblox_username` (unique per aircraft — use this as the
track key), `x`, `y` (Project Flight map coords, **not** lat/lon), `heading`,
`altitude`, `speed`, `model`, `livery`, `on_ground`.

**Servers are not a separate data source.** The site's server selector is
derived from the live traffic itself: group planes by `server_id`, count them.
The short id shown in the UI (e.g. `632b6255`) is just the first UUID segment
with braces stripped. There is no endpoint with "more" servers or aircraft —
the ~5s live push is everything.

## HTTP API (localhost:4050)

| Endpoint | What it returns |
|---|---|
| `GET /api/aircraft` | Flat snapshot: `{timestamp, push_timestamp, count, aircraft: [...]}`. Poll this (e.g. every 1s) for scope integration. |
| `GET /api/aircraft?server=<uuid-or-short-id>` | Same, filtered to one server. Both `{uuid}` form and short id work. |
| `GET /api/servers` | `{total, servers: [{id, short, aircraft}]}` sorted by count desc — what the dropdown shows. |
| `GET /api/state` | Raw latest state: last gateway frame, metrics, latest planes. |
| `GET /api/events` | **SSE** push stream: `init` (full state), `aircraft` (each ~5s push), `metrics`, `frame`, `status`, `error`. |

## EuroScope integration notes

- Poll `GET /api/aircraft` every ~1s, or consume `/api/events` (SSE) to get
  each push the moment it lands — no polling needed.
- Key tracks by `pilot` (the `roblox_username`): it is unique per aircraft.
  `server` is the game-server UUID, not an aircraft id.
- Positions arrive as Project Flight map coordinates (`x`/`y`). Converting
  them to lat/lon requires the site's map projection — not yet implemented.
- Data is a full refresh every ~5s; everything else (movement, trails) is
  client-side interpolation.

## Running

```bash
npm start          # starts Express + the browser session (headless: false)
```

Then open http://localhost:4050.

**Troubleshooting**

- `Opening in existing browser session` / profile lock: the previous Chrome
  is still running. Kill it first:
  close the leftover Chrome window (or `taskkill /IM chrome.exe /F` for the profile's one)
- If the WS drops and the site's own JS doesn't reconnect (stalled challenge),
  `trafficStream.ts` reloads the page after 5s to force a fresh gateway
  connection.
- First start may sit on the browser challenge for a while; that's normal and
  the profile remembers it afterwards.

## The map UI

`public/index.html` keeps one track per `roblox_username`, interpolates
movement between the ~5s pushes for smooth motion, and re-projects PF map
coords to the canvas. The server dropdown (`#serverSelect`) is rebuilt only
when the set of server ids actually changes (so an open dropdown isn't reset),
and filtering applies to the map, table, and aircraft count badge
(`Aircraft: 15 / 310` = filtered / total).
