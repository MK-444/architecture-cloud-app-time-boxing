import Modal from './Modal';

/**
 * ConfirmDialog — asks user to confirm a destructive action.
 * Props:
 *   title    string
 *   message  string
 *   name     string   — bold entity name shown in message
 *   onConfirm () => void
 *   onCancel  () => void
 *   loading   boolean
 */
export default function ConfirmDialog({ title, message, name, onConfirm, onCancel, loading }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="confirm-text">
        {message} <span className="confirm-name">"{name}"</span>?
        {title.toLowerCase().includes('time block') &&
          <> This will also delete all tasks inside it.</>}
      </p>
      <div className="modal-actions">
        <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
