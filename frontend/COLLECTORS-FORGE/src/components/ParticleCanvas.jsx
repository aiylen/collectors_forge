import { useEffect } from 'react';

export default function ParticleCanvas() {
  useEffect(() => {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return; // skip the animation entirely

    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    const COLORS = ['#00f5ff','#ff2d78','#b400ff','#f5e642','#39ff14'];
    const PARTICLE_COUNT = 35; // was 80 — lighter on lower-end devices

    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    class P {
      constructor() { this.reset(); }
      reset() {
        this.x = Math.random() * W; this.y = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.4; this.vy = (Math.random() - 0.5) * 0.4;
        this.r = Math.random() * 1.5 + 0.5;
        this.c = COLORS[Math.floor(Math.random() * COLORS.length)];
        this.a = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.c;
        ctx.globalAlpha = this.a;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new P());

    let rafId;
    let paused = document.hidden;

    const animate = () => {
      if (!paused) {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
      }
      rafId = requestAnimationFrame(animate);
    };
    animate();

    const onVisibilityChange = () => { paused = document.hidden; };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return <canvas id="particles-canvas"></canvas>;
}
