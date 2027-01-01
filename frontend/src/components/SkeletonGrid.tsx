export function SkeletonGrid({
  count = 3,
  columns = 3,
  withImage = true,
}: {
  count?: number;
  columns?: 2 | 3;
  withImage?: boolean;
}) {
  return (
    <div
      className={columns === 2 ? 'grid-2' : 'grid-3'}
      aria-busy="true"
      aria-label="Loading content"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card" style={{ padding: 16 }}>
          {withImage && (
            <div className="skel" style={{ height: 150, marginBottom: 14 }} />
          )}
          <div className="skel" style={{ height: 14, width: '38%', marginBottom: 10 }} />
          <div className="skel" style={{ height: 18, width: '72%', marginBottom: 8 }} />
          <div className="skel" style={{ height: 12, width: '92%', marginBottom: 6 }} />
          <div className="skel" style={{ height: 12, width: '76%' }} />
        </div>
      ))}
    </div>
  );
}
