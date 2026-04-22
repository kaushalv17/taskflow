import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      const errors = err.response?.data?.errors;
      if (errors?.length) {
        setError(errors.map(e => e.message).join(' • '));
      } else {
        setError(err.response?.data?.message || 'Registration failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="fade-in">
        <div style={styles.header}>
          <div style={styles.logo}><span style={{ color: 'var(--text)' }}>TASK</span><span style={{ color: 'var(--accent)' }}>FLOW</span></div>
          <h1 style={styles.title}>Create account</h1>
          <p style={styles.sub}>Join TaskFlow today</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="input" type="text" name="name" placeholder="John Doe"
              value={form.name} onChange={handleChange} required autoFocus />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input className="input" type="email" name="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="input" type="password" name="password" placeholder="Min 8 chars, upper+lower+number+special"
              value={form.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select className="input" name="role" value={form.role} onChange={handleChange}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Creating…</> : 'Create Account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
    background: 'radial-gradient(ellipse at 40% 80%, rgba(108,99,255,0.08) 0%, transparent 60%)',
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
  footer: { textAlign: 'center', color: 'var(--text2)', fontSize: '0.88rem', marginTop: '1.25rem' },
};
