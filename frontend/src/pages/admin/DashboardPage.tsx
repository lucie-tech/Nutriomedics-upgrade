import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApiStatus } from '../../context/ApiStatusContext';
import { apiRequest, ApiError } from '../../lib/api';

interface Stats {
  products: number;
  services: number;
  research: number;
  partners: number;
  blogs: number;
  contacts: number;
}

export function DashboardPage() {
  const { markOffline, markOnline } = useApiStatus();
  const [stats, setStats] = useState<Stats>({
    products: 0,
    services: 0,
    research: 0,
    partners: 0,
    blogs: 0,
    contacts: 0,
  });

  useEffect(() => {
    Promise.all([
      apiRequest<unknown[]>('/api/products'),
      apiRequest<unknown[]>('/api/services'),
      apiRequest<unknown[]>('/api/research'),
      apiRequest<unknown[]>('/api/partnerships'),
      apiRequest<unknown[]>('/api/blog/posts/all'),
      apiRequest<unknown[]>('/api/contact/admin/messages'),
    ])
      .then(([products, services, research, partners, blogs, contacts]) => {
        markOnline();
        setStats({
          products: products.length,
          services: services.length,
          research: research.length,
          partners: partners.length,
          blogs: blogs.length,
          contacts: contacts.length,
        });
      })
      .catch((err) => {
        if (err instanceof ApiError && err.isNetworkError) markOffline();
      });
  }, [markOffline, markOnline]);

  const cards = [
    { label: 'Products', value: stats.products, to: '/admin/products' },
    { label: 'Services', value: stats.services, to: '/admin/services' },
    { label: 'Research Areas', value: stats.research, to: '/admin/research' },
    { label: 'Partnerships', value: stats.partners, to: '/admin/partners' },
    { label: 'Blog Posts', value: stats.blogs, to: '/admin/blogs' },
    { label: 'Contact Messages', value: stats.contacts, to: '/admin/contact' },
  ];

  return (
    <>
      <h1 className="page-title" style={{ fontSize: '2rem', marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: 'var(--ink-muted)' }}>Overview of your Nutriomedics content and inbox.</p>

      <div className="kpi-grid">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="kpi-card" style={{ textDecoration: 'none' }}>
            <div className="kpi-label">{c.label}</div>
            <div className="kpi-value">{c.value}</div>
          </Link>
        ))}
      </div>
    </>
  );
}
