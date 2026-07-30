import { useEffect, useState } from 'react';
import api from '../api/client';

const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const RANK_STYLES = {
  1: { emoji: '🥇', color: 'var(--neon-yellow)', label: 'ELITE' },
  2: { emoji: '🥈', color: '#c0c0c0', label: 'PRO' },
  3: { emoji: '🥉', color: '#cd7f32', label: 'PRO' },
};

function tierFor(rank) {
  if (rank <= 3) return RANK_STYLES[rank];
  if (rank <= 10) return { emoji: rank, color: 'var(--neon-cyan)', label: 'VETERAN' };
  if (rank <= 30) return { emoji: rank, color: 'var(--neon-purple)', label: 'COLLECTOR' };
  return { emoji: rank, color: 'var(--neon-green)', label: 'MEMBER' };
}

export default function Leaderboard() {
  const [collectors, setCollectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/leaderboard?limit=100');
        setCollectors(res.data);
      } catch {
        setError('Could not load the leaderboard right now.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const top3 = collectors.slice(0, 3);
  const rest = collectors.slice(3);

  return (
    <div style={{ position: 'relative', zIndex: 2, padding: '5rem 1.5rem 4rem' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="section-tag">🏆 Global Rankings</span>
          <h1 className="section-title" style={{ fontSize: 'clamp(2rem,6vw,4rem)' }}>Top Collectors</h1>
          <div className="section-line" style={{ background: 'linear-gradient(90deg,var(--neon-yellow),var(--neon-pink))' }}></div>
          <p style={{ color: 'rgba(224,224,240,0.55)', maxWidth: 560, margin: '1rem auto 0', fontSize: '0.9rem' }}>
            Ranked by real, approved marketplace listings — the more you list and sell on Collectors Forge, the higher you climb.
          </p>
        </div>

        {loading && (
          <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)' }}>Loading rankings…</p>
        )}
        {!loading && error && (
          <p style={{ textAlign: 'center', color: 'var(--neon-pink)', fontFamily: 'var(--font-mono)' }}>{error}</p>
        )}

        {!loading && !error && collectors.length === 0 && (
          <p style={{ textAlign: 'center', color: 'rgba(224,224,240,0.5)', fontFamily: 'var(--font-mono)', padding: '2rem' }}>
            No ranked collectors yet — be the first to list a collectible for sale and claim #1.
          </p>
        )}

        {!loading && !error && top3.length > 0 && (
          <div className="row g-3 mb-4">
            {top3.map((c) => {
              const tier = RANK_STYLES[c.rank];
              return (
                <div key={c.userId} className="col-md-4">
                  <div
                    style={{
                      background: 'var(--dark-card)',
                      border: `1px solid ${tier.color}`,
                      boxShadow: `0 0 24px ${tier.color}33`,
                      padding: '1.6rem',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '2.2rem', marginBottom: '0.4rem' }}>{tier.emoji}</div>
                    <div
                      style={{
                        width: 56, height: 56, borderRadius: '50%', margin: '0 auto 0.7rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-tech)', fontSize: '1.1rem', fontWeight: 700,
                        border: `2px solid ${tier.color}`, color: tier.color,
                        background: tier.color + '15',
                      }}
                    >
                      {c.username?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div style={{ fontFamily: 'var(--font-tech)', color: '#fff', fontSize: '1rem', marginBottom: '0.2rem' }}>
                      {c.username}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'rgba(224,224,240,0.5)', marginBottom: '0.6rem' }}>
                      {c.collectionType}
                    </div>
                    <div style={{ fontFamily: 'var(--font-tech)', color: tier.color, fontSize: '1.2rem' }}>{fmt(c.totalValue)}</div>
                    <div style={{ fontSize: '0.65rem', color: 'rgba(224,224,240,0.4)', marginTop: '0.2rem' }}>{c.itemCount} items listed</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && rest.length > 0 && (
          <div style={{ border: '1px solid rgba(0,245,255,0.15)', background: 'var(--dark-card)' }}>
            {rest.map((c) => {
              const tier = tierFor(c.rank);
              return (
                <div
                  key={c.userId}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '0.9rem 1.2rem',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-tech)', color: tier.color, fontSize: '0.9rem', width: 28 }}>
                    #{c.rank}
                  </span>
                  <span
                    style={{
                      width: 34, height: 34, borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--font-tech)', fontSize: '0.8rem',
                      border: `1px solid ${tier.color}`, color: tier.color, background: tier.color + '15',
                      flexShrink: 0,
                    }}
                  >
                    {c.username?.[0]?.toUpperCase() || '?'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: '#fff', fontSize: '0.85rem', fontFamily: 'var(--font-tech)' }}>{c.username}</div>
                    <div style={{ fontSize: '0.68rem', color: 'rgba(224,224,240,0.45)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {c.collectionType} · {c.itemCount} items
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.6rem', letterSpacing: '1px', textTransform: 'uppercase',
                      color: tier.color, border: `1px solid ${tier.color}`, padding: '0.2rem 0.5rem',
                      flexShrink: 0,
                    }}
                  >
                    {tier.label}
                  </span>
                  <span style={{ fontFamily: 'var(--font-tech)', color: '#fff', fontSize: '0.85rem', flexShrink: 0 }}>
                    {fmt(c.totalValue)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
