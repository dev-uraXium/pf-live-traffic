import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

async function main() {
  const context = await chromium.launchPersistentContext(path.resolve('.pw-profile'), {
    channel: 'chrome',
    headless: false,
    args: ['--disable-blink-features=AutomationControlled'],
  });

  const page = context.pages()[0] ?? (await context.newPage());

  const chunksDir = path.resolve('chunks');
  const captureDir = path.resolve('capture');
  fs.mkdirSync(chunksDir, { recursive: true });
  fs.mkdirSync(captureDir, { recursive: true });

  page.on('response', async (res) => {
    const url = res.request().url();
    if (url.includes('/_next/static/chunks/') && url.endsWith('.js')) {
      const name = path.basename(url.split('?')[0]);
      try {
        const body = await res.text();
        fs.writeFileSync(path.join(chunksDir, name), body);
        console.log('Saved chunk:', name, body.length);
      } catch (e) {}
    }
  });

  page.on('websocket', (ws) => {
    console.log('[WS OPEN]', ws.url());
    ws.on('framereceived', (f) => {
      if (typeof f.payload !== 'string') {
        const buf = Buffer.from(f.payload);
        console.log(`[WS RECV] ${buf.length} bytes`);
        fs.writeFileSync(path.join(captureDir, `recv-${Date.now()}-${buf.length}.bin`), buf);
      }
    });
    ws.on('framesent', (f) => {
      if (typeof f.payload !== 'string') {
        const buf = Buffer.from(f.payload);
        console.log(`[WS SEND] ${buf.length} bytes`);
        fs.writeFileSync(path.join(captureDir, `send-${Date.now()}-${buf.length}.bin`), buf);
      }
    });
  });

  console.log('Navigating to canary.project-flight.com...');
  await page.goto('https://canary.project-flight.com/', { waitUntil: 'domcontentloaded' });
  console.log('Waiting 15 seconds for traffic...');
  await page.waitForTimeout(15000);

  await context.close();
  console.log('Done.');
}

main().catch(console.error);
