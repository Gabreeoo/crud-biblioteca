import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RegisterModal } from '../components/RegisterModal';

describe('RegisterModal', () => {
  it('valida campos obrigatórios, e-mail inválido e senha curta antes de enviar', async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn();

    render(
      <RegisterModal isOpen={true} onClose={vi.fn()} onRegister={onRegister} />,
    );

    await user.click(screen.getByRole('button', { name: 'Cadastrar' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Nome, e-mail e senha são obrigatórios.',
    );

    await user.type(screen.getByLabelText('Nome'), 'Maria');
    await user.type(screen.getByLabelText('E-mail'), 'email-invalido');
    await user.type(screen.getByLabelText('Senha'), '123456');
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Informe um e-mail válido.');

    await user.clear(screen.getByLabelText('E-mail'));
    await user.type(screen.getByLabelText('E-mail'), 'maria@exemplo.com');
    await user.clear(screen.getByLabelText('Senha'));
    await user.type(screen.getByLabelText('Senha'), '123');
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'A senha deve ter pelo menos 6 caracteres.',
    );

    expect(onRegister).not.toHaveBeenCalled();
  });

  it('envia nome, e-mail normalizado e senha ao cadastrar', async () => {
    const user = userEvent.setup();
    const onRegister = vi.fn().mockResolvedValueOnce({
      id: 1,
      nome: 'Maria Silva',
      email: 'maria@exemplo.com',
    });

    render(
      <RegisterModal isOpen={true} onClose={vi.fn()} onRegister={onRegister} />,
    );

    await user.type(screen.getByLabelText('Nome'), '  Maria Silva  ');
    await user.type(screen.getByLabelText('E-mail'), 'Maria@Exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }));

    await waitFor(() => {
      expect(onRegister).toHaveBeenCalledWith({
        nome: 'Maria Silva',
        email: 'maria@exemplo.com',
        senha: 'segredo123',
      });
    });
  });

  it('exibe erro retornado pela API dentro do modal', async () => {
    const user = userEvent.setup();
    const onRegister = vi
      .fn()
      .mockRejectedValueOnce(new Error('Já existe uma conta cadastrada com este e-mail.'));

    render(
      <RegisterModal isOpen={true} onClose={vi.fn()} onRegister={onRegister} />,
    );

    await user.type(screen.getByLabelText('Nome'), 'Maria Silva');
    await user.type(screen.getByLabelText('E-mail'), 'maria@exemplo.com');
    await user.type(screen.getByLabelText('Senha'), 'segredo123');
    await user.click(screen.getByRole('button', { name: 'Cadastrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Já existe uma conta cadastrada com este e-mail.',
    );
  });
});
