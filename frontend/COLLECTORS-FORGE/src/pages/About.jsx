import { useEffect, useState } from 'react';
import StatsBand from '../components/StatsBand';
import Newsletter from '../components/Newsletter';
import api from '../api/client';

function excerptOf(text, len = 110) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len).trim() + '…' : text;
}

const RANK_COLOR = { 1: 'var(--neon-yellow)', 2: '#c0c0c0', 3: '#cd7f32' };

export default function About() {
  const [collectors, setCollectors] = useState([]);
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const [leaderboardRes, blogsRes] = await Promise.all([
          api.get('/leaderboard?limit=4'),
          api.get('/blogs'),
        ]);
        setCollectors(leaderboardRes.data);
        setBlogs(blogsRes.data.slice(0, 6));
      } catch {
        // sections render empty states below if this fails
      }
    }
    load();
  }, []);
  return (
    <>
      {/* PAGE HEADER */}
      <div style={{
        padding: '5rem 1.5rem 3rem',
        textAlign: 'center',
        background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(0,245,255,0.1) 0%, transparent 70%)',
        position: 'relative', zIndex: 2
      }}>
        <span className="section-tag">🔥 Our Story</span>
        <h1 className="section-title" style={{ fontSize: 'clamp(2rem,6vw,4rem)' }}>About Collectors Forge</h1>
        <div className="section-line"></div>
      </div>
      <hr className="neon-divider" />

      {/* WELCOME BAND */}
      <section className="welcome-band" data-aos="fade-up">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-6">
              <p className="section-tag">Who We Are</p>
              <h2 className="wt">The Ultimate <span>Collectors</span> Community</h2>
              <p className="mt-3" style={{ color: 'rgba(224,224,240,0.7)', lineHeight: 1.8, fontSize: '0.95rem' }}>
                Collectors Forge is where passionate collectors meet smart investors.
                With <strong style={{ color: 'var(--neon-cyan)' }}>3 years of hands-on experience</strong> in Funko Pops, Action Figures,
                Collector&apos;s Editions and rare gaming merchandise — we built this platform so every collector,
                from beginner to veteran, has a home.
              </p>
              <p className="mt-3" style={{ color: 'rgba(224,224,240,0.7)', lineHeight: 1.8, fontSize: '0.95rem' }}>
                Browse blogs, track prices, buy &amp; sell, connect with a{' '}
                <strong style={{ color: 'var(--neon-pink)' }}>worldwide community</strong>, and learn how to turn your hobby
                into a profitable venture. Pakistan&apos;s premier collectibles platform — built by collectors, for collectors.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="welcome-pillars">
                {[
                  { icon: '📦', title: 'Buy & Sell', desc: 'Marketplace for rare Funko Pops, figures & collector editions' },
                  { icon: '📈', title: 'Track Value', desc: 'Monitor price trends & understand why items become rare over time' },
                  { icon: '🎓', title: 'Learn & Grow', desc: 'Blogs, guides & tips from experienced collectors & investors' },
                  { icon: '🌍', title: 'Community', desc: 'Connect with collectors worldwide — trade, discuss & collaborate' },
                ].map((p, i) => (
                  <div key={i} className="pillar" data-aos="fade-up" data-aos-delay={i * 100}>
                    <span className="p-icon">{p.icon}</span>
                    <h5>{p.title}</h5>
                    <p>{p.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <StatsBand />
      <hr className="neon-divider" />

      {/* FEATURED COLLECTORS */}
      <section className="collectors-section" data-aos="fade-up">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">👥 Spotlight</span>
            <h2 className="section-title">Meet The Community</h2>
            <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-purple),var(--neon-pink))' }}></div>
          </div>
          {collectors.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              No community collectors ranked yet.
            </p>
          ) : (
            <div className="row g-3">
              {collectors.map((c, i) => (
                <div key={c.userId} className="col-6 col-md-3" data-aos="fade-up" data-aos-delay={i * 100}>
                  <div className="collector-card">
                    <div className="collector-avatar-big">{c.username?.[0]?.toUpperCase() || '?'}</div>
                    <div className="collector-name" style={{ color: RANK_COLOR[c.rank] || 'var(--neon-cyan)' }}>{c.username}</div>
                    <div className="collector-specialty">{c.collectionType}</div>
                    <div className="collector-stat">{c.itemCount}</div>
                    <small style={{ color: 'rgba(224,224,240,0.4)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)' }}>ITEMS LISTED</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <hr className="neon-divider" />

      {/* BLOG */}
      <section className="blog-section" data-aos="fade-up">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">📖 Knowledge Base</span>
            <h2 className="section-title">From The Forge</h2>
            <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-green),var(--neon-cyan))' }}></div>
          </div>
          {blogs.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              No blog posts yet.
            </p>
          ) : (
            <div className="row g-3">
              {blogs.map((post, i) => (
                <div key={post._id} className="col-md-4" data-aos="fade-up" data-aos-delay={(i % 3) * 100}>
                  <div className="blog-card">
                    <div className="blog-img">
                      {post.coverImage ? (
                        <img src={post.coverImage} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span className="b-icon">{post.isOfficial ? '🛡' : '📝'}</span>
                      )}
                    </div>
                    <div className="blog-body">
                      <span className="blog-tag">{post.isOfficial ? 'Team-Forge' : `By ${post.authorName}`}</span>
                      <h4 className="blog-title">{post.title}</h4>
                      <p className="blog-excerpt">{excerptOf(post.content)}</p>
                      <div className="blog-date">{new Date(post.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      <hr className="neon-divider" />

      <Newsletter />
    </>
  );
}
