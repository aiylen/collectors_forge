import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { resolveImageUrl } from '../api/client';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function BlogDetail() {
  const { id } = useParams();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadBlog() {
      setLoading(true);
      setNotFound(false);
      setBlog(null);
      try {
        const res = await api.get(`/blogs/${id}`);
        if (!cancelled) setBlog(res.data);
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBlog();
    return () => { cancelled = true; };
  }, [id]);

  // ---------------- LOADING ----------------
  if (loading) {
    return (
      <div style={{ padding: '8rem 1.5rem', textAlign: 'center' }}>
        <p style={{ color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)' }}>Loading blog…</p>
      </div>
    );
  }

  // ---------------- NOT FOUND ----------------
  if (notFound || !blog) {
    return (
      <div style={{ padding: '8rem 1.5rem', textAlign: 'center' }}>
        <span className="section-tag">📖 Knowledge Base</span>
        <h1 className="section-title" style={{ fontSize: 'clamp(1.6rem,5vw,2.6rem)' }}>Blog Not Found</h1>
        <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-green),var(--neon-cyan))', margin: '1rem auto' }}></div>
        <p style={{ color: 'rgba(224,224,240,0.6)', marginBottom: '2rem' }}>
          This post doesn't exist, was removed, or isn't published.
        </p>
        <Link to="/blog" className="btn-outline-neon" style={{ borderColor: 'var(--neon-green)', color: 'var(--neon-green)' }}>
          ← Back To Blogs
        </Link>
      </div>
    );
  }

  const coverUrl = resolveImageUrl(blog.coverImage);
  const authorLabel = blog.isOfficial ? 'By Team Forge' : `By ${blog.authorName}`;
  const categoryLabel = blog.isOfficial ? 'Team-Forge' : 'Community';

  return (
    <>
      {/* HEADER */}
      <div style={{
        padding: '3.5rem 1.5rem 1.5rem',
        textAlign: 'center',
        background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(57,255,20,0.08) 0%, transparent 70%)',
        position: 'relative', zIndex: 2
      }}>
        <Link
          to="/blog"
          className="btn-outline-neon"
          style={{ borderColor: 'var(--neon-cyan)', color: 'var(--neon-cyan)', clipPath: 'none', display: 'inline-block' }}
        >
          ← Back To Blogs
        </Link>
      </div>

      <section className="blog-section" style={{ paddingTop: '1.5rem' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <article
            className={`blog-card${blog.isOfficial ? ' official' : ''}`}
            style={{ overflow: 'hidden' }}
            data-aos="fade-up"
          >
            {/* COVER IMAGE */}
            <div className="blog-img" style={{ height: 'clamp(220px, 40vw, 420px)' }}>
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt={blog.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ) : (
                <span className="b-icon">{blog.isOfficial ? '🛡' : '📝'}</span>
              )}
            </div>

            <div className="blog-body" style={{ padding: '2rem clamp(1.2rem, 4vw, 2.5rem)' }}>
              <span className={`blog-tag${blog.isOfficial ? ' blog-official-tag' : ''}`}>{categoryLabel}</span>

              <h1
                className="blog-title"
                style={{ fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', marginBottom: '0.8rem', textTransform: 'none' }}
              >
                {blog.title}
              </h1>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.8rem' }}>
                <span className="blog-author" style={{ margin: 0 }}>{authorLabel}</span>
                <span className="blog-date" style={{ margin: 0 }}>{formatDate(blog.createdAt)}</span>
              </div>

              <div
                style={{
                  color: 'rgba(224,224,240,0.85)',
                  fontSize: '1rem',
                  lineHeight: 1.85,
                  whiteSpace: 'pre-line',
                  wordBreak: 'break-word'
                }}
              >
                {blog.content}
              </div>
            </div>
          </article>

          <div className="text-center mt-4">
            <Link to="/blog" className="btn-outline-neon" style={{ borderColor: 'var(--neon-green)', color: 'var(--neon-green)' }}>
              ← Back To Blogs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
