import assert from 'node:assert/strict';
import process from 'node:process';
import { after, before, describe, it } from 'node:test';

process.env.DB_PATH = ':memory:';

const { default: app } = await import('../src/app.js');
const { initDatabase } = await import('../src/config/database.js');

function extractCookie(setCookieHeader, name) {
  if (!setCookieHeader) return null;
  const match = setCookieHeader.match(new RegExp(`${name}=([^;]+)`));
  return match ? `${name}=${match[1]}` : null;
}

describe('API Autenticação e Cadastro (/api/usuarios & /api/auth)', () => {
  let server;
  let baseUrl;
  let refreshCookie;

  before(async () => {
    await initDatabase();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('POST /api/usuarios valida campos obrigatórios, e-mail e tamanho mínimo da senha', async () => {
    const missingRes = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: '', email: 'maria@exemplo.com', senha: '123456' }),
    });
    assert.equal(missingRes.status, 400);

    const invalidEmailRes = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: 'Maria', email: 'email-invalido', senha: '123456' }),
    });
    assert.equal(invalidEmailRes.status, 400);

    const shortPasswordRes = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome: 'Maria', email: 'maria@exemplo.com', senha: '123' }),
    });
    assert.equal(shortPasswordRes.status, 400);
  });

  it('POST /api/usuarios cria uma nova conta, retorna accessToken e define cookie de refresh token', async () => {
    const res = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Maria Silva',
        email: 'Maria.Silva@Exemplo.com',
        senha: 'segredo123',
      }),
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    assert.ok(body.accessToken);
    assert.ok(body.user.id);
    assert.equal(body.user.nome, 'Maria Silva');
    assert.equal(body.user.email, 'maria.silva@exemplo.com');
    assert.equal(body.user.senha, undefined);
    assert.equal(body.user.senha_hash, undefined);

    refreshCookie = extractCookie(res.headers.get('set-cookie'), 'refreshToken');
    assert.ok(refreshCookie);
  });

  it('POST /api/usuarios retorna 409 ao tentar cadastrar e-mail duplicado', async () => {
    const res = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Outra Maria',
        email: 'maria.silva@exemplo.com',
        senha: 'outrasenha',
      }),
    });

    assert.equal(res.status, 409);
    const body = await res.json();
    assert.ok(body.error);
  });

  it('POST /api/auth/login autentica com credenciais válidas e rejeita inválidas', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maria.silva@exemplo.com', senha: 'errada' }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'maria.silva@exemplo.com', senha: 'segredo123' }),
    });
    assert.equal(okRes.status, 200);
    const body = await okRes.json();
    assert.ok(body.accessToken);
    assert.equal(body.user.email, 'maria.silva@exemplo.com');

    refreshCookie = extractCookie(okRes.headers.get('set-cookie'), 'refreshToken');
    assert.ok(refreshCookie);
  });

  it('POST /api/auth/refresh renova accessToken e rotaciona o refresh token', async () => {
    const oldCookie = refreshCookie;
    const res = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: oldCookie },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.accessToken);
    assert.equal(body.user.email, 'maria.silva@exemplo.com');

    const newCookie = extractCookie(res.headers.get('set-cookie'), 'refreshToken');
    assert.ok(newCookie);
    assert.notEqual(newCookie, oldCookie);
    refreshCookie = newCookie;

    const reuseRes = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: oldCookie },
    });
    assert.equal(reuseRes.status, 401);
  });

  it('POST /api/auth/logout revoga o refresh token atual', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: refreshCookie },
    });
    assert.equal(res.status, 200);

    const refreshAfterLogout = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: refreshCookie },
    });
    assert.equal(refreshAfterLogout.status, 401);
  });
});
