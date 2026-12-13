// Visual QA harness: bundle ONCE, render many stills, optionally tile them into a contact sheet.
// usage:
//   node tools/stills.mjs <outDir> <Comp>:<frame>[,<frame>...] [<Comp>:<frames> ...] [--sheet name] [--scale 0.5] [--props '{"id":"bhima"}']
// Frames may be ranges with a step: 0-60/10. Output PNGs are 1080x1920 (full output resolution).
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import path from 'path';
import fs from 'fs';
import { execFileSync } from 'child_process';

const args = process.argv.slice(2);
const outDir = args.shift();
let sheet = null, scale = 0.5, inputProps = {};
const jobs = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--sheet') sheet = args[++i];
  else if (args[i] === '--scale') scale = Number(args[++i]);
  else if (args[i] === '--props') inputProps = JSON.parse(args[++i]);
  else {
    const [comp, fr] = args[i].split(':');
    for (const part of fr.split(',')) {
      const m = part.match(/^(\d+)-(\d+)(?:\/(\d+))?$/);
      if (m) for (let f = +m[1]; f <= +m[2]; f += +(m[3] ?? 1)) jobs.push([comp, f]);
      else jobs.push([comp, +part]);
    }
  }
}
fs.mkdirSync(outDir, { recursive: true });
const browserExecutable = process.env.REMOTION_BROWSER || (process.platform === 'win32' ? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' : undefined);
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), webpackOverride: (c) => c });
const t1 = Date.now();
const browser = await openBrowser('chrome', { browserExecutable });
const comps = {};
const files = [];
for (const [comp, frame] of jobs) {
  comps[comp] ??= await selectComposition({ serveUrl, id: comp, inputProps, puppeteerInstance: browser, browserExecutable });
  const out = path.join(outDir, `${comp}_f${String(frame).padStart(4, '0')}.png`);
  const s = Date.now();
  await renderStill({ composition: comps[comp], serveUrl, output: out, frame, inputProps, puppeteerInstance: browser, browserExecutable, overwrite: true });
  files.push(out);
  console.log(`${out}  ${Date.now() - s}ms`);
}
await browser.close({ silent: true });
console.log(`bundle ${t1 - t0}ms, ${jobs.length} stills ${Date.now() - t1}ms`);
if (sheet) {
  execFileSync('python', ['tools/contact_sheet.py', path.join(outDir, sheet + '.png'), String(scale), ...files], { stdio: 'inherit' });
}
