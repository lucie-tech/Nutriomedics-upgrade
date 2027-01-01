import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { OfflineBanner } from '../components/OfflineBanner';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/services', label: 'Services' },
  { to: '/research', label: 'Research' },
  { to: '/partnerships', label: 'Partnerships' },
  { to: '/blog', label: 'Blog' },
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="site-nav">
        <div className="container nav-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <img src="/assets/images/app-logo.jpeg" alt="Nutriomedics Logo" />
            <span className="brand-name">Nutriomedics</span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink to="/contact" className="nav-cta">
              Contact
            </NavLink>
          </nav>

          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/contact"
              className="nav-cta"
              style={{ marginLeft: 0, textAlign: 'center', marginTop: 6 }}
              onClick={() => setMenuOpen(false)}
            >
              Contact
            </NavLink>
          </nav>
        )}
      </header>

      <OfflineBanner />

      <main className="site-main">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>© 2026 Nutriomedics Company Limited · Dodoma, Tanzania</span>
          <Link to="/admin/login" className="footer-admin">
            Admin ↗
          </Link>
        </div>
      </footer>
    </div>
  );
}
