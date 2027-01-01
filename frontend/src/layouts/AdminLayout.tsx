import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useApiStatus } from '../context/ApiStatusContext';
import { useAuth } from '../context/AuthContext';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/hero-slides', label: 'Hero Slides' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/research', label: 'Research' },
  { to: '/admin/partners', label: 'Partnerships' },
  { to: '/admin/blogs', label: 'Blog' },
  { to: '/admin/faqs', label: 'FAQs' },
  { to: '/admin/contact', label: 'Contact Inbox' },
  { to: '/admin/users', label: 'Users' },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { status, isOffline, retry } = useApiStatus();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${sidebarOpen ? ' open' : ''}`} aria-label="Admin menu">
        <div className="admin-brand">
          <img src="/assets/images/app-logo.jpeg" alt="Nutriomedics Logo" />
          <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem' }}>
            Nutriomedics
          </strong>
        </div>

        {ADMIN_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `admin-nav-link${isActive ? ' active' : ''}`}
          >
            <span>{link.label}</span>
          </NavLink>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.12)' }}>
          <Link to="/" className="admin-nav-link">
            ← Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link"
            style={{ width: '100%', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="menu-btn"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle admin sidebar"
            >
              ☰
            </button>
            <strong>Welcome, {user?.name || 'Admin'}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={`status-pill ${isOffline ? 'status-offline' : 'status-online'}`}>
              {isOffline ? 'API Offline' : status === 'checking' ? 'Checking...' : 'API Online'}
            </span>
            {isOffline && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => void retry()}>
                Retry
              </button>
            )}
          </div>
        </header>

        <div className="admin-content">
          {isOffline && (
            <div className="alert alert-warn" role="status">
              Backend is offline. Editing, creating, and deleting items are paused until the server reconnects.
            </div>
          )}
          <Outlet />
        </div>
      </div>
    </div>
  );
}
