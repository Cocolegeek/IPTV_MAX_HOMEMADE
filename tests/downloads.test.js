// Téléchargements sur ordinateur (desktop/downloads.js) avec un vrai petit serveur et de vrais fichiers. Lancé aussi sous Windows (tests-supports.yml).
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { pack } from '../src/introdb.js';

const create = createRequire(import.meta.url)('../desktop/downloads.js');
const FILM = Buffer.from(Array.from({ length: 400000 }, (_, i) => (i * 7) % 251));
let dir, server, base, events, active, most, cutAt, dl;
const until = async (f, ms = 8000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = f(); if (v) return v; await new Promise((ok) => setTimeout(ok, 10)); } throw new Error('rien'); };
const last = (k) => events.filter((e) => e.key === k).pop() || {};

beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'dl-')); events = []; active = 0; most = 0; cutAt = 0;
  server = http.createServer((q, r) => {
    if (q.url === '/absent.mp4') { r.writeHead(404); return r.end(); }
    if (q.url === '/ailleurs.mp4') { r.writeHead(302, { location: '/film.mp4' }); return r.end(); }
    active++; most = Math.max(most, active);
    // Un envoi compte jusqu'à son dernier octet remis : le client peut enchaîner avant que ce serveur ait refermé sa réponse.
    let sending = true;
    const sent = () => { if (sending) { sending = false; active--; } };
    r.on('close', sent);
    const from = +((/bytes=(\d+)-/.exec(q.headers.range || '') || [])[1] || 0);
    if (from >= FILM.length) { r.writeHead(416, { 'content-range': `bytes */${FILM.length}` }); return r.end(); }
    r.writeHead(from ? 206 : 200, { 'content-length': FILM.length - from });
    let at = from;
    const tick = () => {
      if (r.destroyed) return;
      if (cutAt && at >= cutAt) { cutAt = 0; return r.destroy(); }
      const part = FILM.subarray(at, at += 20000);
      if (at >= FILM.length) { sent(); return r.end(part); }
      r.write(part); setTimeout(tick, 5);
    };
    tick();
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  base = `http://127.0.0.1:${server.address().port}/`;
  dl = create(dir, { emit: (e) => events.push(e), finished: () => {}, userAgent: 'VLC', tryDelay: 50 });
});
afterEach(() => { dl.api.pauseAll(); server.closeAllConnections(); server.close(); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
const go = (key, file = 'film.mp4') => dl.api.start({ key, url: base + file, ext: 'mp4', title: key });

test('fichier complet et identique, redirection suivie', async () => {
  go('m1', 'ailleurs.mp4');
  await until(() => last('m1').state === 'done');
  expect(readFileSync(last('m1').path).equals(FILM)).toBe(true);
  expect(dl.owns(last('m1').path)).toBe(true);
  expect(dl.owns(path.join(dir, '..', 'autre.mp4'))).toBe(false);
});
test('pause puis reprise au même endroit', async () => {
  go('m1');
  await until(() => readdirSync(dir).includes('m1.part') && readFileSync(path.join(dir, 'm1.part')).length > 60000);
  dl.api.pause({ key: 'm1' });
  await until(() => last('m1').state === 'pause');
  expect(last('m1').done).toBeGreaterThan(0);
  go('m1');
  await until(() => last('m1').state === 'done');
  expect(readFileSync(last('m1').path).equals(FILM)).toBe(true);
});
test('coupure : reprise seule', async () => {
  cutAt = 120000; go('m1');
  await until(() => last('m1').state === 'done');
  expect(readFileSync(last('m1').path).equals(FILM)).toBe(true);
});
test('un seul à la fois ; un film en attente se met en pause', async () => {
  go('m1'); go('m2'); go('m3');
  expect(last('m2').state).toBe('wait');
  dl.api.pause({ key: 'm3' });
  expect(last('m3').state).toBe('pause');
  await until(() => last('m2').state === 'done');
  expect(most).toBe(1);
  expect((await dl.api.list()).files.map((f) => f.name).sort()).toEqual(['m1.mp4', 'm2.mp4']);
});
test('fichier absent du serveur : pas d’insistance ; suppression', async () => {
  go('m9', 'absent.mp4');
  await until(() => last('m9').state === 'error');
  expect(last('m9').error).toBe('HTTP 404');
  go('m1'); await until(() => last('m1').state === 'done');
  await dl.api.remove({ key: 'm1' });
  expect(existsSync(path.join(dir, 'm1.mp4'))).toBe(false);
});
test('repères d’intro gardés avec l’épisode : transmis au lecteur sans réseau', () => {
  const ep = { type: 'ep', season: 1, num: 2, parent: { tid: 85552 }, marks: { is: 12, ie: 74.5, cs: 3100 } };
  expect(pack([ep, { ...ep, num: 3, marks: null }])).toBe('12:74.5:-1:-1:3100|-1:-1:-1:-1:-1');
});
