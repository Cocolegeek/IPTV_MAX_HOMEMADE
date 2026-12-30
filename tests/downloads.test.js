// Téléchargements sur ordinateur (desktop/downloads.js) avec un vrai petit serveur et de vrais fichiers. Lancé aussi sous Windows (tests-supports.yml).
import { afterEach, beforeEach, expect, test } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { pack } from '../src/introdb.js';
import { estimate, sumSizes, sizeLabel } from '../src/dlsize.js';

const create = createRequire(import.meta.url)('../desktop/downloads.js');
const FILM = Buffer.from(Array.from({ length: 400000 }, (_, i) => (i * 7) % 251));
let dir, server, base, events, active, most, cutAt, dl, asked, net;
const until = async (f, ms = 8000) => { for (const t = Date.now(); Date.now() - t < ms;) { const v = f(); if (v) return v; await new Promise((ok) => setTimeout(ok, 10)); } throw new Error('rien'); };
const last = (k) => events.filter((e) => e.key === k).pop() || {};

beforeEach(async () => {
  dir = mkdtempSync(path.join(tmpdir(), 'dl-')); events = []; active = 0; most = 0; cutAt = 0; asked = []; net = true;
  server = http.createServer((q, r) => {
    asked.push(q.url);
    if (q.url.startsWith('/refus')) { r.writeHead(403); return r.end(); }
    if (q.url.startsWith('/bavard')) { r.writeHead(200, { 'content-length': FILM.length }); r.write(FILM.subarray(0, 30000)); return setTimeout(() => r.destroy(), 10); }
    if (q.url.startsWith('/absent')) { r.writeHead(404); return r.end(); }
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
  dl = create(dir, { emit: (e) => events.push(e), finished: () => {}, userAgent: 'VLC', online: () => net, waits: [20, 40, 80] });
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
test('serveur qui refuse : trois demandes, puis toute la file en pause', async () => {
  for (let i = 0; i < 10; i++) go('e' + i, `refus${i}.mp4`);
  await until(() => last('e0').state === 'error');
  await new Promise((ok) => setTimeout(ok, 300));
  expect(asked).toEqual(['/refus0.mp4', '/refus0.mp4', '/refus0.mp4']);
  expect(last('e0').error).toBe('HTTP 403');
  for (let i = 1; i < 10; i++) expect(last('e' + i).state).toBe('pause');
});
test('serveur qui coupe après quelques Ko : pas de relance sans fin', async () => {
  go('m1', 'bavard.mp4');
  await until(() => last('m1').state === 'error');
  expect(asked.length).toBe(3);
});
test('épisode absent : le suivant est tenté ; deux absents de suite : on arrête', async () => {
  go('e1', 'absent1.mp4'); go('e2');
  await until(() => last('e2').state === 'done');
  asked = [];
  for (let i = 3; i < 8; i++) go('e' + i, `absent${i}.mp4`);
  await until(() => last('e7').state === 'pause');
  expect(asked).toEqual(['/absent3.mp4', '/absent4.mp4']);
});
test('réseau perdu : on attend son retour, sans rien demander ni échouer', async () => {
  net = false; go('m1');
  await until(() => last('m1').state === 'wait' && last('m1').error === 'reseau');
  await new Promise((ok) => setTimeout(ok, 400));
  expect(asked.length).toBe(0);
  net = true;
  await until(() => last('m1').state === 'done');
});
test('repères d’intro gardés avec l’épisode : transmis au lecteur sans réseau', () => {
  const ep = { type: 'ep', season: 1, num: 2, parent: { tid: 85552 }, marks: { is: 12, ie: 74.5, cs: 3100 } };
  expect(pack([ep, { ...ep, num: 3, marks: null }])).toBe('12:74.5:-1:-1:3100|-1:-1:-1:-1:-1');
});

test('taille avant de télécharger : en-têtes seulement, redirection suivie, refus sans insister', async () => {
  expect(await dl.api.size({ url: base + 'film.mp4' })).toBe(FILM.length);
  expect(await dl.api.size({ url: base + 'ailleurs.mp4' })).toBe(FILM.length);
  const n = asked.length;
  expect(await dl.api.size({ url: base + 'refus.mp4' })).toBe(0);
  expect(asked.length).toBe(n + 1);
  expect(await dl.api.size({ url: 'file:///etc/hosts' })).toBe(0);
});

test('taille calculée avec le débit et la durée de la fiche', () => {
  expect(estimate({ bitrate: 8000, duration_secs: 7200 })).toBe(7.2e9);
  expect(estimate({ bitrate: '8000', duration: '02:00:00' })).toBe(7.2e9);
  expect(estimate({ bitrate: 8000000, duration_secs: 7200 })).toBe(7.2e9); // serveur qui donne des bit/s
  expect(estimate({ bitrate: 0, duration_secs: 7200 })).toBe(0);
  expect(estimate(null)).toBe(0);
  expect(sumSizes([{ bitrate: 4000, duration_secs: 2000 }, { bitrate: 4000, duration_secs: 2000 }, {}])).toEqual({ b: 3e9, about: 1 });
  expect(sumSizes([{}, {}])).toBe(null);
  expect(sizeLabel({ b: 7.2e9, about: 1 })).toBe('≈ 7,2 Go');
});
