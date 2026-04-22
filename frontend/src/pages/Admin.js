import React, { useState, useEffect, useCallback } from 'react';
import { adminService } from '../services/api';

export default function Admin() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg({ type:'', text:'' }), 3000); };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [us, st] = await Promise.all([
        adminService.getUsers({ page, limit: 10, search }),
        adminService.getStats(),
      ]);
      setUsers(us.data.data);
      setPagination(us.data.pagination);
      setStats(st.data.data);
    } catch (_) {} finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const toggleActive = async (user) => {
    try {
      await adminService.updateUser(user.id, { is_active: !user.is_active });
      fetchAll();
      flash('success', `User ${user.is_active ? 'deactivated' : 'activated'}`);
    } catch (_) { flash('error', 'Update failed'); }
  };

  const toggleRole = async (user) => {
    try {
      await adminService.updateUser(user.id, { role: user.role === 'admin' ? 'user' : 'admin' });
      fetchAll();
      flash('success', 'Role updated');
    } catch (_) { flash('error', 'Update failed'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await adminService.deleteUser(id);
      fetchAll();
      flash('success', 'User deleted');
    } catch (_) { flash('error', 'Delete failed'); }
  };

  return (
    <div className="fade-in">
      <div style={styles.header}>
        <div>
          <h1 style={styles.h1}>Admin Panel</h1>
          <p style={styles.sub}>Manage users and system overview</p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div style={styles.statsRow}>
          {[
            { label: 'Total Users', value: stats.totalUsers, color: '#64b5f6' },
            { label: 'Total Tasks', value: stats.taskStats?.total, color: 'var(--accent)' },
            { label: 'Done', value: stats.taskStats?.done, color: 'var(--accent3)' },
            { label: 'High Priority', value: stats.taskStats?.high_priority, color: 'var(--accent2)' },
          ].map((s) => (
            <div key={s.label} style={{ ...styles.statCard, borderTop: `3px solid ${s.color}` }}>
              <div style={{ ...styles.statVal, color: s.color }}>{s.value ?? '—'}</div>
              <div style={styles.statLbl}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Users table */}
      <div style={styles.tableHeader}>
        <h2 style={styles.sectionTitle}>Users</h2>
        <input className="input" placeholder="🔍 Search users…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ width: 240 }} />
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '2.5rem' }}><div className="spinner" style={{ width: 28, height: 28 }} /></div>
        ) : users.length === 0 ? (
          <div className="empty-state"><h3>No users found</h3></div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 500 }}>{user.name}</td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>{user.email}</td>
                    <td><span className={`badge badge-${user.role}`}>{user.role}</span></td>
                    <td>
                      <span className={`badge`} style={{ background: user.is_active ? 'rgba(67,233,123,0.12)' : 'rgba(255,101,132,0.12)', color: user.is_active ? 'var(--accent3)' : 'var(--accent2)' }}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text2)', fontSize: '0.82rem' }}>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleRole(user)} title="Toggle role">
                          {user.role === 'admin' ? '→ User' : '→ Admin'}
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(user)}>
                          {user.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteUser(user.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div style={styles.pagination}>
          <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Page {pagination.page} of {pagination.totalPages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' },
  h1: { fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '0.2rem' },
  sub: { color: 'var(--text2)', fontSize: '0.88rem' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' },
  statCard: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  statVal: { fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)', lineHeight: 1 },
  statLbl: { fontSize: '0.75rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600 },
  tableHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' },
  sectionTitle: { fontSize: '0.9rem', fontWeight: 700, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  pagination: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginTop: '1rem' },
};
