import './FormModal.scss';

export function FormModal({
  visible,
  title,
  onClose,
  onSubmit,
  submitLabel = 'Save',
  submitting = false,
  children,
}) {
  if (!visible) {
    return null;
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <div className="form-modal" role="dialog" aria-modal="true" aria-label={title}>
      <form onSubmit={handleSubmit}>
        <header>
          <h3>{title}</h3>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </header>

        <section>{children}</section>

        <footer>
          <button type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : submitLabel}
          </button>
        </footer>
      </form>
    </div>
  );
}
