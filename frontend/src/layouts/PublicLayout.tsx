import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { OfflineBanner } from '../components/OfflineBanner';

const PRIMARY_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/services', label: 'Services' },
];

const MORE_LINKS = [
  { to: '/research', label: 'Research' },
  { to: '/partnerships', label: 'Partnerships' },
  { to: '/blog', label: 'Blog' },
];

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const isMoreActive = MORE_LINKS.some((l) => pathname.startsWith(l.to));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="app-shell">
      <header className={`site-nav${scrolled ? ' scrolled' : ''}`}>
        <div className="container nav-inner">
          <Link to="/" className="brand" aria-label="Nutriomedics Home">
            <img src="/assets/images/app-logo.jpeg" alt="Nutriomedics" />
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            {PRIMARY_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}

            <div className="nav-dropdown-wrap" ref={dropdownRef}>
              <button
                type="button"
                className={`nav-link${isMoreActive ? ' active' : ''}`}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((o) => !o)}
              >
                More
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <polyline points={moreOpen ? '18 15 12 9 6 15' : '6 9 12 15 18 9'} />
                </svg>
              </button>

              {moreOpen && (
                <div className="nav-dropdown-menu" role="menu">
                  {MORE_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className={({ isActive }) => `nav-dropdown-item${isActive ? ' active' : ''}`}
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            <NavLink to="/contact" className="nav-cta">
              Contact Us
            </NavLink>
          </nav>

          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>

        {menuOpen && (
          <nav className="mobile-drawer" aria-label="Mobile navigation">
            {[...PRIMARY_LINKS, ...MORE_LINKS].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/contact"
              className="nav-cta"
              style={{ marginLeft: 0, marginTop: 8, width: '100%' }}
            >
              Contact Us
            </NavLink>
          </nav>
        )}
      </header>

      <OfflineBanner />

      <main className={`site-main${isHome ? '' : ' with-padding'}`}>
        {isHome ? (
          <Outlet />
        ) : (
          <div className="container">
            <Outlet />
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand">
                <img src="/assets/images/app-logo.jpeg" alt="Nutriomedics" />
              </div>
              <p style={{ maxWidth: 360, lineHeight: 1.6 }}>
                Transforming nutrition into clinical therapy through evidence-based nutraceuticals
                and medical nutrition solutions designed for Africa.
              </p>
            </div>

            <div>
              <h3 className="footer-heading">Quick Links</h3>
              <ul className="footer-links">
                <li><Link to="/about">About Founders</Link></li>
                <li><Link to="/products">Products</Link></li>
                <li><Link to="/services">Clinical Services</Link></li>
                <li><Link to="/research">Research &amp; Innovation</Link></li>
                <li><Link to="/partnerships">Partnerships</Link></li>
                <li><Link to="/blog">Blog &amp; FAQs</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">Contact</h3>
              <ul className="footer-links">
                <li><a href="mailto:info@nutriomedics.co.tz">info@nutriomedics.co.tz</a></li>
                <li><a href="tel:+255764432040">+255 764 432 040</a></li>
                <li>Nutriomedics Center – UDOM, Dodoma, Tanzania</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Nutriomedics Company Limited · Dodoma, Tanzania</span>
            <Link to="/admin/login" className="footer-admin">
              Admin Login ↗
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
