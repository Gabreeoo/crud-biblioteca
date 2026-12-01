import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookModal } from '../components/BookModal';

describe('BookModal', () => {
  it('não renderiza quando isOpen é false', () => {
    render(<BookModal isOpen={false} onClose={vi.fn()} onSave={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('envia os dados preenchidos ao criar um livro', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<BookModal isOpen onClose={vi.fn()} onSave={onSave} />);

    await user.type(screen.getByLabelText(/Título/i), '  O Cortiço  ');
    await user.type(screen.getByLabelText(/Autor/i), '  Aluísio Azevedo  ');
    await user.type(screen.getByLabelText(/Gênero/i), 'Naturalismo');
    await user.click(screen.getByRole('button', { name: '4 estrelas' }));
    await user.click(screen.getByRole('button', { name: 'Criar Livro' }));

    expect(onSave).toHaveBeenCalledWith({
      titulo: 'O Cortiço',
      autor: 'Aluísio Azevedo',
      genero: 'Naturalismo',
      capa: '',
      nota: 4,
      sinopse: '',
    });
  });

  it('preenche os campos existentes no modo de edição', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const initialBook = {
      id: 10,
      titulo: '1984',
      autor: 'George Orwell',
      genero: 'Distopia',
      capa: '',
      nota: 5,
      sinopse: 'Clássico',
    };

    render(<BookModal isOpen initialBook={initialBook} onClose={vi.fn()} onSave={onSave} />);

    expect(screen.getByRole('heading', { name: 'Editar Livro' })).toBeInTheDocument();
    const titleInput = screen.getByLabelText(/Título/i);
    await user.clear(titleInput);
    await user.type(titleInput, '1984 (Edição Revisada)');
    await user.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: '1984 (Edição Revisada)',
        autor: 'George Orwell',
        nota: 5,
      })
    );
  });
});
