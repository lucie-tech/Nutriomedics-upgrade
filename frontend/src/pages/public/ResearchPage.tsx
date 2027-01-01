import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_RESEARCH } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import type { ResearchArea } from '../../types';

export function ResearchPage() {
  const { data: areas, loading } = usePublicData<ResearchArea[]>(
    '/api/research/active',
    FALLBACK_RESEARCH
  );

  return (
    <>
      <p className="eyebrow">Science &amp; Evidence</p>
      <h1 className="page-title">Research Areas</h1>
      <p className="page-lead">
        Building rigorous, locally relevant evidence for medical nutrition therapy and
        public health interventions.
      </p>

      {loading ? (
        <SkeletonGrid count={2} columns={2} withImage={false} />
      ) : (
        <div className="grid-2">
          {areas.map((area) => (
            <article key={area.id} className="card">
              <div className="card-body">
                <span className="badge">{area.focusTag || 'Research'}</span>
                <h2 className="card-title">{area.title}</h2>
                <p className="card-text">{area.description}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
