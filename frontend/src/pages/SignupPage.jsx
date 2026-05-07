import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiSignup } from '../api';
import styles from './AuthPage.module.css';

const INDUSTRIES = [
  'Manufacturing', 'Software', 'Energy', 'Food Processing',
  'Logistics', 'Aviation', 'Electronics', 'Construction',
  'Fashion', 'Water Management', 'Other',
];

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    organization_name: '',
    industry_type: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.organization_name || !form.email || !form.password) {
      setError('Organization name, email, and password are required.');
      return;
    }
    setLoading(true);
    try {
      const data = await apiSignup(form);
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('org', JSON.stringify(data.organization));
        navigate('/');
      } else {
        setError(data.message || 'Signup failed.');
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
        <h1 className={styles.title}>Register Organization</h1>
        <p className={styles.sub}>Join the mission to track and reduce emissions.</p>

        <div className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Organization Name *</label>
            <input
              name="organization_name"
              placeholder="e.g. EcoCorp Ltd."
              value={form.organization_name}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Industry Type</label>
            <select
              name="industry_type"
              value={form.industry_type}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="">Select industry...</option>
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Email *</label>
            <input
              name="email"
              type="email"
              placeholder="contact@yourorg.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Password *</label>
            <input
              name="password"
              type="password"
              placeholder="Min 6 characters"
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
            {loading ? 'Registering...' : 'Create Account →'}
          </button>
        </div>

        <p className={styles.footer}>
          Already registered? <Link to="/signin">Sign in here</Link>
        </p>
      </div>
    </div>
  );
}
