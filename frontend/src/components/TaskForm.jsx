import { useState } from 'react';
import Modal from './Modal';

const EMPTY = { title: '', priority: 'medium', estimated_minutes: '', is_done: false };

/**
 * TaskForm
 * Props:
 *   initial      object | null
 *   timeblockId  string
 *   onSave       (data) => Promise<void>
 *   onClose      () => void
 */
export default function TaskForm({ initial, timeblockId, onSave, onClose }) {
  const [form, setForm] = useState(
    initial
      ? { ...initial, estimated_minutes: initial.estimated_minutes ?? '' }
      : { ...EMPTY }
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = {
        ...form,
        timeblock_id: timeblockId,
        estimated_minutes: form.estimated_minutes ? Number(form.estimated_minutes) : undefined,
      };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isEdit = Boolean(initial);

  return (
    <Modal title={isEdit ? 'Edit Task' : 'New Task'} onClose={onClose}>
      {error && <div className="error-bar">{error}</div>}
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label>Title *</label>
          <input value={form.title} onChange={set('title')} placeholder="e.g. Write report" required />
        </div>

        <div className="field-row">
          <div className="field">
            <label>Priority</label>
            <select value={form.priority} onChange={set('priority')}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="field">
            <label>Est. Minutes</label>
            <input
              type="number"
              min="1"
              value={form.estimated_minutes}
              onChange={set('estimated_minutes')}
              placeholder="e.g. 30"
            />
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
