import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_FAQS } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import type { FaqItem } from '../../types';

const CORE_VALUES = [
  'Evidence-based innovation at every formulation step',
  'Patient safety as a non-negotiable foundation',
  'Integrity, transparency, and scientific collaboration',
  'Sustainable, locally adaptable solutions for Africa',
  'Integrating clinical medicine with therapeutic nutrition',
];

export function AboutPage() {
  const { data: faqs, loading } = usePublicData<FaqItem[]>('/api/faqs/active', FALLBACK_FAQS);

  return (
    <>
      <p className="eyebrow">Who We Are</p>
      <h1 className="page-title">About Nutriomedics</h1>
      <p className="page-lead">
        Integrating clinical medicine with therapeutic nutrition to build sustainable,
        locally adaptable health solutions for Tanzania and Africa.
      </p>

      <div className="grid-2" style={{ marginTop: 28 }}>
        <article className="card">
          <div className="card-body">
            <span className="badge">Core Values</span>
            <h2 className="card-title">What Guides Our Work</h2>
            <ul style={{ paddingLeft: 18, color: 'var(--ink-muted)', lineHeight: 1.85 }}>
              {CORE_VALUES.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </article>

        <article className="card">
          <div className="card-body">
            <span className="badge">Leadership</span>
            <h2 className="card-title">Dodoma, Tanzania</h2>
            <p className="card-text">
              Founded to bridge clinical medicine and therapeutic nutrition, Nutriomedics
              partners with hospitals, researchers, and frontline health workers to address
              chronic disease and malnutrition across East Africa.
            </p>
          </div>
        </article>
      </div>

      <h2 className="section-heading">Frequently Asked Questions</h2>
      {loading ? (
        <SkeletonGrid count={2} columns={2} withImage={false} />
      ) : (
        <div className="grid-2">
          {faqs.map((faq) => (
            <article key={faq.id} className="card">
              <div className="card-body">
                <span className="badge">{faq.category}</span>
                <h3 className="card-title">{faq.question}</h3>
                <p className="card-text">{faq.answer}</p>
                {faq.additionalInfo && (
                  <p className="card-text" style={{ marginTop: 8, fontSize: '0.84rem' }}>
                    {faq.additionalInfo}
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
