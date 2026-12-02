import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoginModal } from '../components/LoginModal';

describe('LoginModal', () => {
  it('valida campos obrigatórios antes de enviar', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn();

    render(<LoginModal isOpen={true} onClose={vi.fn()} onLogin={onLogin} />);

    await user.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'E-mail e senha são obrigatórios.',
    );
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('envia e-mail normalizado e senha ao entrar', async () => {
    const user = userEvent.setup();
    const onLogin = vi.fn().mockResolvedValueOnce({
      user: { id: 1, nome: 'Maria', email: 'maria@exemplo.com' },
      accessToken: 'token',
    });

    render(<LoginModal isOpen={true} onClose={vi.fn()} onLogin={onLogin} />);

    await user.type(screen.getByLabelText('E-mail'), 'Maria@Exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith({
        email: 'maria@exemplo.com',
        senha: 'segredo123',
      });
    });
  });

  it('exibe erro quando as credenciais são inválidas', async () => {
    const user = userEvent.setup();
    const onLogin = vi
      .fn()
      .mockRejectedValueOnce(new Error('E-mail ou senha inválidos.'));

    render(<LoginModal isOpen={true} onClose={vi.fn()} onLogin={onLogin} />);

    await user.type(screen.getByLabelText('E-mail'), 'maria@exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'errada');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'E-mail ou senha inválidos.',
    );
  });
});
