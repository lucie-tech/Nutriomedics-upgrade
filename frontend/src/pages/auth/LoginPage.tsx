import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useApiStatus } from '../../context/ApiStatusContext';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../lib/api';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { isOffline, markOffline } = useApiStatus();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      if (err instanceof ApiError && err.isNetworkError) {
        markOffline();
        setError('Backend is offline. Please try again when the server is running.');
      } else {
        setError(err instanceof Error ? err.message : 'Login failed.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form className="form-card" style={{ width: '100%', maxWidth: 420 }} onSubmit={handleSubmit}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <img
            src="/assets/images/logo-navy-gold.png"
            alt="Nutriomedics Logo"
            style={{ height: 48, width: 'auto' }}
          />
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', lineHeight: 1.1 }}>
              Admin Sign In
            </h1>
            <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>Nutriomedics Portal</p>
          </div>
        </div>

        {isOffline && (
          <div className="alert alert-warn">
            Server is offline — sign-in will work once the backend is back up.
          </div>
        )}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="field">
          <label htmlFor="loginEmail">Email</label>
          <input
            id="loginEmail"
            type="email"
            required
            disabled={isOffline || submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="loginPassword">Password</label>
          <input
            id="loginPassword"
            type="password"
            required
            disabled={isOffline || submitting}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={isOffline || submitting}
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: '0.85rem' }}>
          <Link to="/forgot-password" style={{ color: 'var(--teal-mid)' }}>
            Forgot password?
          </Link>
          <Link to="/" style={{ color: 'var(--ink-muted)' }}>
            ← Back to site
          </Link>
        </div>
      </form>
    </div>
  );
}
