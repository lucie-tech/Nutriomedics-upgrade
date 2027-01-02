import { useMemo, useState } from 'react';
import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_PRODUCTS } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import { resolveImageUrl } from '../../lib/api';
import type { Product } from '../../types';

export function ProductsPage() {
  const { data: products, loading } = usePublicData<Product[]>('/api/products', FALLBACK_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [products]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <>
      <p className="eyebrow">Product Catalog</p>
      <h1 className="page-title">Our Products</h1>
      <p className="page-lead">
        Evidence-based therapeutic nutrition products formulated for hospitals, clinics,
        and chronic disease care.
      </p>

      <div className="filter-row" role="group" aria-label="Filter products by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-pill${selectedCategory === cat ? ' active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonGrid count={3} columns={3} />
      ) : (
        <div className="grid-3">
          {filtered.map((product) => (
            <article key={product.id} className="card">
              <img
                className="card-img product-img"
                src={resolveImageUrl(product.imageUrl)}
                alt={product.name}
                loading="lazy"
              />
              <div className="card-body">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="badge">{product.category || 'Nutrition'}</span>
                  {product.featured && <span className="badge badge-amber">Featured</span>}
                </div>
                <h2 className="card-title">{product.name}</h2>
                {product.tagline && (
                  <p style={{ fontSize: '0.86rem', color: 'var(--teal-mid)', fontWeight: 600, marginBottom: 6 }}>
                    {product.tagline}
                  </p>
                )}
                <p className="card-text">{product.description}</p>
                {product.clinicalBenefits && (
                  <p className="card-text" style={{ marginTop: 10, fontSize: '0.85rem' }}>
                    <strong>Benefits:</strong> {product.clinicalBenefits}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
