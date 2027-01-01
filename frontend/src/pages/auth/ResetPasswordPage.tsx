import { FormEvent, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApiStatus } from '../../context/ApiStatusContext';
import { apiRequest } from '../../lib/api';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { isOffline } = useApiStatus();

  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    setError('');
    try {
      const res = await apiRequest<{ message: string }>('/api/users/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setMessage(res.message);
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form className="form-card" style={{ width: '100%', maxWidth: 420 }} onSubmit={handleSubmit}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: 8 }}>
          Reset Password
        </h1>

        {!token && <div className="alert alert-error">Missing reset token in URL.</div>}
        {isOffline && <div className="alert alert-warn">Server is offline.</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="field">
          <label htmlFor="newPassword">New Password (min 8 chars)</label>
          <input
            id="newPassword"
            type="password"
            minLength={8}
            required
            disabled={!token || isOffline || submitting}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%' }}
          disabled={!token || isOffline || submitting}
        >
          {submitting ? 'Updating...' : 'Update Password'}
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
