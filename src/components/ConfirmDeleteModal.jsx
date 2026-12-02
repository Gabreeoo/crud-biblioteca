export function ConfirmDeleteModal({ book, onCancel, onConfirm, isDeleting = false }) {
  if (!book) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div
        className="modal-content modal-confirm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="confirm-delete-title">Excluir Livro</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="Fechar"
            disabled={isDeleting}
          >
            ✕
          </button>
        </div>

        <p className="confirm-message">
          Deseja realmente remover <strong>{book.titulo}</strong> da sua biblioteca?
        </p>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(book)}
            disabled={isDeleting}
          >
            {isDeleting ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </div>
    </div>
  );
}
