// Pictures of a page (its text, or its address), taken with the Chrome that is on this computer. Used by the other tools and the tests.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const CHROME = process.env.CHROME || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync) || 'chrome';

export async function withPage(html, { width = 1200, height = 800, scale = 1, dark = false, still = false }, use) {
  const dir = mkdtempSync(join(tmpdir(), 'pawfile-')), file = join(dir, 'page.html');
  if (!/^(file|https?):/.test(html)) writeFileSync(file, html);
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`, '--no-first-run', '--hide-scrollbars', '--allow-file-access-from-files', ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let ws;
  try {
    const url = await new Promise((ok, no) => {
      let text = ''; const late = setTimeout(() => no(new Error('Chrome did not start')), 20000);
      chrome.stderr.on('data', d => { text += d; const m = text.match(/ws:\/\/\S+/); if (m) { clearTimeout(late); ok(m[0]); } });
    });
    const port = new URL(url).port;
    const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
    ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
    let n = 0; const waiting = new Map(), events = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id) { const [ok, no] = waiting.get(d.id); waiting.delete(d.id); d.error ? no(new Error(d.error.message)) : ok(d.result); } else events.push(d); };
    const send = (method, params = {}) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params })); });
    await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' }] });
    await send('Page.navigate', { url: /^(file|https?):/.test(html) ? html : 'file://' + file });
    const js = async code => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    for (let i = 0; i < 100; i++) { if (await js(`document.readyState==='complete'&&location.href!=='about:blank'`)) break; await new Promise(r => setTimeout(r, 50)); }
    const shot = async (to, clip) => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, ...(clip ? { clip: { scale: 1, ...clip } } : {}) }); if (to) writeFileSync(to, Buffer.from(r.data, 'base64')); return r.data; };
    return await use({ js, shot, send, events });
  } finally {
    // nothing may stay open, or the program that asked for the pictures never ends
    ws?.close(); const gone = new Promise(r => chrome.once('exit', r)); chrome.kill(); await Promise.race([gone, new Promise(r => setTimeout(r, 2000).unref())]); chrome.stderr.destroy(); chrome.unref();
    try { rmSync(dir, { recursive: true, force: true }); } catch { /* Chrome is still letting go */ } }
}
