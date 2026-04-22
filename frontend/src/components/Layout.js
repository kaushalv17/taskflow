import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: '◈' },
  { to: '/tasks', label: 'Tasks', icon: '◷' },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={styles.shell}>
      {/* Sidebar */}
      <aside style={{ ...styles.sidebar, ...(sidebarOpen ? styles.sidebarOpen : {}) }}>
        <div style={styles.logo}>
          <span style={styles.logoMono}>TASK</span>
          <span style={styles.logoAccent}>FLOW</span>
        </div>
        <nav style={styles.nav}>
          {NAV.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.navLinkActive : {}) })} onClick={() => setSidebarOpen(false)}>
              <span style={styles.navIcon}>{icon}</span>
              {label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink to="/admin" style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.navLinkActive : {}) })} onClick={() => setSidebarOpen(false)}>
              <span style={styles.navIcon}>⬡</span>
              Admin
            </NavLink>
          )}
        </nav>
        <div style={styles.userBox}>
          <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div style={styles.userInfo}>
            <div style={styles.userName}>{user?.name}</div>
            <span className={`badge badge-${user?.role}`}>{user?.role}</span>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} title="Logout">⏻</button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div style={styles.overlay} onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main style={styles.main}>
        <div style={styles.topbar}>
          <button style={styles.menuBtn} onClick={() => setSidebarOpen(true)}>☰</button>
        </div>
        <div style={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const styles = {
  shell: { display: 'flex', minHeight: '100vh', background: 'var(--bg)' },
  sidebar: {
    width: 230, flexShrink: 0,
    background: 'var(--card)',
    borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column',
    padding: '1.5rem 0',
    position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100,
    transform: 'translateX(-100%)',
    transition: 'transform 0.25s ease',
  },
  sidebarOpen: { transform: 'translateX(0)' },
  logo: {
    padding: '0 1.5rem 1.75rem',
    fontFamily: 'var(--font-mono)', fontSize: '1.3rem', fontWeight: 700,
    letterSpacing: '0.1em',
  },
  logoMono: { color: 'var(--text)' },
  logoAccent: { color: 'var(--accent)' },
  nav: { flex: 1, display: 'flex', flexDirection: 'column', gap: '0.15rem', padding: '0 0.75rem' },
  navLink: {
    display: 'flex', alignItems: 'center', gap: '0.65rem',
    padding: '0.6rem 0.85rem',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text2)',
    fontWeight: 500, fontSize: '0.9rem',
    transition: 'all 0.15s',
    textDecoration: 'none',
  },
  navLinkActive: { background: 'rgba(108,99,255,0.15)', color: 'var(--accent)' },
  navIcon: { fontSize: '1rem', width: 20, textAlign: 'center' },
  userBox: {
    display: 'flex', alignItems: 'center', gap: '0.65rem',
    padding: '1rem 1rem 0',
    borderTop: '1px solid var(--border)',
    marginTop: 'auto',
  },
  avatar: {
    width: 34, height: 34, borderRadius: '50%',
    background: 'var(--accent)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: '0.85rem', flexShrink: 0,
  },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { fontSize: '0.83rem', fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  logoutBtn: {
    background: 'none', border: 'none', color: 'var(--text2)',
    fontSize: '1.1rem', padding: '0.3rem',
    transition: 'color 0.15s',
    flexShrink: 0,
  },
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.5)',
    zIndex: 99,
  },
  main: {
    flex: 1, display: 'flex', flexDirection: 'column',
    marginLeft: 0,
    '@media (min-width: 769px)': { marginLeft: 230 },
  },
  topbar: {
    padding: '0.75rem 1.25rem',
    borderBottom: '1px solid var(--border)',
    background: 'var(--card)',
    display: 'flex', alignItems: 'center',
  },
  menuBtn: {
    background: 'none', border: 'none', color: 'var(--text2)',
    fontSize: '1.3rem', padding: '0.2rem 0.5rem',
  },
  content: { flex: 1, padding: '1.5rem 1.25rem', maxWidth: 1100, width: '100%', margin: '0 auto' },
};

// Inject desktop sidebar style
const style = document.createElement('style');
style.textContent = `
  @media (min-width: 769px) {
    aside { transform: translateX(0) !important; }
    .topbar-menu { display: none; }
    main { margin-left: 230px; }
  }
`;
document.head.appendChild(style);
