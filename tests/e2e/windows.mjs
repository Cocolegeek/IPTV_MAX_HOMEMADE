// Le vrai logiciel (Electron) lancé sur Windows ; la page doit avoir été copiée dans desktop/app.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { scenario, report, sleep } from './scenario.mjs';

const { _electron } = createRequire(import.meta.url)('playwright');
const exe = createRequire(path.resolve('desktop/main.js'))('electron');
const OS = process.platform === 'darwin' ? 'mac' : process.platform === 'linux' ? 'linux' : 'windows', LABEL = 'logiciel ' + { mac: 'Mac', linux: 'Linux', windows: 'Windows' }[OS];
const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', ok: 'Enter', back: 'Escape' };

mkdirSync('shots', { recursive: true });
const app = await _electron.launch({ executablePath: exe, args: [...(OS === 'linux' ? ['--no-sandbox'] : []), path.resolve('desktop')] });
const page = await app.firstWindow();
await page.waitForLoadState('domcontentloaded');
await page.evaluate(() => { location.href = 'flux://app/index.html?demo=1'; }).catch(() => {}); // la navigation peut couper la réponse
await sleep(1500);
const steps = await scenario({ ev: (js) => page.evaluate(js), key: (k) => page.keyboard.press(KEYS[k]), shot: (n) => page.screenshot({ path: `shots/${OS}-${n}.png` }) }, { keys: true });
const bad = report(LABEL, steps);
await app.close().catch(() => {});
process.exit(bad ? 1 : 0);
