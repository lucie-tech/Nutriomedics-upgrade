import { SkeletonGrid } from '../../components/SkeletonGrid';
import { FALLBACK_BLOG_POSTS } from '../../data/fallback';
import { usePublicData } from '../../hooks/usePublicData';
import { resolveImageUrl } from '../../lib/api';
import type { BlogPost } from '../../types';

export function BlogPage() {
  const { data: posts, loading } = usePublicData<BlogPost[]>(
    '/api/blog/posts',
    FALLBACK_BLOG_POSTS
  );

  return (
    <>
      <p className="eyebrow">News &amp; Publications</p>
      <h1 className="page-title">Blog &amp; Resources</h1>
      <p className="page-lead">
        Insights, research highlights, and downloadable clinical nutrition documents.
      </p>

      {loading ? (
        <SkeletonGrid count={2} columns={2} />
      ) : (
        <div className="grid-2">
          {posts.map((post) => (
            <article key={post.id} className="card">
              {post.imageUrl && (
                <img
                  className="card-img"
                  src={resolveImageUrl(post.imageUrl)}
                  alt={post.title}
                  loading="lazy"
                />
              )}
              <div className="card-body">
                <span className="badge">{post.status || 'Published'}</span>
                <h2 className="card-title">{post.title}</h2>
                <p className="card-text" style={{ whiteSpace: 'pre-wrap' }}>
                  {post.content}
                </p>
                {post.documentUrl && (
                  <a
                    href={post.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: 12, width: 'fit-content' }}
                  >
                    {post.documentName || 'Download Document'} ↗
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
