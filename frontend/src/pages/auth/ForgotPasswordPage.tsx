import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApiStatus } from '../../context/ApiStatusContext';
import { apiRequest } from '../../lib/api';

export function ForgotPasswordPage() {
  const { isOffline } = useApiStatus();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/api/users/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form className="form-card" style={{ width: '100%', maxWidth: 420 }} onSubmit={handleSubmit}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: 8 }}>
          Forgot Password
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--ink-muted)', marginBottom: 16 }}>
          Enter your admin email to receive a reset link.
        </p>

        {isOffline && <div className="alert alert-warn">Server is offline.</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="field">
          <label htmlFor="resetEmail">Email</label>
          <input
            id="resetEmail"
            type="email"
            required
            disabled={isOffline || submitting}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={isOffline || submitting}
        >
          {submitting ? 'Sending...' : 'Send Reset Link'}
        </button>

        <p style={{ marginTop: 14, fontSize: '0.86rem', textAlign: 'center' }}>
          <Link to="/admin/login" style={{ color: 'var(--teal-mid)' }}>
            ← Back to Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}
