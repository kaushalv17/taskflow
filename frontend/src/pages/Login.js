import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="fade-in">
        <div style={styles.header}>
          <div style={styles.logo}><span style={{ color: 'var(--text)' }}>TASK</span><span style={{ color: 'var(--accent)' }}>FLOW</span></div>
          <h1 style={styles.title}>Welcome back</h1>
          <p style={styles.sub}>Sign in to your account</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input className="input" type="email" name="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} required autoFocus />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="input" type="password" name="password" placeholder="••••••••"
              value={form.password} onChange={handleChange} required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in…</> : 'Sign In'}
          </button>
        </form>

        <div style={styles.hint}>
          <div style={styles.demoBox}>
            <strong>Demo credentials</strong><br />
            admin@taskflow.com / Admin@123
          </div>
        </div>

        <p style={styles.footer}>
          Don't have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
    background: 'radial-gradient(ellipse at 60% 20%, rgba(108,99,255,0.08) 0%, transparent 60%)',
  },
  card: {
    background: 'var(--card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '2.25rem',
    width: '100%', maxWidth: 400,
    boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
  },
  header: { textAlign: 'center', marginBottom: '1.75rem' },
  logo: { fontFamily: 'var(--font-mono)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '1rem', letterSpacing: '0.1em' },
  title: { fontSize: '1.4rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.25rem' },
  sub: { color: 'var(--text2)', fontSize: '0.88rem' },
  hint: { margin: '1.25rem 0 0.5rem' },
  demoBox: {
    background: 'rgba(108,99,255,0.08)', border: '1px solid rgba(108,99,255,0.2)',
    borderRadius: 'var(--radius-sm)', padding: '0.75rem 1rem',
    fontSize: '0.8rem', color: 'var(--text2)', lineHeight: 1.7,
  },
  footer: { textAlign: 'center', color: 'var(--text2)', fontSize: '0.88rem', marginTop: '1rem' },
};
