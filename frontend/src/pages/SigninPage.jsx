import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiSignin } from '../api';
import styles from './AuthPage.module.css';

export default function SigninPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Both fields are required.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiSignin(form);
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('org', JSON.stringify(data.organization));
        navigate('/');
      } else {
        setError(data.message || 'Sign in failed.');
      }
    } catch {
      setError('Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.badge}>ECOMETA // SUPER DOG CARBON</div>
        <h1 className={styles.title}>Welcome Back</h1>
        <p className={styles.sub}>Sign in to access your emissions dashboard.</p>

        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              name="email"
              type="email"
              placeholder="contact@yourorg.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Your password"
              value={form.password}
              onChange={handleChange}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            className={styles.btn}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </div>

        <p className={styles.footer}>
          New organization? <Link to="/signup">Register here</Link>
        </p>
      </div>
    </div>
  );
}
