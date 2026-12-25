process.env.JWT_SECRET = 's'.repeat(40);
const assert = require('node:assert/strict');
const { after, before, beforeEach, mock, test } = require('node:test');
const jwt = require('jsonwebtoken');
const app = require('../server');
const User = require('../models/User');
const U = { _id: '64b000000000000000000002', role: 'user' };
let s, url;
const pedir = (r, { u, body, method = body ? 'POST' : 'GET', origin } = {}) => fetch(url + r, { method, body: body && JSON.stringify(body), headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}), ...(u ? { authorization: `Bearer ${jwt.sign({ id: u._id }, process.env.JWT_SECRET)}` } : {}) } });
before(async () => { s = app.listen(0); await new Promise((r) => s.once('listening', r)); url = `http://127.0.0.1:${s.address().port}`; });
after(() => s.close());
beforeEach(() => { mock.restoreAll(); mock.method(User, 'findById', (id) => ({ select: async () => (id === U._id ? U : null) })); });

test('el perfil pide una sesión válida', async () => {
  assert.equal((await pedir('/api/auth/profile')).status, 401);
  assert.equal((await pedir('/api/auth/profile', { u: { _id: '64b000000000000000000009' } })).status, 401); // usuario borrado
  assert.equal((await pedir('/api/auth/profile', { u: U })).status, 200);
});
test('el registro pide una contraseña de 10 caracteres', async () => {
  assert.equal((await pedir('/api/auth/register', { body: { name: 'x', email: 'x@x.es', password: '123' } })).status, 400);
});
test('solo la web propia puede llamar desde el navegador', async () => {
  assert.equal((await pedir('/', { origin: 'https://mala.example' })).headers.get('access-control-allow-origin'), null);
  assert.ok((await pedir('/', { origin: 'https://auth-system-jwt.vercel.app' })).headers.get('access-control-allow-origin'));
});
test('entrar: no acepta objetos y se bloquea al insistir', async () => {
  const m = mock.method(User, 'findOne', async () => null);
  assert.equal((await pedir('/api/auth/login', { body: { email: { $gt: '' }, password: 'x' } })).status, 401); assert.equal(m.mock.callCount(), 0);
  let e; for (let i = 0; i < 11; i++) e = (await pedir('/api/auth/login', { body: { email: 'a@a.es', password: 'x' } })).status; assert.equal(e, 429);
});
