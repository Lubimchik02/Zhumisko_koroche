// One worker of a multi-process render: own Chrome (GPU on), renders frames where f % total === index, skips frames already on disk.
// usage: node render-w.js <url> <outDir> <fps> <index> <total>
const puppeteer = require('puppeteer-core'); const fs = require('fs'); const path = require('path');
const [,, url, outDir, fps, index, total] = process.argv;
(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 0,
    args: ['--hide-scrollbars', '--force-color-profile=srgb', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--use-angle=d3d11',
           '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] });
  const pg = await browser.newPage(); await pg.setViewport({ width: 1080, height: 1920 });
  await pg.goto(url, { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready);
  await pg.addStyleTag({ content: '#wrap{transform:none!important;left:0!important;top:0!important}#stage{border-radius:0!important}#ui{display:none!important}body{background:#000}' });
  const n = Math.round((await pg.evaluate('DUR')) * fps); let c = 0;
  for (let f = +index; f < n; f += +total) {
    const out = path.join(outDir, String(f).padStart(4, '0') + '.png');
    if (fs.existsSync(out)) continue;
    await pg.evaluate(t => { seek(t); }, f / fps);
    await pg.screenshot({ path: out + '.tmp.png', clip: { x: 0, y: 0, width: 1080, height: 1920 }, optimizeForSpeed: true });
    fs.renameSync(out + '.tmp.png', out);                         // never leave a half-written frame
    if (++c % 25 === 0) console.log('w' + index, c);
  }
  await browser.close(); console.log('w' + index, 'done');
})().catch(e => { console.error('w' + index, e.message); process.exit(1); });
