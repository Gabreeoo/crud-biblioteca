import { RefreshTokenModel } from '../models/refreshTokenModel.js';
import { UserModel } from '../models/userModel.js';
import {
  REFRESH_COOKIE_NAME,
  REFRESH_TOKEN_TTL_DAYS,
  generateRefreshToken,
  hashToken,
  parseCookies,
  signAccessToken,
  verifyPassword,
} from '../utils/auth.js';

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  };
}

export async function issueSession(res, user) {
  const accessToken = signAccessToken(user);
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(
    Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
  ).toISOString();

  await RefreshTokenModel.create({
    usuarioId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

  return {
    user: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      created_at: user.created_at,
    },
    accessToken,
  };
}

export const AuthController = {
  async login(req, res) {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';

    if (!email || !senha) {
      return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
    }

    try {
      const user = await UserModel.findByEmail(email);
      if (!user || !verifyPassword(senha, user.senha_hash)) {
        return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      }

      const session = await issueSession(res, user);
      res.json(session);
    } catch (err) {
      console.error('Erro ao realizar login:', err);
      res.status(500).json({ error: 'Erro interno ao realizar login.' });
    }
  },

  async refresh(req, res) {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[REFRESH_COOKIE_NAME];

    if (!rawToken) {
      return res.status(401).json({ error: 'Refresh token ausente.' });
    }

    try {
      const tokenHash = hashToken(rawToken);
      const stored = await RefreshTokenModel.findValidByHash(tokenHash);
      if (!stored) {
        res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
        return res.status(401).json({ error: 'Refresh token inválido ou expirado.' });
      }

      const user = await UserModel.findById(stored.usuario_id);
      if (!user) {
        res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
        return res.status(401).json({ error: 'Usuário não encontrado.' });
      }

      await RefreshTokenModel.revokeByHash(tokenHash);
      const session = await issueSession(res, user);
      res.json(session);
    } catch (err) {
      console.error('Erro ao renovar sessão:', err);
      res.status(500).json({ error: 'Erro interno ao renovar sessão.' });
    }
  },

  async logout(req, res) {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[REFRESH_COOKIE_NAME];

    try {
      if (rawToken) {
        await RefreshTokenModel.revokeByHash(hashToken(rawToken));
      }
      res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
      res.json({ ok: true });
    } catch (err) {
      console.error('Erro ao encerrar sessão:', err);
      res.status(500).json({ error: 'Erro interno ao encerrar sessão.' });
    }
  },
};
