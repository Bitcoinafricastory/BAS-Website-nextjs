'use client';

// Gentle motion while scrolling, for pages that render <ScrollMotion />.
//   data-rise       the element rises into place the first time it is seen
//   data-stagger    its children do, one after the other
//   data-path       --p runs 0 to 1 as the reader scrolls past, and each
//                   [data-stop] inside gets data-on once the line reaches it
//   data-count      a whole number that counts up when its data-rise parent rises
// Without JavaScript, or when the device asks for less motion, nothing is
// hidden and the path is simply complete. Only things still below the screen
// are hidden, so nothing flickers on load.
import { useEffect } from 'react';

export default function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const counts = new Map();
    const countUp = (el) => {
      const node = el.firstChild;
      const to = Number(node?.nodeValue);
      if (!to) return;
      const start = performance.now() + 250;
      const tick = (t) => {
        const k = Math.min(1, Math.max(0, (t - start) / 1300));
        node.nodeValue = String(Math.round(to * (1 - (1 - k) ** 2)));
        if (k < 1) counts.set(node, [requestAnimationFrame(tick), to]);
        else counts.delete(node);
      };
      counts.set(node, [requestAnimationFrame(tick), to]);
    };

    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.dataset.motion = 'in';
        e.target.querySelectorAll('[data-count]').forEach(countUp);
        seen.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -10% 0px' });
    const waiting = [...document.querySelectorAll('[data-rise], [data-stagger]')]
      .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
    waiting.forEach((el) => { el.dataset.motion = 'wait'; seen.observe(el); });

    const paths = [...document.querySelectorAll('[data-path]')];
    let frame = 0;
    const draw = () => {
      frame = 0;
      const line = window.innerHeight * 0.62;
      // Measure everything first, then write, so the page is laid out once.
      const next = paths.map((path) => {
        const box = path.getBoundingClientRect();
        return [path, Math.min(1, Math.max(0, (line - box.top) / box.height)).toFixed(4),
          [...path.querySelectorAll('[data-stop]')].map((stop) => [stop, stop.getBoundingClientRect().top < line ? '1' : '0'])];
      });
      for (const [path, p, stops] of next) {
        path.style.setProperty('--p', p);
        for (const [stop, on] of stops) if (stop.dataset.on !== on) stop.dataset.on = on;
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(draw); };
    if (paths.length) {
      draw();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
    }

    return () => {
      seen.disconnect();
      waiting.forEach((el) => { delete el.dataset.motion; });
      counts.forEach(([id, to], node) => { cancelAnimationFrame(id); node.nodeValue = String(to); });
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return null;
}
