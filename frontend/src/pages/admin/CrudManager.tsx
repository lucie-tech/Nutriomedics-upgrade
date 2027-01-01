import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useApiStatus } from '../../context/ApiStatusContext';
import { useToast } from '../../context/ToastContext';
import { apiRequest, ApiError } from '../../lib/api';

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'email' | 'password';
  required?: boolean;
  placeholder?: string;
  options?: string[];
  defaultValue?: unknown;
}

interface CrudManagerProps {
  title: string;
  endpoint: string;
  listEndpoint?: string;
  columns: { key: string; label: string }[];
  fields: FieldDef[];
  subtitle?: string;
}

export function CrudManager({ title, endpoint, listEndpoint, columns, fields, subtitle }: CrudManagerProps) {
  const { isOffline, markOffline, markOnline } = useApiStatus();
  const { showToast } = useToast();

  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<Record<string, unknown>[]>(listEndpoint || endpoint);
      markOnline();
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      if (err instanceof ApiError && err.isNetworkError) markOffline();
      showToast(err instanceof Error ? err.message : 'Failed to load items.', 'error');
    } finally {
      setLoading(false);
    }
  }, [endpoint, listEndpoint, markOffline, markOnline, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  function openCreate() {
    const empty: Record<string, unknown> = {};
    fields.forEach((f) => {
      empty[f.name] = f.defaultValue ?? (f.type === 'checkbox' ? true : f.type === 'number' ? 0 : '');
    });
    setForm(empty);
    setEditingId(null);
    setModalOpen(true);
  }

  function openEdit(item: Record<string, unknown>) {
    const next: Record<string, unknown> = {};
    fields.forEach((f) => {
      next[f.name] = item[f.name] ?? (f.type === 'checkbox' ? false : f.type === 'number' ? 0 : '');
    });
    setForm(next);
    setEditingId(Number(item.id));
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (isOffline) return;
    setSaving(true);
    try {
      const payload = { ...form };
      if (editingId !== null && payload.password === '') {
        delete payload.password;
      }
      if (editingId === null) {
        await apiRequest(endpoint, { method: 'POST', body: JSON.stringify(payload) });
        showToast('Created successfully.', 'success');
      } else {
        await apiRequest(`${endpoint}/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Updated successfully.', 'success');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (isOffline || !window.confirm('Delete this item?')) return;
    try {
      await apiRequest(`${endpoint}/${id}`, { method: 'DELETE' });
      showToast('Deleted.', 'success');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  }

  const filtered = items.filter((item) =>
    !search.trim()
      ? true
      : JSON.stringify(item).toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 className="page-title" style={{ fontSize: '2rem', marginBottom: 4 }}>{title}</h1>
          {subtitle && <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>{subtitle}</p>}
        </div>
        <button type="button" className="btn btn-primary" disabled={isOffline} onClick={openCreate}>
          + Add New
        </button>
      </div>

      <div style={{ margin: '16px 0' }}>
        <input
          type="search"
          placeholder={`Search ${title.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 320, width: '100%', minHeight: 40, padding: '8px 12px', borderRadius: 10, border: '1px solid var(--border)' }}
        />
      </div>

      {loading ? (
        <div className="form-card"><div className="skel" style={{ height: 140 }} /></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} style={{ textAlign: 'center', color: 'var(--ink-faint)' }}>
                    No records found.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={String(item.id)}>
                    {columns.map((c) => (
                      <td key={c.key}>
                        {typeof item[c.key] === 'boolean'
                          ? item[c.key] ? 'Yes' : 'No'
                          : String(item[c.key] ?? '—').slice(0, 80)}
                      </td>
                    ))}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ marginRight: 6 }}
                        disabled={isOffline}
                        onClick={() => openEdit(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        disabled={isOffline}
                        onClick={() => void handleDelete(Number(item.id))}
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
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card" onSubmit={handleSave}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: 14 }}>
              {editingId === null ? `Add ${title}` : `Edit ${title}`}
            </h2>
            {fields.map((f) => (
              <div key={f.name} className="field">
                {f.type === 'checkbox' ? (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      style={{ width: 18, minHeight: 18 }}
                      checked={Boolean(form[f.name])}
                      onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.checked }))}
                    />
                    {f.label}
                  </label>
                ) : (
                  <>
                    <label htmlFor={`f-${f.name}`}>{f.label}</label>
                    {f.type === 'textarea' ? (
                      <textarea
                        id={`f-${f.name}`}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(form[f.name] ?? '')}
                        onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                      />
                    ) : f.type === 'select' ? (
                      <select
                        id={`f-${f.name}`}
                        value={String(form[f.name] ?? '')}
                        onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                      >
                        {(f.options || []).map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`f-${f.name}`}
                        type={f.type || 'text'}
                        required={f.required && !(f.type === 'password' && editingId !== null)}
                        placeholder={f.placeholder}
                        value={String(form[f.name] ?? '')}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            [f.name]: f.type === 'number' ? Number(e.target.value) : e.target.value,
                          }))
                        }
                      />
                    )}
                  </>
                )}
              </div>
            ))}
            <div className="btn-row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || isOffline}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
