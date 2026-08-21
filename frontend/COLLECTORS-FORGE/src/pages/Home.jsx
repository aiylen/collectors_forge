import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatsBand from '../components/StatsBand';
import Newsletter from '../components/Newsletter';
import api, { resolveImageUrl } from '../api/client';

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

function excerptOf(text, len = 110) {
  if (!text) return '';
  return text.length > len ? text.slice(0, len).trim() + '…' : text;
}

const RANK_COLOR = { 1: 'var(--neon-yellow)', 2: '#c0c0c0', 3: '#cd7f32' };

export default function Home() {
  const [products, setProducts] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [topCollectors, setTopCollectors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [productsRes, blogsRes, leaderboardRes] = await Promise.all([
          api.get('/products'),
          api.get('/blogs'),
          api.get('/leaderboard?limit=8'),
        ]);
        setProducts(productsRes.data);
        setBlogs(blogsRes.data);
        setTopCollectors(leaderboardRes.data);
      } catch {
        // sections below simply render empty states if this fails
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const tickerProducts = products.slice(0, 10);
  const trendingProducts = [...products].sort((a, b) => b.price - a.price).slice(0, 8);
  const shopPreview = products.slice(0, 8);
  const blogPreview = blogs.slice(0, 6);
  const leaderboardPreview = topCollectors.slice(0, 8);
  const spotlightCollectors = topCollectors.slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-grid-floor"></div>
        <div className="hero-sun"></div>
        <div className="hero-content container">
          <p className="hero-eyebrow"><span className="pulse-dot"></span> LIVE — 3 Years of Expertise · Worldwide Collectors</p>
          <h1 className="hero-title glitch-text" data-text="COLLECTORS FORGE">COLLECTORS FORGE</h1>
          <p className="hero-subtitle">Where Legends Unite</p>
          <p className="hero-desc">
            Your ultimate hub for <span>rare collectibles, trading cards, vintage finds</span> and community-sold
            treasures across every category. Buy, sell, research — and <span>turn your passion into profit</span>.
          </p>
          <div className="hero-cta-group">
            <Link to="/products" className="btn-primary-neon">Explore Collectibles</Link>
            <Link to="/shop" className="btn-primary-neon">Visit Shop</Link>
            <Link to="/blog" className="btn-primary-neon">Join Community</Link>
            <Link to="/leaderboard" className="btn-primary-neon">Leaderboard</Link>
          </div>
        </div>
      </section>

      {/* TICKER — real live product prices, no fabricated price-change % */}
      {tickerProducts.length > 0 && (
        <div className="ticker-wrap position-relative">
          <span className="ticker-label">LIVE LISTINGS</span>
          <div className="ticker-inner">
            {[...tickerProducts, ...tickerProducts].map((p, i) => (
              <span key={i} className="ticker-item">
                {p.name} — <span className="up">{fmt(p.price)}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* TRENDING STRIP — real highest-value live listings */}
      {trendingProducts.length > 0 && (
        <div className="trending-strip" style={{ background: 'rgba(0,0,0,0.3)' }}>
          <h6>🔥 Highest Value Right Now</h6>
          <div className="trending-track">
            {trendingProducts.map((p) => (
              <div key={p._id} className="trending-card">
                <img src={p.image} alt={p.name} />
                <div className="t-name">{p.name}</div>
                <div className="t-price">{fmt(p.price)}</div>
                {p.badge && <span className="t-badge">{p.badge}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      <hr className="neon-divider" />

      {/* WELCOME BAND */}
      <section className="welcome-band" id="about" data-aos="fade-up">
        <div className="container">
          <div className="row align-items-center gy-4">
            <div className="col-lg-6">
              <p className="section-tag">Welcome To</p>
              <h2 className="wt">The Ultimate <span>Collectors</span> Community</h2>
              <p className="mt-3" style={{ color: 'rgba(224,224,240,0.7)', lineHeight: 1.8, fontSize: '0.95rem' }}>
                Collectors Forge is where passionate collectors meet smart investors.
                With <strong style={{ color: 'var(--neon-cyan)' }}>3 years of hands-on experience</strong> across
                dozens of collectible categories — we built this platform so every collector,
                from beginner to veteran, has a home. <br /><br />
                Browse blogs, track live listings, buy &amp; sell, connect with a{' '}
                <strong style={{ color: 'var(--neon-pink)' }}>worldwide community</strong>, and learn how to turn your hobby into a profitable venture.
              </p>
            </div>
            <div className="col-lg-6">
              <div className="welcome-pillars">
                {[
                  { icon: '📦', title: 'Buy & Sell', desc: 'A real marketplace for official stock and community-listed collectibles' },
                  { icon: '📈', title: 'Track Value', desc: 'See live prices across every category, updated as listings come in' },
                  { icon: '🎓', title: 'Learn & Grow', desc: 'Blogs, guides & tips from our team and the community' },
                  { icon: '🌍', title: 'Community', desc: 'Message sellers directly, climb the leaderboard, and connect worldwide' },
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

      {/* LEADERBOARD PREVIEW */}
      <section className="ranking-section" id="ranking" data-aos="fade-up">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">🏆 Hall of Fame</span>
            <h2 className="section-title">Collector Rankings</h2>
            <div className="section-line"></div>
          </div>

          {!loading && leaderboardPreview.length === 0 && (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              No ranked collectors yet — be the first to list a collectible for sale.
            </p>
          )}

          {leaderboardPreview.length > 0 && (
            <div className="table-responsive">
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>#</th><th>Collector</th><th>Collection Type</th>
                    <th>Items Listed</th><th>Total Value</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboardPreview.map((row) => (
                    <tr key={row.userId}>
                      <td><span className="rank-num" style={{ color: RANK_COLOR[row.rank] || 'var(--neon-cyan)' }}>{row.rank}</span></td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="collector-avatar">{row.username?.[0]?.toUpperCase() || '?'}</div>
                          <span>{row.username}</span>
                        </div>
                      </td>
                      <td style={{ color: 'rgba(224,224,240,0.6)', fontSize: '0.8rem' }}>{row.collectionType}</td>
                      <td><span className="lb-count">{row.itemCount}</span> items</td>
                      <td style={{ color: 'var(--neon-yellow)' }}>{fmt(row.totalValue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/leaderboard" className="btn-outline-neon" style={{ borderColor: 'var(--neon-yellow)', color: 'var(--neon-yellow)' }}>
              See Full Leaderboard →
            </Link>
          </div>
        </div>
      </section>
      <hr className="neon-divider" />

      {/* FEATURED COLLECTORS — top of the same real leaderboard */}
      {spotlightCollectors.length > 0 && (
        <>
          <section className="collectors-section" id="community" data-aos="fade-up">
            <div className="container">
              <div className="section-header">
                <span className="section-tag">👥 Spotlight</span>
                <h2 className="section-title">Featured Collectors</h2>
                <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-purple),var(--neon-pink))' }}></div>
              </div>
              <div className="row g-3">
                {spotlightCollectors.map((c, i) => (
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
            </div>
          </section>
          <hr className="neon-divider" />
        </>
      )}

      {/* SHOP PREVIEW */}
      <section className="shop-section" id="shop" data-aos="fade-up">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">🛒 Marketplace</span>
            <h2 className="section-title" style={{ background: 'linear-gradient(135deg,#fff,var(--neon-pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Shop Collectibles</h2>
            <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-pink),var(--neon-orange))' }}></div>
            <p className="mt-3" style={{ color: 'rgba(224,224,240,0.55)', fontSize: '0.85rem' }}>Official stock and real community listings — updated live</p>
          </div>

          {!loading && shopPreview.length === 0 && (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              No products in the shop yet.
            </p>
          )}

          {shopPreview.length > 0 && (
            <div className="row g-3">
              {shopPreview.map((item) => (
                <div key={item._id} className="col-6 col-md-3" data-aos="fade-up">
                  <div className="shop-card">
                    {item.badge && <span className="shop-badge">{item.badge}</span>}
                    <div className="shop-img"><img src={item.image} alt={item.name} loading="lazy" /></div>
                    <div className="shop-body">
                      <div className="s-name">{item.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'rgba(224,224,240,0.4)', fontFamily: 'var(--font-mono)', marginBottom: '0.3rem' }}>{item.series}</div>
                      <div className="s-price">{fmt(item.price)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/shop" className="btn-primary-neon">See More In Shop →</Link>
          </div>
        </div>
      </section>
      <hr className="neon-divider" />

      {/* BLOG PREVIEW */}
      <section className="blog-section" id="blog" data-aos="fade-up">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">📖 Knowledge Base</span>
            <h2 className="section-title">From The Forge</h2>
            <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-green),var(--neon-cyan))' }}></div>
            <p className="mt-3" style={{ color: 'rgba(224,224,240,0.55)', fontSize: '0.85rem' }}>Guides and stories from Team-Forge and the community</p>
          </div>

          {!loading && blogPreview.length === 0 && (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              No blog posts yet.
            </p>
          )}

          {blogPreview.length > 0 && (
            <div className="row g-3">
              {blogPreview.map((post, i) => (
                <div key={post._id} className="col-md-4" data-aos="fade-up" data-aos-delay={(i % 3) * 100}>
                  <Link to={`/blog/${post._id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
                    <div className="blog-card">
                      <div className="blog-img">
                        {post.coverImage ? (
                          <img src={resolveImageUrl(post.coverImage)} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                  </Link>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-4">
            <Link to="/blog" className="btn-outline-neon" style={{ borderColor: 'var(--neon-green)', color: 'var(--neon-green)' }}>View All Blogs →</Link>
          </div>
        </div>
      </section>
      <hr className="neon-divider" />

      <Newsletter />
    </>
  );
}
