import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useApiStatus } from '../../context/ApiStatusContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../lib/api';
import type { ContactMessage, PaginatedMessages } from '../../types';

export function AdminContactsPage() {
  const { isOffline, markOffline, markOnline } = useApiStatus();
  const { showToast } = useToast();

  const [data, setData] = useState<PaginatedMessages>({
    messages: [],
    currentPage: 0,
    totalItems: 0,
    totalPages: 0,
    unreadCount: 0,
    readCount: 0,
    repliedCount: 0,
  });
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [replyingTo, setReplyingTo] = useState<ContactMessage | null>(null);
  const [replyText, setReplyText] = useState('');

  const load = useCallback(async () => {
    const qs = new URLSearchParams({
      page: String(page),
      size: '10',
      status: statusFilter,
      ...(search.trim() ? { search: search.trim() } : {}),
    });
    try {
      const res = await apiRequest<PaginatedMessages>(`/api/contact/admin/messages/paginated?${qs}`);
      markOnline();
      setData(res);
    } catch (err) {
      if (err instanceof ApiError && err.isNetworkError) markOffline();
      showToast(err instanceof Error ? err.message : 'Failed to load messages.', 'error');
    }
  }, [page, search, statusFilter, markOffline, markOnline, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  async function markRead(id: number) {
    try {
      await apiRequest(`/api/contact/admin/messages/${id}/read`, { method: 'PUT' });
      showToast('Marked as read.', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed.', 'error');
    }
  }

  async function handleReply(e: FormEvent) {
    e.preventDefault();
    if (!replyingTo) return;
    try {
      await apiRequest(`/api/contact/admin/messages/${replyingTo.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ replyMessage: replyText }),
      });
      showToast('Reply sent successfully!', 'success');
      setReplyingTo(null);
      setReplyText('');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reply failed.', 'error');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this message?')) return;
    try {
      await apiRequest(`/api/contact/admin/messages/${id}`, { method: 'DELETE' });
      showToast('Message deleted.', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  }

  return (
    <>
      <h1 className="page-title" style={{ fontSize: '2rem', marginBottom: 6 }}>Contact Inbox</h1>
      <p style={{ color: 'var(--ink-muted)', marginBottom: 14 }}>
        Unread: <strong>{data.unreadCount}</strong> · Read: <strong>{data.readCount}</strong> · Replied:{' '}
        <strong>{data.repliedCount}</strong>
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
        <input
          type="search"
          placeholder="Search messages..."
          value={search}
          onChange={(e) => { setPage(0); setSearch(e.target.value); }}
          style={{ maxWidth: 280, minHeight: 40, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--border)' }}
        />
        {['all', 'unread', 'read', 'replied'].map((st) => (
          <button
            key={st}
            type="button"
            className={`filter-pill${statusFilter === st ? ' active' : ''}`}
            onClick={() => { setPage(0); setStatusFilter(st); }}
          >
            {st[0].toUpperCase() + st.slice(1)}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>From</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.messages.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: 'var(--ink-faint)' }}>
                  No messages found.
                </td>
              </tr>
            ) : (
              data.messages.map((m) => (
                <tr key={m.id}>
                  <td>
                    <strong>{m.fullName}</strong>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-faint)' }}>{m.email}</div>
                  </td>
                  <td>
                    <div>{m.subject}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>{m.message.slice(0, 90)}</div>
                  </td>
                  <td>
                    <span className={`badge${m.status === 'unread' ? ' badge-amber' : ''}`}>
                      {m.status}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {m.status === 'unread' && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ marginRight: 6 }}
                        disabled={isOffline}
                        onClick={() => void markRead(m.id)}
                      >
                        Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      style={{ marginRight: 6 }}
                      disabled={isOffline}
                      onClick={() => { setReplyingTo(m); setReplyText(m.replyMessage || ''); }}
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={isOffline}
                      onClick={() => void handleDelete(m.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data.totalPages > 1 && (
        <div className="btn-row">
          <button type="button" className="btn btn-outline btn-sm" disabled={page <= 0} onClick={() => setPage((p) => p - 1)}>
            ← Prev
          </button>
          <span style={{ alignSelf: 'center', fontSize: '0.88rem' }}>
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}

      {replyingTo && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card" onSubmit={handleReply}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 8 }}>
              Reply to {replyingTo.fullName}
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
              <strong>Original:</strong> {replyingTo.message}
            </p>
            <div className="field">
              <label htmlFor="replyText">Your Reply</label>
              <textarea
                id="replyText"
                required
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
            </div>
            <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setReplyingTo(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isOffline}>
                Send Reply
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
