import { useEffect } from 'react';

// A simple, lightweight cursor dot — no easing loop, no trailing ring.
// Position updates directly on mousemove (no requestAnimationFrame needed).
export default function CustomCursor() {
  useEffect(() => {
    // Skip entirely on touch devices — there's no mouse to track
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const dot = document.getElementById('cursor-dot');
    if (!dot) return;

    const onMove = (e) => {
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };

    document.addEventListener('mousemove', onMove, { passive: true });
    return () => document.removeEventListener('mousemove', onMove);
  }, []);

  return <div id="cursor-dot"></div>;
}
