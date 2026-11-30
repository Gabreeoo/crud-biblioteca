import { all, get, run } from '../config/database.js';

export const BookModel = {
  findAll() {
    return all('SELECT * FROM livros ORDER BY id DESC');
  },

  findById(id) {
    return get('SELECT * FROM livros WHERE id = ?', [id]);
  },

  async create({ titulo, autor, genero, nota, capa, sinopse }) {
    const result = await run(
      'INSERT INTO livros (titulo, autor, genero, nota, capa, sinopse) VALUES (?, ?, ?, ?, ?, ?)',
      [titulo, autor, genero, nota, capa, sinopse]
    );
    return this.findById(result.lastID);
  },

  async update(id, { titulo, autor, genero, nota, capa, sinopse }) {
    const result = await run(
      `UPDATE livros
       SET titulo = ?, autor = ?, genero = ?, nota = ?, capa = ?, sinopse = ?
       WHERE id = ?`,
      [titulo, autor, genero, nota, capa, sinopse, id]
    );
    if (result.changes === 0) return null;
    return this.findById(id);
  },

  async remove(id) {
    const result = await run('DELETE FROM livros WHERE id = ?', [id]);
    return result.changes > 0;
  },
};
