import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { timeBlockApi, taskApi } from '../api/index.js';
import TimeBlockForm from '../components/TimeBlockForm';
import TaskForm      from '../components/TaskForm';
import ConfirmDialog from '../components/ConfirmDialog';

const PRIORITY_CLASS = { high: 'badge-high', medium: 'badge-medium', low: 'badge-low' };

export default function TimeBlockDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [block, setBlock]           = useState(null);
  const [tasks, setTasks]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);

  // modals
  const [editBlock, setEditBlock]         = useState(false);
  const [deleteBlock, setDeleteBlock]     = useState(false);
  const [deletingBlock, setDeletingBlock] = useState(false);

  const [showAddTask, setShowAddTask]     = useState(false);
  const [editTask, setEditTask]           = useState(null);   // task object
  const [deleteTask, setDeleteTask]       = useState(null);   // { id, title }
  const [deletingTask, setDeletingTask]   = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const loadBlock = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const b = await timeBlockApi.get(id);
      setBlock(b);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadTasks = useCallback(async () => {
    try {
      const res = await taskApi.list({ timeblock_id: id, pageSize: 100 });
      setTasks(res.itemList || []);
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useEffect(() => {
    loadBlock();
    loadTasks();
  }, [loadBlock, loadTasks]);

  // ── Block handlers ──────────────────────────────────────────────────────────
  const handleUpdateBlock = async (data) => {
    await timeBlockApi.update({ ...data, id });
    await loadBlock();
  };

  const handleDeleteBlock = async () => {
    setDeletingBlock(true);
    try {
      await timeBlockApi.delete(id);
      navigate('/');
    } catch (e) {
      setError(e.message);
      setDeletingBlock(false);
    }
  };

  // ── Task handlers ───────────────────────────────────────────────────────────
  const handleCreateTask = async (data) => {
    await taskApi.create(data);
    await loadTasks();
  };

  const handleUpdateTask = async (data) => {
    await taskApi.update({ ...data, id: editTask.id });
    await loadTasks();
  };

  const handleToggleDone = async (task) => {
    try {
      await taskApi.update({ id: task.id, is_done: !task.is_done });
      await loadTasks();
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTask) return;
    setDeletingTask(true);
    try {
      await taskApi.delete(deleteTask.id);
      setDeleteTask(null);
      await loadTasks();
    } catch (e) {
      setError(e.message);
    } finally {
      setDeletingTask(false);
    }
  };

  // ── Derived stats ────────────────────────────────────────────────────────────
  const doneCount  = tasks.filter((t) => t.is_done).length;
  const totalMins  = tasks.reduce((s, t) => s + (t.estimated_minutes || 0), 0);
  const progress   = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  // ── Render ──────────────────────────────────────────────────────────────────
  if (loading) return <div className="page"><div className="spinner" /></div>;
  if (error && !block) return (
    <div className="page">
      <div className="error-bar">{error}</div>
      <Link to="/" className="back-link">← Back to Schedule</Link>
    </div>
  );

  return (
    <div className="page">
      <Link to="/" className="back-link">← Schedule</Link>

      {error && <div className="error-bar">{error}</div>}

      {/* Header */}
      <div className="detail-header">
        <div>
          <div className="card-date">{block.date}</div>
          <h1 className="page-title">{block.title}</h1>
        </div>
        <div className="detail-header-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => setEditBlock(true)}>
            Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => setDeleteBlock(true)}>
            Delete
          </button>
        </div>
      </div>

      {/* Meta row */}
      <div className="detail-meta">
        <div className="detail-meta-item">
          <span className="detail-meta-label">Time</span>
          <span className="detail-meta-value">{block.start_time} – {block.end_time}</span>
        </div>
        <div className="detail-meta-item">
          <span className="detail-meta-label">Tasks</span>
          <span className="detail-meta-value">{doneCount} / {tasks.length} done</span>
        </div>
        {totalMins > 0 && (
          <div className="detail-meta-item">
            <span className="detail-meta-label">Est. Total</span>
            <span className="detail-meta-value">{totalMins} min</span>
          </div>
        )}
        <div className="detail-meta-item">
          <span className="detail-meta-label">Progress</span>
          <span className="detail-meta-value">{progress}%</span>
        </div>
        {block.description && (
          <div className="detail-meta-item" style={{ flex: 1 }}>
            <span className="detail-meta-label">Notes</span>
            <span className="detail-meta-value" style={{ color: 'var(--muted)' }}>
              {block.description}
            </span>
          </div>
        )}
      </div>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div style={{
          height: 3,
          background: 'var(--border)',
          borderRadius: 2,
          marginBottom: 32,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: 'var(--accent)',
            transition: 'width 0.4s ease',
          }} />
        </div>
      )}

      {/* Tasks section */}
      <div className="section-header">
        <h2 className="section-title">Tasks</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAddTask(true)}>
          + Add Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">✅</div>
          <p className="empty-text">No tasks yet. Add one to get started.</p>
          <button className="btn btn-primary" onClick={() => setShowAddTask(true)}>
            Add First Task
          </button>
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <div key={task.id} className={`task-item${task.is_done ? ' is-done' : ''}`}>
              {/* checkbox */}
              <div
                className={`task-checkbox${task.is_done ? ' checked' : ''}`}
                onClick={() => handleToggleDone(task)}
                title={task.is_done ? 'Mark undone' : 'Mark done'}
              />

              {/* title + priority */}
              <span className="task-title">{task.title}</span>
              <span className={`badge ${PRIORITY_CLASS[task.priority] || 'badge-medium'}`}>
                {task.priority}
              </span>

              {/* estimated time */}
              {task.estimated_minutes && (
                <span className="task-est">{task.estimated_minutes} min</span>
              )}

              {/* edit / delete */}
              <div className="task-actions">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setEditTask(task)}
                  title="Edit task"
                >
                  ✎
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setDeleteTask({ id: task.id, title: task.title })}
                  title="Delete task"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      {editBlock && (
        <TimeBlockForm
          initial={block}
          onSave={handleUpdateBlock}
          onClose={() => setEditBlock(false)}
        />
      )}

      {deleteBlock && (
        <ConfirmDialog
          title="Delete Time Block"
          message="Permanently delete"
          name={block.title}
          onConfirm={handleDeleteBlock}
          onCancel={() => setDeleteBlock(false)}
          loading={deletingBlock}
        />
      )}

      {showAddTask && (
        <TaskForm
          timeblockId={id}
          onSave={handleCreateTask}
          onClose={() => setShowAddTask(false)}
        />
      )}

      {editTask && (
        <TaskForm
          initial={editTask}
          timeblockId={id}
          onSave={handleUpdateTask}
          onClose={() => setEditTask(null)}
        />
      )}

      {deleteTask && (
        <ConfirmDialog
          title="Delete Task"
          message="Permanently delete task"
          name={deleteTask.title}
          onConfirm={handleDeleteTask}
          onCancel={() => setDeleteTask(null)}
          loading={deletingTask}
        />
      )}
    </div>
  );
}
