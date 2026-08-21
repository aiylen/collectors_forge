import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { resolveImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const EMPTY_FORM = { title: '', content: '', coverImage: '' };

function excerptOf(text, len = 140) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len).trim() + '…' : text;
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function Blog() {
  const { isAuthenticated } = useAuth();

  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState({ show: false, message: '' });

  async function loadBlogs() {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.get('/blogs');
      setBlogs(res.data);
    } catch {
      setLoadError('Could not load blogs right now.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBlogs();
  }, []);

  function handleChange(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.title || !form.content) {
      setFormError('Please fill in the title and content.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/blogs', form);
      setForm(EMPTY_FORM);
      setShowForm(false);
      setToast({ show: true, message: "Submitted! Please wait for our approval — we'll let you know by email." });
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not submit your blog. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const officialBlogs = blogs.filter((b) => b.isOfficial);
  const communityBlogs = blogs.filter((b) => !b.isOfficial);

  return (
    <>
      {/* HEADER */}
      <div style={{
        padding: '5rem 1.5rem 3rem',
        textAlign: 'center',
        background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(57,255,20,0.08) 0%, transparent 70%)',
        position: 'relative', zIndex: 2
      }}>
        <span className="section-tag">📖 Knowledge Base</span>
        <h1 className="section-title" style={{ fontSize: 'clamp(2rem,6vw,4rem)' }}>The Forge Blog</h1>
        <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-green),var(--neon-cyan))' }}></div>
        <p className="mt-3" style={{ color: 'rgba(224,224,240,0.6)', maxWidth: 560, margin: '1rem auto 0' }}>
          Guides, tips and stories from the Collectors Forge community — and official drops from the Team-Forge crew.
        </p>
      </div>
      <hr className="neon-divider" />

      <section className="blog-section">
        <div className="container">

          {/* ADD BLOG (logged-in users only) */}
          {isAuthenticated && (
            <div style={{ marginBottom: '2rem' }}>
              {!showForm ? (
                <button className="btn-primary-neon" style={{ clipPath: 'none' }} onClick={() => setShowForm(true)}>
                  <i className="fas fa-pen me-2"></i> Add Blog
                </button>
              ) : (
                <form className="blog-add-form" onSubmit={handleSubmit} data-aos="fade-up">
                  <h3 style={{ fontFamily: 'var(--font-display)', color: 'var(--neon-cyan)', marginBottom: '1.2rem', fontSize: '1.1rem' }}>
                    Write A New Blog
                  </h3>

                  {formError && <div className="alert alert-danger py-2" style={{ fontSize: '0.85rem' }}>{formError}</div>}

                  <div className="mb-3">
                    <label className="form-label-neon">Title</label>
                    <input
                      type="text"
                      className="form-control form-control-neon w-100"
                      placeholder="e.g. 5 Tips For Grading Your First Collectible"
                      value={form.title}
                      onChange={(e) => handleChange('title', e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label-neon">Cover Image URL (optional)</label>
                    <input
                      type="text"
                      className="form-control form-control-neon w-100"
                      placeholder="https://..."
                      value={form.coverImage}
                      onChange={(e) => handleChange('coverImage', e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label-neon">Content</label>
                    <textarea
                      className="form-control form-control-neon w-100"
                      rows="6"
                      placeholder="Share your knowledge with the community..."
                      style={{ resize: 'none' }}
                      value={form.content}
                      onChange={(e) => handleChange('content', e.target.value)}
                    ></textarea>
                  </div>

                  <div className="d-flex gap-2">
                    <button type="submit" className="btn-primary-neon" style={{ clipPath: 'none' }} disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit For Approval'}
                    </button>
                    <button
                      type="button"
                      className="btn-outline-neon"
                      style={{ clipPath: 'none' }}
                      onClick={() => { setShowForm(false); setForm(EMPTY_FORM); setFormError(''); }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {loading && (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)' }}>Loading blogs…</p>
          )}
          {!loading && loadError && (
            <p style={{ textAlign: 'center', color: 'var(--neon-pink)', fontFamily: 'var(--font-mono)' }}>{loadError}</p>
          )}

          {!loading && !loadError && (
            <>
              {/* OFFICIAL TEAM-FORGE SECTION */}
              <div className="section-header" data-aos="fade-up">
                <span className="section-tag blog-official-tag">🛡 Official</span>
                <h2 className="section-title" style={{ fontSize: '1.8rem' }}>Team-Forge</h2>
                <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-purple),var(--neon-pink))' }}></div>
              </div>

              {officialBlogs.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.4)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', marginBottom: '3rem' }}>
                  No official posts yet.
                </p>
              ) : (
                <div className="row g-3 mb-5">
                  {officialBlogs.map((post, i) => (
                    <div key={post._id} className="col-md-4" data-aos="fade-up" data-aos-delay={(i % 3) * 100}>
                      <Link to={`/blog/${post._id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                        <div className="blog-card official">
                          <div className="blog-img">
                            {post.coverImage ? (
                              <img src={resolveImageUrl(post.coverImage)} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <span className="b-icon">🛡</span>
                            )}
                          </div>
                          <div className="blog-body">
                            <span className="blog-tag blog-official-tag">Team-Forge</span>
                            <h4 className="blog-title">{post.title}</h4>
                            <p className="blog-excerpt">{excerptOf(post.content)}</p>
                            <div className="blog-date">{formatDate(post.createdAt)}</div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              )}

              {/* COMMUNITY BLOGS SECTION */}
              <div className="section-header" data-aos="fade-up">
                <span className="section-tag">✍️ Community</span>
                <h2 className="section-title" style={{ fontSize: '1.8rem' }}>Collector Stories</h2>
                <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-green),var(--neon-cyan))' }}></div>
              </div>

              {communityBlogs.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.4)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                  No community blogs yet — be the first to share one!
                </p>
              ) : (
                <div className="row g-3">
                  {communityBlogs.map((post, i) => (
                    <div key={post._id} className="col-md-4" data-aos="fade-up" data-aos-delay={(i % 3) * 100}>
                      <Link to={`/blog/${post._id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                        <div className="blog-card">
                          <div className="blog-img">
                            {post.coverImage ? (
                              <img src={resolveImageUrl(post.coverImage)} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <span className="b-icon">📝</span>
                            )}
                          </div>
                          <div className="blog-body">
                            <span className="blog-tag">Community</span>
                            <h4 className="blog-title">{post.title}</h4>
                            <p className="blog-excerpt">{excerptOf(post.content)}</p>
                            <div className="blog-author">by {post.authorName}</div>
                            <div className="blog-date">{formatDate(post.createdAt)}</div>
                          </div>
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Toast
        show={toast.show}
        message={toast.message}
        icon="⏳"
        tone="info"
        onClose={() => setToast({ show: false, message: '' })}
      />
    </>
  );
}
