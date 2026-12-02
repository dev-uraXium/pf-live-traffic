import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { ProjectFlightTrafficStream } from './trafficStream.js';
import { secretConfigured } from './gatewayDecoder.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 4050;

if (!secretConfigured()) {
    console.error(
        'PF_GATEWAY_SECRET is not set. This open-source drop does not ship the\n' +
        'decryption secret; see FINDING_THE_SECRET.md for how to find it in the\n' +
        'site\'s JS bundle, then set the variable and start again.',
    );
    process.exit(1);
}

const stream = new ProjectFlightTrafficStream({
    siteUrl: 'https://canary.project-flight.com/',
    gatewayWsUrl: 'wss://api.project-flight.com/v4/traffic/gateway',
    metricsUrl: 'https://api.project-flight.com/v4/traffic/metrics',
    metricsIntervalMs: 10_000,
    // Server/container deployments run headless with the bundled Chromium:
    // HEADLESS=1, PF_BROWSER_CHANNEL="" (or e.g. "chrome" locally).
    headless: process.env.HEADLESS === '1',
    profileDir: process.env.PF_PROFILE_DIR || path.resolve('.pw-profile'),
    channel: process.env.PF_BROWSER_CHANNEL,
});

const clients = new Set<express.Response>();

let wsConnected = false;

function broadcast(event: string, data: unknown) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const res of clients) {
        res.write(payload);
    }
}

stream.on('gateway:connected', (url) => {
    console.log('[WS Connected]', url);
    wsConnected = true;
    broadcast('status', { wsConnected: true, url });
});

stream.on('gateway:closed', () => {
    console.log('[WS Closed]');
    wsConnected = false;
    broadcast('status', { wsConnected: false });
});

stream.on('gateway:frame', (frame) => broadcast('frame', frame));
stream.on('aircraft', (data) => broadcast('aircraft', data));
stream.on('metrics:update', (metrics) => broadcast('metrics', metrics));
stream.on('error', (err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error('[Stream Error]', message);
    broadcast('error', { message });
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/state', (_req, res) => {
    res.json(stream.getState());
});

// Server list, mirroring the site's selector (derived from live traffic)
app.get('/api/servers', (_req, res) => {
    const counts = new Map<string, number>();
    for (const p of stream.getState().latestPlanes.planes ?? []) {
        if (!p.server_id) continue;
        counts.set(p.server_id, (counts.get(p.server_id) ?? 0) + 1);
    }
    const servers = [...counts.entries()]
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([id, count]) => ({
            id,
            short: id.replace(/[{}]/g, '').split('-')[0],
            aircraft: count,
        }));
    res.json({ timestamp: Date.now(), total: servers.reduce((n, s) => n + s.aircraft, 0), servers });
});

// Flat snapshot for scope integration (EuroScope etc.). Optional ?server=<uuid|short-id>
app.get('/api/aircraft', (req, res) => {
    const filter = (req.query.server as string | undefined)?.toLowerCase();
    const state = stream.getState();
    const planes = (state.latestPlanes.planes ?? []).filter((p) => {
        if (!filter) return true;
        const sid = (p.server_id || '').replace(/[{}]/g, '').toLowerCase();
        return sid === filter.replace(/[{}]/g, '').toLowerCase();
    });
    res.json({
        timestamp: Date.now(),
        push_timestamp: state.latestPlanes.timestamp,
        count: planes.length,
        aircraft: planes.map((p) => ({
            callsign: p.callsign,
            pilot: p.roblox_username,
            server: p.server_id,
            x: p.x,
            y: p.y,
            heading: p.heading,
            altitude_ft: p.altitude,
            speed_kt: p.speed,
            on_ground: p.on_ground,
            model: p.model,
            livery: p.livery,
        })),
    });
});

app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    clients.add(res);
    res.write(`event: init\ndata: ${JSON.stringify(stream.getState())}\n\n`);
    res.write(`event: status\ndata: ${JSON.stringify({ wsConnected })}\n\n`);

    req.on('close', () => {
        clients.delete(res);
    });
});

app.listen(PORT, async () => {
    console.log(`Viewer running at http://localhost:${PORT}`);
    await stream.start();
});

process.on('SIGINT', async () => {
    await stream.stop();
    process.exit(0);
});