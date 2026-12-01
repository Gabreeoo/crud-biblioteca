import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as booksApi from '../services/booksApi';
import { LibraryView } from '../views/LibraryView';

vi.mock('../services/booksApi');

const mockBooks = [
  {
    id: 1,
    titulo: 'Dom Casmurro',
    autor: 'Machado de Assis',
    genero: 'Romance',
    nota: 5,
    capa: '',
    sinopse: 'Clássico brasileiro',
  },
  {
    id: 2,
    titulo: '1984',
    autor: 'George Orwell',
    genero: 'Distopia',
    nota: 3,
    capa: '',
    sinopse: 'Grande Irmão',
  },
];

describe('LibraryView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('carrega e exibe os livros retornados pela API', async () => {
    booksApi.getBooks.mockResolvedValueOnce(mockBooks);
    render(<LibraryView />);

    expect(await screen.findByRole('heading', { name: 'Dom Casmurro' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '1984' })).toBeInTheDocument();
    expect(screen.getByText('★ 4.0')).toBeInTheDocument();
  });

  it('filtra livros por busca e por nota mínima', async () => {
    const user = userEvent.setup();
    booksApi.getBooks.mockResolvedValueOnce(mockBooks);
    render(<LibraryView />);

    await screen.findByRole('heading', { name: 'Dom Casmurro' });

    await user.type(screen.getByLabelText('Buscar livros'), 'Orwell');
    expect(screen.queryByRole('heading', { name: 'Dom Casmurro' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '1984' })).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Buscar livros'));
    await user.selectOptions(screen.getByLabelText('Filtrar por nota mínima'), '5');
    expect(screen.getByRole('heading', { name: 'Dom Casmurro' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '1984' })).not.toBeInTheDocument();
  });

  it('cria um novo livro pela interface e atualiza a lista', async () => {
    const user = userEvent.setup();
    booksApi.getBooks.mockResolvedValueOnce([]);
    booksApi.createBook.mockResolvedValueOnce({
      id: 3,
      titulo: 'Vidas Secas',
      autor: 'Graciliano Ramos',
      genero: 'Romance',
      nota: 5,
      capa: '',
      sinopse: '',
    });

    render(<LibraryView />);
    await screen.findByText('Sua biblioteca ainda está vazia');

    await user.click(screen.getByRole('button', { name: '+ Adicionar Livro' }));
    await user.type(screen.getByLabelText(/Título/i), 'Vidas Secas');
    await user.type(screen.getByLabelText(/Autor/i), 'Graciliano Ramos');
    await user.click(screen.getByRole('button', { name: 'Criar Livro' }));

    await waitFor(() => {
      expect(booksApi.createBook).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByRole('heading', { name: 'Vidas Secas' })).toBeInTheDocument();
  });

  it('exibe banner de erro quando a API falha ao carregar', async () => {
    booksApi.getBooks.mockRejectedValueOnce(new Error('Servidor offline'));
    render(<LibraryView />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Servidor offline');
  });
});
