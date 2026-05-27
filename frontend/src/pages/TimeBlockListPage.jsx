import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { timeBlockApi, taskApi } from '../api/index.js';
import TimeBlockForm from '../components/TimeBlockForm';
import ConfirmDialog from '../components/ConfirmDialog';

export default function TimeBlockListPage() {
  const navigate = useNavigate();

  const [blocks, setBlocks]           = useState([]);
  const [taskCounts, setTaskCounts]   = useState({});
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [dateFilter, setDateFilter]   = useState('');

  const [showCreate, setShowCreate]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, title }
  const [deleting, setDeleting]       = useState(false);

  // ── Fetch ───────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (dateFilter) params.date = dateFilter;
      const res = await timeBlockApi.list(params);
      const list = res.itemList || [];
      setBlocks(list);

      // load task counts in parallel
      const counts = await Promise.all(
        list.map((b) =>
          taskApi.list({ timeblock_id: b.id, pageSize: 1 })
            .then((r) => ({ id: b.id, total: r.pageInfo?.total ?? 0 }))
            .catch(() => ({ id: b.id, total: 0 }))
        )
      );
      const map = {};
      counts.forEach(({ id, total }) => { map[id] = total; });
      setTaskCounts(map);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => { load(); }, [load]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleCreate = async (data) => {
    await timeBlockApi.create(data);
    await load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await timeBlockApi.delete(deleteTarget.id);
      setDeleteTarget(null);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setDeleting(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="page">
      <h1 className="page-title">Schedule</h1>
      <p className="page-subtitle">All your time blocks in one place.</p>

      {/* toolbar */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
        <div className="field" style={{ margin: 0, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <label style={{ whiteSpace: 'nowrap' }}>Filter by date</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            style={{ width: 160 }}
          />
          {dateFilter && (
            <button className="btn btn-ghost btn-sm" onClick={() => setDateFilter('')}>
              Clear
            </button>
          )}
        </div>
        <button
          className="btn btn-primary"
          style={{ marginLeft: 'auto' }}
          onClick={() => setShowCreate(true)}
        >
          + New Time Block
        </button>
      </div>

      {error && <div className="error-bar">{error}</div>}

      {loading ? (
        <div className="spinner" />
      ) : blocks.length === 0 ? (
        <div className="empty">
          <div className="empty-icon">🗓</div>
          <p className="empty-text">
            {dateFilter ? 'No time blocks on this date.' : 'No time blocks yet.'}
          </p>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            Create your first block
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {blocks.map((block) => (
            <div
              key={block.id}
              className="card"
              onClick={() => navigate(`/timeblock/${block.id}`)}
            >
              <div className="card-date">{block.date}</div>
              <div className="card-title">{block.title}</div>
              <div className="card-time">
                {block.start_time} → {block.end_time}
              </div>
              {block.description && (
                <div className="card-desc">{block.description}</div>
              )}
              <div className="card-meta">
                <span className="badge badge-task-count">
                  {taskCounts[block.id] ?? 0} task{taskCounts[block.id] !== 1 ? 's' : ''}
                </span>
              </div>

              {/* delete button — stop propagation so card click doesn't fire */}
              <button
                className="btn btn-ghost btn-sm"
                style={{ position: 'absolute', top: 12, right: 12, opacity: 0.6 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteTarget({ id: block.id, title: block.title });
                }}
                title="Delete time block"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      {showCreate && (
        <TimeBlockForm onSave={handleCreate} onClose={() => setShowCreate(false)} />
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Time Block"
          message="Are you sure you want to permanently delete"
          name={deleteTarget.title}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
