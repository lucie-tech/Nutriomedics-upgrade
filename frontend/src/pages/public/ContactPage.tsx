import { FormEvent, useState } from 'react';
import { useApiStatus } from '../../context/ApiStatusContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../lib/api';

export function ContactPage() {
  const { isOffline, markOffline } = useApiStatus();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isOffline) return;

    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone, subject, message }),
      });
      setSuccessMsg(res.message || 'Your message has been sent successfully!');
      showToast('Message sent successfully!', 'success');
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      if (err instanceof ApiError && err.isNetworkError) {
        markOffline();
        setErrorMsg('The server is currently offline. Please email info@nutriomedics.co.tz directly.');
      } else {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to send message.');
      }
      showToast('Could not send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <p className="eyebrow">Get In Touch</p>
      <h1 className="page-title">Contact Nutriomedics</h1>
      <p className="page-lead">
        Reach out for clinical nutrition consultancy, partnerships, product enquiries, or
        research collaboration.
      </p>

      <div className="grid-2" style={{ marginTop: 26 }}>
        <article className="card">
          <div className="card-body">
            <span className="badge">Direct Contact</span>
            <h2 className="card-title">Always Available</h2>
            <p className="card-text" style={{ marginTop: 8 }}>
              <strong>Email:</strong>{' '}
              <a href="mailto:info@nutriomedics.co.tz" style={{ color: 'var(--teal-mid)' }}>
                info@nutriomedics.co.tz
              </a>
            </p>
            <p className="card-text" style={{ marginTop: 8 }}>
              <strong>Location:</strong> Dodoma, Tanzania
            </p>
            <p className="card-text" style={{ marginTop: 8 }}>
              <strong>Response time:</strong> 1–2 business days
            </p>
          </div>
        </article>

        <form className="form-card" onSubmit={handleSubmit}>
          {isOffline && (
            <div className="alert alert-warn" role="status">
              Form sending is paused while the backend is offline. You can still email us directly.
            </div>
          )}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}
          {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

          <div className="field">
            <label htmlFor="fullName">Full Name *</label>
            <input
              id="fullName"
              required
              disabled={isOffline || submitting}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="email">Email *</label>
            <input
              id="email"
              type="email"
              required
              disabled={isOffline || submitting}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              disabled={isOffline || submitting}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="subject">Subject *</label>
            <input
              id="subject"
              required
              disabled={isOffline || submitting}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="message">Message *</label>
            <textarea
              id="message"
              required
              disabled={isOffline || submitting}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={isOffline || submitting}
          >
            {isOffline
              ? 'Send Message (Unavailable Offline)'
              : submitting
              ? 'Sending...'
              : 'Send Message'}
          </button>
        </form>
      </div>
    </>
  );
}
