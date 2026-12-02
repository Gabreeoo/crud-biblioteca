import { UserModel } from '../models/userModel.js';
import { hashPassword } from '../utils/auth.js';
import { issueSession } from './authController.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

function parseRegisterPayload(body = {}) {
  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const senha = typeof body.senha === 'string' ? body.senha : '';

  if (!nome || !email || !senha) {
    return { error: 'Nome, e-mail e senha são obrigatórios.' };
  }
  if (!EMAIL_REGEX.test(email)) {
    return { error: 'Informe um e-mail válido.' };
  }
  if (senha.length < MIN_PASSWORD_LENGTH) {
    return { error: `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` };
  }

  return { data: { nome, email, senha } };
}

export const UserController = {
  async register(req, res) {
    const { data, error } = parseRegisterPayload(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    try {
      const existing = await UserModel.findByEmail(data.email);
      if (existing) {
        return res.status(409).json({ error: 'Já existe uma conta cadastrada com este e-mail.' });
      }

      const senhaHash = hashPassword(data.senha);
      const created = await UserModel.create({
        nome: data.nome,
        email: data.email,
        senhaHash,
      });

      const session = await issueSession(res, created);
      res.status(201).json(session);
    } catch (err) {
      if (err?.code === 'SQLITE_CONSTRAINT') {
        return res.status(409).json({ error: 'Já existe uma conta cadastrada com este e-mail.' });
      }
      console.error('Erro ao cadastrar usuário:', err);
      res.status(500).json({ error: 'Erro interno ao cadastrar usuário.' });
    }
  },
};
