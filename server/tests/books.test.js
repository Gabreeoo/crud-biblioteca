import assert from 'node:assert/strict';
import process from 'node:process';
import { after, before, describe, it } from 'node:test';

process.env.DB_PATH = ':memory:';

const { default: app } = await import('../src/app.js');
const { initDatabase } = await import('../src/config/database.js');

describe('API Biblioteca Virtual (MVC + SQLite3 + Auth)', () => {
  let server;
  let baseUrl;
  let userAToken;
  let userBToken;
  let createdBookId;

  before(async () => {
    await initDatabase();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    const resA = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Usuário A',
        email: 'usera@exemplo.com',
        senha: 'password123',
      }),
    });
    userAToken = (await resA.json()).accessToken;

    const resB = await fetch(`${baseUrl}/api/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Usuário B',
        email: 'userb@exemplo.com',
        senha: 'password123',
      }),
    });
    userBToken = (await resB.json()).accessToken;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health retorna status ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { status: 'ok' });
  });

  it('GET /api/livros exige autenticação e retorna 401 sem token', async () => {
    const res = await fetch(`${baseUrl}/api/livros`);
    assert.equal(res.status, 401);
  });

  it('GET /api/livros inicia vazio para um usuário recém-cadastrado (sem exibir livros de outros usuários)', async () => {
    const res = await fetch(`${baseUrl}/api/livros`, {
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    assert.equal(res.status, 200);
    const livros = await res.json();
    assert.deepEqual(livros, []);
  });

  it('POST /api/livros valida campos obrigatórios e nota entre 1 e 5', async () => {
    const missingRes = await fetch(`${baseUrl}/api/livros`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ titulo: '', autor: 'Alguém', nota: 5 }),
    });
    assert.equal(missingRes.status, 400);

    const invalidRatingRes = await fetch(`${baseUrl}/api/livros`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ titulo: 'Livro', autor: 'Autor', nota: 6 }),
    });
    assert.equal(invalidRatingRes.status, 400);
  });

  it('POST /api/livros cria um livro pertencente ao usuário logado', async () => {
    const payload = {
      titulo: 'Capitães da Areia',
      autor: 'Jorge Amado',
      genero: 'Romance',
      nota: 5,
      capa: 'https://exemplo.com/capitaes.jpg',
      sinopse: 'Clássico da literatura brasileira.',
    };

    const res = await fetch(`${baseUrl}/api/livros`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify(payload),
    });

    assert.equal(res.status, 201);
    const created = await res.json();
    assert.ok(created.id);
    assert.equal(created.titulo, payload.titulo);
    createdBookId = created.id;

    const listARes = await fetch(`${baseUrl}/api/livros`, {
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    const listA = await listARes.json();
    assert.equal(listA.length, 1);

    const listBRes = await fetch(`${baseUrl}/api/livros`, {
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    const listB = await listBRes.json();
    assert.equal(listB.length, 0);
  });

  it('GET / PUT / DELETE /api/livros/:id impedem acesso de outro usuário', async () => {
    const getOther = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    assert.equal(getOther.status, 404);

    const putOther = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userBToken}`,
      },
      body: JSON.stringify({ titulo: 'Hack', autor: 'Hack', nota: 1 }),
    });
    assert.equal(putOther.status, 404);

    const delOther = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    assert.equal(delOther.status, 404);
  });

  it('PUT /api/livros/:id atualiza um livro do próprio usuário', async () => {
    const res = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        titulo: 'Capitães da Areia (Edição Especial)',
        autor: 'Jorge Amado',
        genero: 'Romance',
        nota: 4,
        capa: '',
        sinopse: 'Atualizado',
      }),
    });

    assert.equal(res.status, 200);
    const updated = await res.json();
    assert.equal(updated.titulo, 'Capitães da Areia (Edição Especial)');
    assert.equal(updated.nota, 4);
  });

  it('DELETE /api/livros/:id remove o livro do usuário e retorna 404 na segunda tentativa', async () => {
    const res = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { deleted: true, id: createdBookId });

    const secondRes = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    assert.equal(secondRes.status, 404);
  });
});
