import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { after, before, test } from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { verifySut } from './verify-sut.mjs';

const directory = process.env.HW06_SUT_DIR;
const studentId = process.env.HW06_STUDENT_ID;
if (!/^\d+$/.test(studentId ?? '')) throw new Error('Set HW06_STUDENT_ID.');
verifySut(directory, 'ci-baseline');

const entry = resolve(directory, 'backend/server.js');
const requireFromSut = createRequire(entry);
const fixturePassword = 'Fixture123!';
const newPassword = 'FixtureFresh1!';
let listener;
let appDatabase;
let baseUrl;
let fixtureDatabase;

before(async () => {
  // Keep the real Express app and generated SQLite data in this test process.
  const express = requireFromSut('express');
  const listen = express.application.listen;
  express.application.listen = function (_port, callback) {
    listener = listen.call(this, 0, '127.0.0.1', callback);
    return listener;
  };
  try {
    requireFromSut(entry);
  } finally {
    express.application.listen = listen;
  }
  appDatabase = requireFromSut('./database');
  if (!listener.listening) await once(listener, 'listening');
  baseUrl = `http://127.0.0.1:${listener.address().port}`;
  const ready = await send('/api/categories');
  assert.equal(ready.status, 200);
  assert.ok(ready.body.length > 0, 'Seed categories must exist.');
  execFileSync(process.execPath, ['scripts/seed-hw06.mjs'], { stdio: 'pipe' });
  fixtureDatabase = new DatabaseSync(resolve(directory, 'backend/database.sqlite'));
});

after(async () => {
  fixtureDatabase?.close();
  if (listener) await new Promise((done, fail) => listener.close(error => error ? fail(error) : done()));
  if (appDatabase) await new Promise((done, fail) => appDatabase.close(error => error ? fail(error) : done()));
});

async function send(path, { body, bearer } = {}) {
  const headers = { 'X-Student-Id': studentId };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${baseUrl}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  return { status: response.status, body: await response.json() };
}

async function signIn(email, password = fixturePassword) {
  const response = await send('/api/login', { body: { email, password } });
  assert.equal(response.status, 200);
  assert.ok(typeof response.body.token === 'string' && response.body.token.length > 0);
  return response.body.token;
}

async function issueCode(email) {
  const response = await send('/api/forgot-password', { body: { email } });
  assert.equal(response.status, 200);
  assert.ok(typeof response.body.resetToken === 'string' && /^\d{6}$/.test(response.body.resetToken));
  return response.body.resetToken;
}

function resetOwnPassword(email, resetToken) {
  return send('/api/reset-password', { body: { email, resetToken, newPassword } });
}

test('CTRL-FR03-01 successful reset clears the OTP and expiration state', async t => {
  const email = 'reset59@hw06.test';
  const code = await issueCode(email);
  const result = await resetOwnPassword(email, code);
  assert.equal(result.status, 200);
  const state = fixtureDatabase.prepare('SELECT reset_token, reset_expires_at FROM users WHERE email = ?').get(email);
  assert.equal(state.reset_token, null);
  assert.equal(state.reset_expires_at, null);
  await signIn(email, newPassword);
  t.diagnostic(`Loopback fixture: ${baseUrl}.`);
  t.diagnostic('HTTP 200 for reset and new login. The stored OTP and expiration were cleared.');
});

test('CTRL-FR03-02 an expired code for the same fixture account leaves its password intact', async t => {
  const email = 'reset60@hw06.test';
  const code = await issueCode(email);
  const expires = fixtureDatabase.prepare('SELECT reset_expires_at FROM users WHERE email = ?').get(email);
  assert.ok(expires.reset_expires_at > Date.now(), 'Newly issued code must have a future expiration.');
  const markExpired = fixtureDatabase.prepare('UPDATE users SET reset_expires_at = ? WHERE email = ?');
  assert.equal(Number(markExpired.run(Date.now() - 1000, email).changes), 1);
  const result = await resetOwnPassword(email, code);
  assert.equal(result.status, 400);
  await signIn(email);
  t.diagnostic('HTTP 400 for expired code. HTTP 200 when signing in with the previous fixture password.');
});

test('CTRL-FR11-01 authenticated owner can view their own fixture order', async t => {
  const bearer = await signIn('a@hw06.test');
  const { status, body } = await send('/api/orders/71001', { bearer });
  assert.equal(status, 200);
  assert.equal(body.id, 71001);
  assert.equal(body.status, 'pending');
  assert.equal(body.total_amount, 101000);
  t.diagnostic('HTTP 200 with the expected owner fixture fields.');
});

test('CTRL-FR11-02 detail requires authentication even for a reserved unused order ID', async t => {
  const unusedId = 79999;
  assert.equal(fixtureDatabase.prepare('SELECT id FROM orders WHERE id = ?').get(unusedId), undefined);
  const { status, body } = await send(`/api/orders/${unusedId}`);
  assert.equal(status, 401);
  assert.deepEqual(Object.keys(body), ['error']);
  t.diagnostic('HTTP 401, with only an error field and no order response.');
});

test('CTRL-FR16-01 a regular user with an empty import is denied before body validation', async t => {
  const body = { products: [] };
  const count = fixtureDatabase.prepare('SELECT count(*) AS total FROM products');
  const before = count.get().total;
  const user = await signIn('a@hw06.test');
  const admin = await signIn('admin@eshop.com', 'Admin123!');
  const denied = await send('/api/admin/import-products', { body, bearer: user });
  const validation = await send('/api/admin/import-products', { body, bearer: admin });
  assert.equal(denied.status, 403);
  assert.equal(validation.status, 400);
  assert.equal(count.get().total, before);
  t.diagnostic('Regular user: HTTP 403. Admin: HTTP 400 for the same empty body. Product count was unchanged.');
});
