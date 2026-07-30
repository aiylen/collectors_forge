import { useEffect, useRef, useState } from 'react';
import api from '../api/client';

function StatItem({ target, label, delay }) {
  const numRef = useRef(null);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const dur = 1800;
            const step = Math.max(target, 1) / (dur / 16);
            let cur = 0;
            const t = setInterval(() => {
              cur = Math.min(cur + step, target);
              el.textContent = Math.floor(cur).toLocaleString();
              if (cur >= target) clearInterval(t);
            }, 16);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div className="col-6 col-md-3" data-aos="fade-up" data-aos-delay={delay}>
      <div className="stat-item">
        <div className="stat-num" ref={numRef}>0</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

export default function StatsBand() {
  const [stats, setStats] = useState({ listedCount: 0, userCount: 0, communityListingCount: 0, blogCount: 0 });

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/stats');
        setStats(res.data);
      } catch {
        // stats stay at 0 if the request fails — no fabricated fallback numbers
      }
    }
    load();
  }, []);

  return (
    <div className="stats-band">
      <div className="container">
        <div className="row gy-3 text-center">
          <StatItem target={stats.listedCount} label="Collectibles Listed" delay={0} />
          <StatItem target={stats.userCount} label="Registered Collectors" delay={100} />
          <StatItem target={stats.communityListingCount} label="Community Listings" delay={200} />
          <StatItem target={3} label="Years of Experience" delay={300} />
        </div>
      </div>
    </div>
  );
}
