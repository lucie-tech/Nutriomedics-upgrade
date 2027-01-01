import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_PARTNERSHIPS } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import { resolveImageUrl } from '../../lib/api';
import type { Partnership } from '../../types';

export function PartnershipsPage() {
  const { data: partners, loading } = usePublicData<Partnership[]>(
    '/api/partnerships/active',
    FALLBACK_PARTNERSHIPS
  );

  return (
    <>
      <p className="eyebrow">Collaborate With Us</p>
      <h1 className="page-title">Strategic Partnerships</h1>
      <p className="page-lead">
        Working alongside hospitals, research institutions, and industry partners to
        expand evidence-based medical nutrition.
      </p>

      {loading ? (
        <SkeletonGrid count={2} columns={2} />
      ) : (
        <div className="grid-2">
          {partners.map((partner) => (
            <article key={partner.id} className="card">
              <img
                className="card-img"
                src={resolveImageUrl(partner.logoUrl || '/assets/images/partner.jpeg')}
                alt={partner.organizationName}
                loading="lazy"
              />
              <div className="card-body">
                <span className="badge">{partner.partnerType || 'Partner'}</span>
                <h2 className="card-title">{partner.organizationName}</h2>
                <p className="card-text">{partner.description}</p>
                {partner.websiteUrl && (
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: 12, width: 'fit-content' }}
                  >
                    Visit website ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
