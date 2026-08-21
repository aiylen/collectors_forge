import { useEffect, useRef } from 'react';

export default function CollectibleCard({ item }) {
  const fillRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (fillRef.current) fillRef.current.style.width = `${item.rarity}%`;
    }, 600);
    return () => clearTimeout(timer);
  }, [item.rarity]);

  return (
    <div className="c-card h-100">
      <span className="c-badge">{item.type}</span>
      <div className="card-img-wrap">
        <img src={item.img} alt={item.name} loading="lazy" />
      </div>
      <div className="card-body">
        <div className="c-name">{item.name}</div>
        <div style={{ fontSize: '0.7rem', color: 'rgba(224,224,240,0.45)', fontFamily: 'var(--font-mono)', marginBottom: '0.3rem' }}>{item.game}</div>
        <div className="c-price">{item.price}</div>
        <div className="rarity-bar">
          <div className="rarity-fill" ref={fillRef} style={{ width: '0%' }}></div>
        </div>
        <div className="c-meta mt-1">Rarity Index: {item.rarity}/100</div>
      </div>
    </div>
  );
}
