'use client';

// A titled row of cards that slides sideways. Phones swipe; larger screens get
// arrow buttons, which disappear when every card already fits. data-rise only
// does something on pages that render <ScrollMotion />.
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function Carousel({ id, title, sub, children }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
  };
  useEffect(() => {
    if (!track.current) return undefined;
    window.addEventListener('resize', sync);
    const t = setTimeout(sync, 0);
    return () => { clearTimeout(t); window.removeEventListener('resize', sync); };
  }, []);

  const move = (dir) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * ((el.firstElementChild?.offsetWidth || 320) + 20), behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby={id}>
      <div data-rise className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
        <div>
          <h2 id={id} className="text-[26px] sm:text-[40px] leading-[1.1] !tracking-[-0.03em]">{title}</h2>
          {sub && <p className="nl-sub sm:!text-[17px] mt-2 max-w-[58ch]">{sub}</p>}
        </div>
        {!(edge.start && edge.end) && (
          <div className="hidden sm:flex gap-2">
            <button type="button" aria-label="Previous" onClick={() => move(-1)} disabled={edge.start}
              className="nl-round !w-12 !h-12 disabled:opacity-40"><ArrowLeft size={18} /></button>
            <button type="button" aria-label="Next" onClick={() => move(1)} disabled={edge.end}
              className="nl-round !w-12 !h-12 disabled:opacity-40"><ArrowRight size={18} /></button>
          </div>
        )}
      </div>
      <div ref={track} onScroll={sync} data-rise className="nl-scroll !gap-4 sm:!gap-5 -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 scroll-px-4 sm:scroll-px-0">
        {children}
      </div>
    </section>
  );
}
