'use client';

// Gentle motion while scrolling, for pages that render <ScrollMotion />.
//   data-rise       the element rises into place the first time it is seen
//   data-stagger    its children do, one after the other
//   data-path       --p runs 0 to 1 as the reader scrolls past, and each
//                   [data-stop] inside gets data-on once the line reaches it
// Without JavaScript, or when the device asks for less motion, nothing is
// hidden and the path is simply complete. Only things still below the screen
// are hidden, so nothing flickers on load.
import { useEffect } from 'react';

export default function ScrollMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.dataset.motion = 'in';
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
      for (const path of paths) {
        const box = path.getBoundingClientRect();
        path.style.setProperty('--p', Math.min(1, Math.max(0, (line - box.top) / box.height)).toFixed(4));
        path.querySelectorAll('[data-stop]').forEach((stop) => {
          stop.dataset.on = stop.getBoundingClientRect().top < line ? '1' : '0';
        });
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
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return null;
}
