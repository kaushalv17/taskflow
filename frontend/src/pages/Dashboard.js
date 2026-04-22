import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { taskService, adminService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, color, icon }) => (
  <div style={{ ...styles.statCard, borderTop: `3px solid ${color}` }}>
    <div style={styles.statIcon}>{icon}</div>
    <div style={{ ...styles.statValue, color }}>{value ?? '—'}</div>
    <div style={styles.statLabel}>{label}</div>
  </div>
);

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [taskStats, setTaskStats] = useState(null);
  const [adminStats, setAdminStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [ts] = await Promise.all([taskService.getStats()]);
        setTaskStats(ts.data.data.stats);
        if (isAdmin) {
          const as = await adminService.getStats();
          setAdminStats(as.data.data);
        }
      } catch (_) {}
      finally { setLoading(false); }
    };
    load();
  }, [isAdmin]);

  if (loading) return <div style={{ display:'flex',justifyContent:'center',padding:'3rem' }}><div className="spinner" style={{width:32,height:32,borderWidth:3}} /></div>;

  return (
    <div className="fade-in">
      <div style={styles.welcome}>
        <div>
          <h1 style={styles.h1}>Good day, {user?.name?.split(' ')[0]} 👋</h1>
          <p style={styles.sub}>Here's your task overview</p>
        </div>
        <Link to="/tasks" className="btn btn-primary">+ New Task</Link>
      </div>

      {/* Task stats */}
      <div style={styles.statsGrid}>
        <StatCard label="Total Tasks" value={taskStats?.total} color="var(--accent)" icon="◈" />
        <StatCard label="To Do" value={taskStats?.todo} color="var(--text2)" icon="○" />
        <StatCard label="In Progress" value={taskStats?.in_progress} color="#ffc107" icon="◷" />
        <StatCard label="Done" value={taskStats?.done} color="var(--accent3)" icon="✓" />
        <StatCard label="High Priority" value={taskStats?.high_priority} color="var(--accent2)" icon="⚑" />
        {isAdmin && <StatCard label="Total Users" value={adminStats?.totalUsers} color="#64b5f6" icon="⬡" />}
      </div>

      {/* Quick links */}
      <div style={styles.quickLinks}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.quickGrid}>
          {[
            { to: '/tasks', label: 'Manage Tasks', desc: 'Create, edit and track your tasks', icon: '◷', color: 'var(--accent)' },
            isAdmin && { to: '/admin', label: 'Admin Panel', desc: 'Manage users and system settings', icon: '⬡', color: 'var(--accent2)' },
          ].filter(Boolean).map((item) => (
            <Link key={item.to} to={item.to} style={styles.quickCard}>
              <span style={{ ...styles.quickIcon, color: item.color }}>{item.icon}</span>
              <div>
                <div style={styles.quickLabel}>{item.label}</div>
                <div style={styles.quickDesc}>{item.desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
  welcome: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' },
  h1: { fontSize: '1.6rem', fontWeight: 700, fontFamily: 'var(--font-mono)', marginBottom: '0.25rem' },
  sub: { color: 'var(--text2)', fontSize: '0.9rem' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' },
  statCard: {
    background: 'var(--card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '1.25rem',
    display: 'flex', flexDirection: 'column', gap: '0.3rem',
  },
  statIcon: { fontSize: '1.1rem', color: 'var(--text2)', marginBottom: '0.25rem' },
  statValue: { fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-mono)', lineHeight: 1 },
  statLabel: { fontSize: '0.78rem', color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600 },
  quickLinks: { marginBottom: '2rem' },
  sectionTitle: { fontSize: '0.85rem', fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.75rem' },
  quickGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem' },
  quickCard: {
    display: 'flex', alignItems: 'center', gap: '1rem',
    background: 'var(--card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '1.1rem 1.25rem',
    textDecoration: 'none', color: 'var(--text)',
    transition: 'border-color 0.2s, background 0.2s',
  },
  quickIcon: { fontSize: '1.4rem', flexShrink: 0 },
  quickLabel: { fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.1rem' },
  quickDesc: { color: 'var(--text2)', fontSize: '0.78rem' },
};
