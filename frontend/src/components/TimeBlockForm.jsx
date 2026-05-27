import { useState } from 'react';
import Modal from './Modal';

const EMPTY = { title: '', date: '', start_time: '', end_time: '', description: '' };

/**
 * TimeBlockForm
 * Props:
 *   initial   object | null   — if set, editing mode
 *   onSave    (data) => Promise<void>
 *   onClose   () => void
 */
export default function TimeBlockForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial ? { ...initial } : { ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isEdit = Boolean(initial);

  return (
    <Modal title={isEdit ? 'Edit Time Block' : 'New Time Block'} onClose={onClose}>
      {error && <div className="error-bar">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label>Title *</label>
          <input value={form.title} onChange={set('title')} placeholder="e.g. Morning Focus" required />
        </div>

        <div className="field">
          <label>Date *</label>
          <input type="date" value={form.date} onChange={set('date')} required />
        </div>

        <div className="field-row">
          <div className="field">
            <label>Start Time *</label>
            <input type="time" value={form.start_time} onChange={set('start_time')} required />
          </div>
          <div className="field">
            <label>End Time *</label>
            <input type="time" value={form.end_time} onChange={set('end_time')} required />
          </div>
        </div>

        <div className="field">
          <label>Description</label>
          <textarea
            value={form.description || ''}
            onChange={set('description')}
            placeholder="Optional notes…"
          />
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Block'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
