import { chromium, BrowserContext, Page, WebSocket } from 'playwright';
import { EventEmitter } from 'events';
import path from 'path';
import { GatewayDecoder, Plane, ServerMessage } from './gatewayDecoder.js';

export interface TrafficEndpoints {
    siteUrl?: string;
    gatewayWsUrl?: string;
    metricsUrl?: string;
    metricsIntervalMs?: number;
    headless?: boolean;
    profileDir?: string;
    /** Browser channel: 'chrome' (installed Google Chrome) or '' for Playwright's bundled Chromium. */
    channel?: string;
}

export class ProjectFlightTrafficStream extends EventEmitter {
    private context: BrowserContext | null = null;
    private page: Page | null = null;
    private metricsTimer: NodeJS.Timeout | null = null;
    private reconnectTimer: NodeJS.Timeout | null = null;
    private decoder = new GatewayDecoder();
    private decodeChain: Promise<void> = Promise.resolve();

    private readonly siteUrl: string;
    private readonly gatewayWsUrl: string;
    private readonly metricsUrl: string;
    private readonly metricsIntervalMs: number;
    private readonly headless: boolean;
    private readonly profileDir: string;
    private readonly channel: string;

    private latestMetrics: unknown = null;
    private latestGatewayFrame: unknown = null;
    private latestPlanes: Plane[] = [];

    constructor(options: TrafficEndpoints = {}) {
        super();
        this.siteUrl = options.siteUrl ?? 'https://canary.project-flight.com/';
        this.gatewayWsUrl =
            options.gatewayWsUrl ?? 'wss://api.project-flight.com/v4/traffic/gateway';
        this.metricsUrl =
            options.metricsUrl ?? 'https://api.project-flight.com/v4/traffic/metrics';
        this.metricsIntervalMs = options.metricsIntervalMs ?? 10_000;
        this.headless = options.headless ?? false;
        this.profileDir = options.profileDir ?? path.resolve('.pw-profile');
        // Unset env = local default (installed Chrome); empty string = bundled Chromium.
        this.channel = options.channel ?? process.env.PF_BROWSER_CHANNEL ?? 'chrome';
    }

    async start(): Promise<void> {
        this.context = await chromium.launchPersistentContext(this.profileDir, {
            channel: this.channel || undefined,
            headless: this.headless,
            args: ['--disable-blink-features=AutomationControlled'],
        });

        const pages = this.context.pages();
        this.page = pages[0] ?? (await this.context.newPage());

        this.attachGatewayListener(this.page);

        await this.page.goto(this.siteUrl, { waitUntil: 'domcontentloaded' });
        await this.waitForChallengeClear(this.page);

        await this.pollMetrics();
        this.metricsTimer = setInterval(() => {
            void this.pollMetrics();
        }, this.metricsIntervalMs);
    }

    private attachGatewayListener(page: Page): void {
        page.on('websocket', (ws: WebSocket) => {
            if (!ws.url().includes(this.gatewayWsUrl)) return;

            if (this.reconnectTimer) {
                clearTimeout(this.reconnectTimer);
                this.reconnectTimer = null;
            }
            const connectedAt = Date.now();
            let lastText = '<none>';
            this.emit('gateway:connected', ws.url());
            this.decoder.reset();

            ws.on('framereceived', (frame) => {
                if (typeof frame.payload === 'string') {
                    lastText = frame.payload.slice(0, 200);
                    let parsed: unknown = frame.payload;
                    try {
                        parsed = JSON.parse(frame.payload);
                    } catch { }
                    this.latestGatewayFrame = parsed;
                    this.emit('gateway:frame', { timestamp: Date.now(), type: 'text', payload: parsed });
                    return;
                }

                // Binary frame: trackerdata.EncryptedMessage -> ServerMessage
                const buf = frame.payload;
                // Decode strictly in arrival order: the receive key rotates per message.
                this.decodeChain = this.decodeChain.then(async () => {
                    let decoded: ServerMessage | null = null;
                    try {
                        decoded = await this.decoder.push(buf);
                    } catch (err) {
                        this.emit('error', err);
                    }

                    if (decoded) {
                        this.emit('gateway:decoded', { timestamp: Date.now(), message: decoded });
                        const planes = decoded.planes?.planes ?? [];
                        if (planes.length > 0) {
                            this.latestPlanes = planes;
                            this.emit('aircraft', { timestamp: Date.now(), planes });
                        }
                        this.latestGatewayFrame = {
                            type: 'decoded',
                            payload: decoded.planes ? 'planes' : Object.keys(decoded).filter((k) => !['request_id', 'success', 'error_message', 'timestamp'].includes(k)).join(',') || 'none',
                            planeCount: planes.length,
                            requestId: decoded.request_id,
                        };
                        this.emit('gateway:frame', { timestamp: Date.now(), type: 'decoded', payload: this.latestGatewayFrame });
                    } else {
                        const info = {
                            byteLength: buf.length,
                            headerHex: buf.subarray(0, 16).toString('hex'),
                            base64: buf.toString('base64'),
                            decodeFailed: true,
                        };
                        this.latestGatewayFrame = info;
                        this.emit('gateway:frame', { timestamp: Date.now(), type: 'binary', payload: info });
                    }
                });
                void this.decodeChain;
            });

            ws.on('close', () => {
                console.log(`[WS Closed] uptime=${((Date.now() - connectedAt) / 1000).toFixed(1)}s lastText=${lastText}`);
                this.emit('gateway:closed', ws.url());
                this.scheduleGatewayRecovery();
            });
        });
    }

    // If the gateway WS drops and the site's own JS does not re-establish it
    // (e.g. the page stalled on a challenge), reload the page to force a
    // fresh connection. A pending recovery is cancelled by gateway:connected.
    private scheduleGatewayRecovery(): void {
        if (this.reconnectTimer) return;
        this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            if (!this.page || this.page.isClosed()) return;
            console.log('[Gateway Recovery] reloading site page...');
            this.page
                .reload({ waitUntil: 'domcontentloaded' })
                .then(() => this.waitForChallengeClear(this.page!))
                .catch((err) => this.emit('error', err));
        }, 5_000);
    }

    async pollMetrics(): Promise<unknown> {
        if (!this.page || this.page.isClosed()) return null;

        try {
            const data = await this.page.evaluate(async (url: string) => {
                const res = await fetch(url, {
                    method: 'GET',
                    credentials: 'include',
                    headers: { Accept: 'application/json, text/plain, */*' },
                });

                if (!res.ok) {
                    throw new Error(`Metrics HTTP ${res.status} ${res.statusText}`);
                }

                const ct = res.headers.get('content-type') || '';
                return ct.includes('application/json') ? await res.json() : await res.text();
            }, this.metricsUrl);

            this.latestMetrics = data;
            this.emit('metrics:update', {
                timestamp: Date.now(),
                data,
            });
            return data;
        } catch (err) {
            this.emit('error', err);
            return null;
        }
    }

    private async waitForChallengeClear(page: Page): Promise<void> {
        await page.waitForFunction(
            () => {
                const title = document.title.toLowerCase();
                const text = document.body?.innerText?.toLowerCase() ?? '';
                const blocked =
                    title.includes('just a moment') ||
                    text.includes('checking your browser') ||
                    text.includes('verify you are human');
                return !blocked && document.readyState !== 'loading';
            },
            { timeout: 30_000 }
        );
    }

    getState() {
        return {
            latestGatewayFrame: this.latestGatewayFrame,
            latestMetrics: this.latestMetrics,
            latestPlanes: {
                timestamp: Date.now(),
                planes: this.latestPlanes,
            },
        };
    }

    async stop(): Promise<void> {
        if (this.metricsTimer) {
            clearInterval(this.metricsTimer);
            this.metricsTimer = null;
        }
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        await this.context?.close();
        this.page = null;
        this.context = null;
    }
}