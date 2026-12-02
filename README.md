# pf-live-traffic

**Project Flight's live traffic feed, on your machine, as plain JSON.** A local
viewer that taps the gateway through your own browser, decrypts it, and
re-serves it as JSON/SSE with a built-in radar map — ~300 aircraft, ~5 s
pushes, one polite connection. A [landing page](docs/index.html) lives in
`docs/` (GitHub Pages ready).

A local viewer for [Project Flight](https://canary.project-flight.com)'s live
traffic feed. A real browser opens the site, the site's own JavaScript connects
to its traffic gateway, and this tool listens in on that WebSocket, decrypts and
decodes the frames, and re-serves everything as plain JSON/SSE on
`localhost:4050` — with a built-in canvas map and table, ready for anything
else to consume (scopes, trackers, bots).

```
Project Flight servers (Roblox game)
        |
        | protobuf + AES-256-GCM over WebSocket (~every 5s)
        v
Chrome (your browser, your profile)  <-- the site's own JS opens the gateway WS
        |
        | Playwright listens to WS frames ("wire tap")
        v
gatewayDecoder.ts -- unwrap envelope -> AES-GCM decrypt -> protobuf decode
        |
        v
server.ts (Express, :4050) --> /api/aircraft /api/servers /api/events (SSE)
        |
        v
public/index.html (map + table + server dropdown) and any other consumer
```

Nothing is injected or modified — the site plays its normal traffic, the tool
just reads the frames as they arrive. See [HOW_IT_WORKS.md](HOW_IT_WORKS.md)
for the full pipeline, wire format and API.

## Setup

```bash
npm install
npx playwright install chromium   # only needed for HEADLESS=1 deployments
```

The decryption secret is **not** included in this repository — it is a constant
the Project Flight website ships to every visitor inside its own JavaScript,
and publishing someone else's key is not this project's place. Get your own
copy in about five minutes: see **[FINDING_THE_SECRET.md](FINDING_THE_SECRET.md)**,
which has a ready-to-paste prompt for any AI assistant plus manual DevTools
steps, and bundled tools that narrow the search to a couple of candidates and
verify the right one offline against a captured frame.

Then:

```bash
# macOS / Linux
export PF_GATEWAY_SECRET='<the string>'
npm start

# Windows (cmd)
set PF_GATEWAY_SECRET=<the string>
npm start
```

Open http://localhost:4050.

| Variable | Default | Meaning |
|---|---|---|
| `PF_GATEWAY_SECRET` | — | required, the gateway decryption secret |
| `PORT` | `4050` | HTTP port |
| `HEADLESS` | off | `1` = run the browser headless (servers) |
| `PF_PROFILE_DIR` | `.pw-profile` | persistent browser profile (challenge cookies survive restarts) |
| `PF_BROWSER_CHANNEL` | auto | browser channel, e.g. `chrome`; unset uses bundled Chromium |

## HTTP API

| Endpoint | Returns |
|---|---|
| `GET /api/aircraft` | `{timestamp, push_timestamp, count, aircraft: [...]}`, optionally `?server=<uuid-or-short-id>` |
| `GET /api/servers` | `{total, servers: [{id, short, aircraft}]}` sorted by count |
| `GET /api/state` | raw latest state: last frame, metrics, planes |
| `GET /api/events` | SSE: `init`, `aircraft` (~5s), `metrics`, `frame`, `status`, `error` |

Track aircraft by `roblox_username` (unique per aircraft); `server_id` is the
game-server UUID. Positions arrive as Project Flight map coordinates (`x`/`y`),
not lat/lon.

## Troubleshooting

- *`PF_GATEWAY_SECRET is not set`* — see FINDING_THE_SECRET.md.
- *Profile lock / "Opening in existing browser session"* — a previous Chrome is
  still running; close it, or delete the profile lock in `.pw-profile/`.
- *Stuck on the browser challenge* — normal on first start; the profile
  remembers it afterwards. The stream reloads the page if the gateway stalls.

## Fair use

This tool reads only what the site already sends to your own browser, at the
site's own pace (one connection, ~5s pushes). Don't run fleets of connections,
don't redistribute the site's code or the secret, and expect the wire format
(obfuscated bundles, rotating keys) to change without notice — that is part of
the deal with a unofficial integration.
