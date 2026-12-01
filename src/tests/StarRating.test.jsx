import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { StarRating } from '../components/StarRating';

describe('StarRating', () => {
  it('renderiza 5 estrelas com as preenchidas conforme o valor', () => {
    render(<StarRating value={3} readOnly />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(5);
    expect(buttons.filter((btn) => btn.classList.contains('is-filled'))).toHaveLength(3);
  });

  it('chama onChange ao clicar em uma estrela quando editável', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StarRating value={2} onChange={onChange} />);

    await user.click(screen.getByRole('button', { name: '4 estrelas' }));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('não chama onChange quando readOnly está ativo', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StarRating value={2} onChange={onChange} readOnly />);

    const btn = screen.getByRole('button', { name: '5 estrelas' });
    expect(btn).toBeDisabled();
    await user.click(btn);
    expect(onChange).not.toHaveBeenCalled();
  });
});
