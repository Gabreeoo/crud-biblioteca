import { get, run } from '../config/database.js';

export const RefreshTokenModel = {
  async create({ usuarioId, tokenHash, expiresAt }) {
    await run(
      'INSERT INTO refresh_tokens (usuario_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [usuarioId, tokenHash, expiresAt],
    );
  },

  findValidByHash(tokenHash) {
    return get(
      `SELECT id, usuario_id, token_hash, expires_at
       FROM refresh_tokens
       WHERE token_hash = ?
         AND revoked_at IS NULL
         AND datetime(expires_at) > datetime('now')`,
      [tokenHash],
    );
  },

  async revokeByHash(tokenHash) {
    await run(
      "UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = ? AND revoked_at IS NULL",
      [tokenHash],
    );
  },
};
