import { get, run } from '../config/database.js';

export const UserModel = {
  findById(id) {
    return get(
      'SELECT id, nome, email, created_at FROM usuarios WHERE id = ?',
      [id],
    );
  },

  findByEmail(email) {
    return get(
      'SELECT id, nome, email, senha_hash, created_at FROM usuarios WHERE email = ?',
      [email],
    );
  },

  async create({ nome, email, senhaHash }) {
    const result = await run(
      'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
      [nome, email, senhaHash],
    );
    return this.findById(result.lastID);
  },
};
