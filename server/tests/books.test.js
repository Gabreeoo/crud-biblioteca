import assert from 'node:assert/strict';
import process from 'node:process';
import { after, before, describe, it } from 'node:test';

process.env.DB_PATH = ':memory:';

const { default: app } = await import('../src/app.js');
const { initDatabase } = await import('../src/config/database.js');

describe('API Biblioteca Virtual (MVC + SQLite3)', () => {
  let server;
  let baseUrl;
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

  it('GET /api/livros lista os 4 livros iniciais (seed)', async () => {
    const res = await fetch(`${baseUrl}/api/livros`);
    assert.equal(res.status, 200);
    const livros = await res.json();
    assert.equal(Array.isArray(livros), true);
    assert.equal(livros.length, 4);
  });

  it('POST /api/livros valida campos obrigatórios e nota entre 1 e 5', async () => {
    const missingRes = await fetch(`${baseUrl}/api/livros`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: '', autor: 'Alguém', nota: 5 }),
    });
    assert.equal(missingRes.status, 400);

    const invalidRatingRes = await fetch(`${baseUrl}/api/livros`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: 'Livro', autor: 'Autor', nota: 6 }),
    });
    assert.equal(invalidRatingRes.status, 400);
  });

  it('POST /api/livros cria um novo livro no banco', async () => {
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
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    assert.equal(res.status, 201);
    const created = await res.json();
    assert.ok(created.id);
    assert.equal(created.titulo, payload.titulo);
    assert.equal(created.autor, payload.autor);
    assert.equal(created.nota, 5);
    createdBookId = created.id;
  });

  it('GET /api/livros/:id retorna o livro criado e 404 quando inexistente', async () => {
    const res = await fetch(`${baseUrl}/api/livros/${createdBookId}`);
    assert.equal(res.status, 200);
    const book = await res.json();
    assert.equal(book.id, createdBookId);

    const notFoundRes = await fetch(`${baseUrl}/api/livros/999999`);
    assert.equal(notFoundRes.status, 404);
  });

  it('PUT /api/livros/:id atualiza um livro existente', async () => {
    const res = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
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

  it('DELETE /api/livros/:id remove o livro e retorna 404 na segunda tentativa', async () => {
    const res = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'DELETE',
    });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { deleted: true, id: createdBookId });

    const secondRes = await fetch(`${baseUrl}/api/livros/${createdBookId}`, {
      method: 'DELETE',
    });
    assert.equal(secondRes.status, 404);
  });
});
