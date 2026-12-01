import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookCard } from '../components/BookCard';

const sampleBook = {
  id: 1,
  titulo: 'Dom Casmurro',
  autor: 'Machado de Assis',
  genero: 'Romance',
  nota: 5,
  capa: 'https://exemplo.com/dom.jpg',
};

describe('BookCard', () => {
  it('exibe título, autor, capa e nota do livro', () => {
    render(
      <BookCard book={sampleBook} onSelect={vi.fn()} onEdit={vi.fn()} onDelete={vi.fn()} />
    );

    expect(screen.getByText('Dom Casmurro')).toBeInTheDocument();
    expect(screen.getByText('Machado de Assis')).toBeInTheDocument();
    expect(screen.getByText('5.0')).toBeInTheDocument();
    expect(screen.getByAltText('Capa do livro Dom Casmurro')).toHaveAttribute(
      'src',
      'https://exemplo.com/dom.jpg'
    );
  });

  it('exibe capa alternativa quando não há URL de capa', () => {
    render(
      <BookCard
        book={{ ...sampleBook, capa: '' }}
        onSelect={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.queryByRole('img', { name: /Capa do livro/i })).not.toBeInTheDocument();
    expect(screen.getAllByText('Dom Casmurro').length).toBeGreaterThanOrEqual(1);
  });

  it('dispara callbacks de selecionar, editar e excluir', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <BookCard book={sampleBook} onSelect={onSelect} onEdit={onEdit} onDelete={onDelete} />
    );

    await user.click(screen.getByLabelText('Editar Dom Casmurro'));
    expect(onEdit).toHaveBeenCalledWith(sampleBook);
    expect(onSelect).not.toHaveBeenCalled();

    await user.click(screen.getByLabelText('Excluir Dom Casmurro'));
    expect(onDelete).toHaveBeenCalledWith(sampleBook);
    expect(onSelect).not.toHaveBeenCalled();

    await user.click(screen.getByText('Dom Casmurro'));
    expect(onSelect).toHaveBeenCalledWith(sampleBook);
  });
});
