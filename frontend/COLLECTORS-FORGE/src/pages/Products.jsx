import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CollectiblesSection from '../components/CollectiblesSection';
import Newsletter from '../components/Newsletter';
import api from '../api/client';

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const RARITY_BY_BADGE = {
  Grail: 98,
  'Ultra Rare': 96,
  Chase: 94,
  Exclusive: 91,
  Rare: 88,
  Limited: 84,
  Vintage: 78,
};

function toCardItem(p) {
  return {
    name: p.name,
    game: p.series,
    price: fmt(p.price),
    rarity: RARITY_BY_BADGE[p.badge] || 75,
    type: p.badge || (p.isOfficial ? 'Official' : 'Community'),
    img: p.image,
  };
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/products');
        setProducts(res.data);
      } catch {
        setError('Could not load the catalogue right now.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const legendary = products.filter((p) => p.badge === 'Grail').slice(0, 8).map(toCardItem);
  const rare = products.filter((p) => p.badge === 'Rare' || p.badge === 'Ultra Rare').slice(0, 8).map(toCardItem);
  const epic = products.filter((p) => p.badge === 'Chase' || p.badge === 'Exclusive').slice(0, 8).map(toCardItem);
  const mostExpensive = [...products].sort((a, b) => b.price - a.price).slice(0, 8).map(toCardItem);
  const shopPreview = [...products].slice(0, 8);

  return (
    <>
      {/* PAGE HEADER */}
      <div style={{
        padding: '4rem 1.5rem 2rem',
        textAlign: 'center',
        background: 'radial-gradient(ellipse 70% 60% at 50% 0%, rgba(180,0,255,0.12) 0%, transparent 70%)',
        position: 'relative', zIndex: 2
      }}>
        <span className="section-tag">🛒 Full Catalogue</span>
        <h1 className="section-title" style={{ fontSize: 'clamp(2rem,6vw,4rem)' }}>All Collectibles</h1>
        <div className="section-line"></div>
        <p className="mt-3" style={{ color: 'rgba(224,224,240,0.6)', maxWidth: 600, margin: '1rem auto 0' }}>
          Browse our complete catalogue — from ultra-rare grails to everyday essentials, pulled live from the shop.
        </p>
      </div>
      <hr className="neon-divider" />

      {loading && (
        <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', padding: '3rem 0' }}>
          Loading catalogue…
        </p>
      )}
      {!loading && error && (
        <p style={{ textAlign: 'center', color: 'var(--neon-pink)', fontFamily: 'var(--font-mono)', padding: '3rem 0' }}>{error}</p>
      )}

      {!loading && !error && (
        <>
          {legendary.length > 0 && (
            <CollectiblesSection
              id="collectibles-legendary" sectionClass="rare-section"
              tag="👑 The Rarest Of The Rare" title="Legendary Collectibles"
              lineStyle={{ background: 'linear-gradient(90deg,var(--neon-pink),var(--neon-purple))' }}
              description="Grail-tier items — once they're gone, they're gone forever"
              items={legendary}
            />
          )}
          {rare.length > 0 && (
            <CollectiblesSection
              id="collectibles-rare" sectionClass="iconic-section"
              tag="💎 Extremely Scarce" title="Rare Collectibles"
              titleStyle={{ background: 'linear-gradient(135deg,#fff,var(--neon-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
              description="Limited runs and hard-to-find pieces across every category"
              items={rare}
            />
          )}
          {epic.length > 0 && (
            <CollectiblesSection
              id="collectibles-epic" sectionClass="common-section"
              tag="⚡ Standout Pieces" title="Epic Collectibles"
              titleStyle={{ background: 'linear-gradient(135deg,#fff,var(--neon-cyan))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
              lineStyle={{ background: 'linear-gradient(90deg,var(--neon-cyan),var(--neon-green))' }}
              description="Chase variants and exclusive drops that stand out in any collection"
              items={epic}
            />
          )}
          {mostExpensive.length > 0 && (
            <CollectiblesSection
              id="collectibles-expensive" sectionClass="expensive-section"
              tag="💰 Premium Value" title="Most Expensive"
              titleStyle={{ background: 'linear-gradient(135deg,#fff,var(--neon-yellow))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
              lineStyle={{ background: 'linear-gradient(90deg,var(--neon-yellow),var(--neon-orange))' }}
              description="The highest-priced collectibles live on Collectors Forge right now"
              items={mostExpensive}
            />
          )}

          {legendary.length === 0 && rare.length === 0 && epic.length === 0 && mostExpensive.length === 0 && (
            <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', padding: '2rem' }}>
              No collectibles in the catalogue yet.
            </p>
          )}

          {/* SHOP PREVIEW */}
          {shopPreview.length > 0 && (
            <section className="shop-section" data-aos="fade-up">
              <div className="container">
                <div className="section-header">
                  <span className="section-tag">🛒 Marketplace</span>
                  <h2 className="section-title" style={{ background: 'linear-gradient(135deg,#fff,var(--neon-pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Shop Now</h2>
                  <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-pink),var(--neon-orange))' }}></div>
                </div>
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
                <div style={{ textAlign: 'center', marginTop: '2rem' }}>
                  <Link to="/shop" className="btn-outline-neon" style={{ borderColor: 'var(--neon-pink)', color: 'var(--neon-pink)' }}>
                    See More In Shop →
                  </Link>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <hr className="neon-divider" />
      <Newsletter />
    </>
  );
}
