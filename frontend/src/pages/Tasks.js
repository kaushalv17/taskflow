import React, { useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/api';

const EMPTY_FORM = { title: '', description: '', status: 'todo', priority: 'medium', due_date: '' };

function TaskModal({ task, onClose, onSaved }) {
  const [form, setForm] = useState(task ? { ...task, due_date: task.due_date ? task.due_date.split('T')[0] : '' } : EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      if (task) {
        await taskService.update(task.id, form);
      } else {
        await taskService.create(form);
      }
      onSaved();
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs ? errs.map(e => e.message).join(' • ') : (err.response?.data?.message || 'Failed to save task'));
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{task ? 'Edit Task' : 'New Task'}</span>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input className="input" name="title" placeholder="Task title" value={form.title} onChange={handleChange} required autoFocus />
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea className="input" name="description" placeholder="Optional description…" value={form.description} onChange={handleChange} rows={3} style={{ resize: 'vertical' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label>Status</label>
              <select className="input" name="status" value={form.status} onChange={handleChange}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="input" name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Due Date</label>
            <input className="input" type="date" name="due_date" value={form.due_date} onChange={handleChange} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> : (task ? 'Save Changes' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1 });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | task object
  const [deleteId, setDeleteId] = useState(null);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 10, ...filters };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await taskService.getAll(params);
      setTasks(res.data.data);
      setPagination(res.data.pagination);
    } catch (_) {} finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg({ type: '', text: '' }), 3000); };

  const handleSaved = () => { setModal(null); fetchTasks(); flash('success', 'Task saved!'); };

  const handleDelete = async () => {
    try {
      await taskService.delete(deleteId);
      setDeleteId(null); fetchTasks(); flash('success', 'Task deleted.');
    } catch (_) { flash('error', 'Delete failed.'); setDeleteId(null); }
  };

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });

  return (
    <div className="fade-in">
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Tasks</h1>
          <p style={styles.sub}>Manage and track your tasks</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('create')}>+ New Task</button>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Filters */}
      <div style={styles.filters}>
        <input className="input" name="search" placeholder="🔍 Search tasks…" value={filters.search} onChange={handleFilter} style={{ flex: 1, minWidth: 160 }} />
        <select className="input" name="status" value={filters.status} onChange={handleFilter} style={{ width: 140 }}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select className="input" name="priority" value={filters.priority} onChange={handleFilter} style={{ width: 140 }}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Tasks table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2.5rem' }}><div className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <h3>No tasks found</h3>
            <p>Create your first task to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{task.title}</div>
                      {task.description && <div style={{ color: 'var(--text2)', fontSize: '0.78rem', marginTop: '0.15rem' }}>{task.description.slice(0, 60)}{task.description.length > 60 ? '…' : ''}</div>}
                    </td>
                    <td><span className={`badge badge-${task.status}`}>{task.status.replace('_', ' ')}</span></td>
                    <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>{task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}</td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.82rem' }}>{new Date(task.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(task)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(task.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={styles.pagination}>
          <button className="btn btn-ghost btn-sm" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>← Prev</button>
          <span style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={filters.page >= pagination.totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next →</button>
        </div>
      )}

      {/* Modals */}
      {(modal === 'create' || (modal && modal.id)) && (
        <TaskModal task={modal === 'create' ? null : modal} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}

      {deleteId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 360, textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⚠️</div>
            <h3 style={{ marginBottom: '0.5rem' }}>Delete Task?</h3>
            <p style={{ color: 'var(--text2)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' },
  h1: { fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '0.2rem' },
  sub: { color: 'var(--text2)', fontSize: '0.88rem' },
  filters: { display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginTop: '1rem' },
};
