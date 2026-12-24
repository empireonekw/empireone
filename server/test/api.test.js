import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Application, Message } from '../src/models.js';

const dist = new URL('../../client/dist/', import.meta.url);
let mongo, server, base;
const auth = { authorization: 'Bearer test-token' };

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  server = createApp({ adminToken: 'test-token', formLimit: 100 }).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const contact = (body) =>
  fetch(`${base}/contact`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const apply = (file, name, extra = {}) => {
  const f = new FormData();
  Object.entries({ name: 'Ayesha', email: 'a@example.com', phone: '0300', role: 'SEO', ...extra }).forEach(([k, v]) => f.set(k, v));
  if (file) f.set('resume', new Blob([file]), name);
  return fetch(`${base}/careers`, { method: 'POST', body: f });
};

test('contact message is stored', async () => {
  assert.equal((await contact({ name: 'Ali', email: 'ali@example.com', message: 'Hi' })).status, 201);
  assert.equal(await Message.countDocuments({ email: 'ali@example.com' }), 1);
});

test('contact rejects bad email, missing fields and query objects', async () => {
  const res = await contact({ name: { $gt: '' }, email: 'nope', message: 'Hi' });
  assert.equal(res.status, 400);
  const { fields } = await res.json();
  assert.ok(fields.email && fields.name);
});

test('honeypot submissions are dropped', async () => {
  const n = await Message.countDocuments();
  assert.equal((await contact({ name: 'Bot', email: 'b@b.co', message: 'x', website: 'spam' })).status, 201);
  assert.equal(await Message.countDocuments(), n);
});

test('resume round-trips and only the admin can read it', async () => {
  assert.equal((await apply('%PDF-1.7 my cv', 'cv.pdf')).status, 201);
  assert.equal((await fetch(`${base}/admin/inbox`)).status, 401);
  const { applications } = await (await fetch(`${base}/admin/inbox`, { headers: auth })).json();
  const url = `${base}/admin/resume/${applications[0]._id}`;
  assert.equal((await fetch(url)).status, 401);
  const res = await fetch(url, { headers: auth });
  assert.match(res.headers.get('content-disposition'), /attachment.*cv\.pdf/);
  assert.equal(await res.text(), '%PDF-1.7 my cv');
});

test('bad resumes are refused and nothing is stored', async () => {
  const files = () => mongoose.connection.db.collection('resumes.files').countDocuments();
  const [n, f] = [await Application.countDocuments(), await files()];
  assert.equal((await apply('<script>', 'cv.pdf')).status, 400);
  assert.equal((await apply('%PDF-', 'cv.exe')).status, 400);
  assert.equal((await apply(null)).status, 400);
  assert.equal((await apply('%PDF-', 'cv.pdf', { portfolio: 'javascript:alert(1)' })).status, 400);
  assert.equal((await apply('%PDF-' + 'x'.repeat(5 * 1024 * 1024 + 1), 'cv.pdf')).status, 400);
  assert.deepEqual([await Application.countDocuments(), await files()], [n, f]);
});

test('every built page is served at its own address', { skip: !fs.existsSync(dist) && 'run "npm run build" first' }, async () => {
  const site = base.replace('/api', '');
  const get = (url) => fetch(site + url, { redirect: 'manual' });
  const paths = [...fs.readFileSync(new URL('sitemap.xml', dist), 'utf8').matchAll(/<loc>https:\/\/empireone\.pk(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.ok(paths.length >= 30);
  for (const p of paths) {
    const res = await get(p);
    const html = await res.text();
    assert.equal(res.status, 200, p);
    assert.ok(html.includes(`<link rel="canonical" href="https://empireone.pk${p}" />`), p);
    assert.equal(html.match(/<h1/g).length, 1, p);
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)/g)) if (!/\.\w+$/.test(href)) assert.ok(paths.includes(href), `${p} links to ${href}`);
  }
  const slash = await get('/services/seo/');
  assert.equal(slash.status, 301);
  assert.equal(slash.headers.get('location'), '/services/seo');
  const missing = await get('/services/nope');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /noindex/);
});
