import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_SERVICES } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import type { ServiceItem } from '../../types';

export function ServicesPage() {
  const { data: services, loading } = usePublicData<ServiceItem[]>(
    '/api/services/active',
    FALLBACK_SERVICES
  );

  return (
    <>
      <p className="eyebrow">What We Offer</p>
      <h1 className="page-title">Clinical Nutrition Services</h1>
      <p className="page-lead">
        Advisory, formulation, and clinical research services supporting healthcare
        institutions across East Africa.
      </p>

      {loading ? (
        <SkeletonGrid count={3} columns={3} withImage={false} />
      ) : (
        <div className="grid-3">
          {services.map((service) => (
            <article key={service.id} className="card">
              <div className="card-body">
                <span className="badge">Service</span>
                <h2 className="card-title">{service.title}</h2>
                <p className="card-text">{service.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
