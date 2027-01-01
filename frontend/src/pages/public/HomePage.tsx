import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_HERO_SLIDES, FALLBACK_PRODUCTS } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import { resolveImageUrl } from '../../lib/api';
import type { HeroSlide, Product } from '../../types';

export function HomePage() {
  const { data: slides } = usePublicData<HeroSlide[]>('/api/hero-slides/active', FALLBACK_HERO_SLIDES);
  const { data: products, loading: productsLoading } = usePublicData<Product[]>(
    '/api/products',
    FALLBACK_PRODUCTS
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeIndex % slides.length] || FALLBACK_HERO_SLIDES[0];
  const featuredProducts = products.slice(0, 3);

  return (
    <>
      <section className="hero-grid" aria-label="Introduction">
        <div>
          <p className="eyebrow">Clinical Nutrition · Tanzania</p>
          <h1 className="page-title">Evidence-Based Medical Nutrition for Africa</h1>
          <p className="page-lead">
            Specialised clinical nutrition consultancy, therapeutic formulation, and research
            tailored to hospitals, clinics, and communities across East Africa.
          </p>
          <div className="btn-row">
            <Link to="/products" className="btn btn-primary">
              Explore Products
            </Link>
            <Link to="/research" className="btn btn-outline">
              Our Research
            </Link>
          </div>
        </div>

        <div className="hero-card" aria-live="polite">
          <img src={resolveImageUrl(currentSlide.imageUrl)} alt={currentSlide.title} />
          <div className="hero-overlay">
            <span className="badge badge-hero">{currentSlide.tag}</span>
            <h2>{currentSlide.title}</h2>
            <p style={{ fontSize: '0.9rem', opacity: 0.92 }}>{currentSlide.description}</p>
            <div className="hero-dots" role="tablist" aria-label="Hero slides">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex % slides.length}
                  aria-label={`Show slide ${idx + 1}: ${s.title}`}
                  className={`hero-dot${idx === activeIndex % slides.length ? ' active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <h2 className="section-heading">Featured Highlights</h2>
      {productsLoading ? (
        <SkeletonGrid count={3} columns={3} />
      ) : (
        <div className="grid-3">
          {featuredProducts.map((product) => (
            <article key={product.id} className="card">
              <img
                className="card-img"
                src={resolveImageUrl(product.imageUrl)}
                alt={product.name}
                loading="lazy"
              />
              <div className="card-body">
                <span className="badge">{product.category || 'Product'}</span>
                <h3 className="card-title">{product.name}</h3>
                <p className="card-text">{product.tagline || product.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
