'use client';

// Every student's feedback on one moving wall. Laptops: three columns drift up
// and down. Phones: three rows drift sideways and can be dragged with a finger.
// It stops on hover, on touch, with the Pause button and when off screen.
// "See all" stops it and lays every card out to read. With reduced motion the
// wall stays still and scrolls by hand (see .nl-wall in new-look.css).
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { STUDENT_FEEDBACK as ALL } from './studentFeedback';

const LANES = [0, 1, 2].map((n) => ALL.filter((_, i) => i % 3 === n));
const SECONDS_PER_CARD = [7, 8.5, 7.6];
const TONE = { 4: 'hi', 11: 'ink' }; // card number in each lane -> colour

function Cards({ items, lane, copy }) {
  return (
    <ul aria-hidden={copy || undefined} className={copy ? 'copy' : undefined}>
      {items.map((f, i) => (
        <li key={f.text} data-tone={TONE[(i + lane * 2) % 17]} data-long={f.text.length > 75 ? '' : undefined}>
          <blockquote>{f.text}</blockquote>
          <p><b>{f.who}</b><span>{f.topic}</span></p>
        </li>
      ))}
    </ul>
  );
}

export default function FeedbackWall({ id }) {
  const section = useRef(null);
  const wall = useRef(null);
  const drag = useRef(null);
  const [open, setOpen] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = wall.current;
    const io = new IntersectionObserver(([e]) => { el.toggleAttribute('data-away', !e.isIntersecting); });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Dragging a row moves its animation forwards or backwards.
  const down = (e) => {
    if (open || e.pointerType === 'mouse') return;
    const lane = e.currentTarget;
    const run = lane.firstElementChild;
    const anim = run.getAnimations()[0];
    if (!anim || getComputedStyle(run).flexDirection !== 'row') return;
    const time = anim.effect.getComputedTiming().duration;
    drag.current = { anim, time, x: e.clientX, from: Number(anim.currentTime) || 0, perPx: (time / (run.scrollWidth / 2)) * (lane.dataset.back ? -1 : 1) };
    lane.dataset.hold = '1';
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const t = d.from - (e.clientX - d.x) * d.perPx;
    d.anim.currentTime = ((t % d.time) + d.time) % d.time;
  };
  const up = (e) => { drag.current = null; delete e.currentTarget.dataset.hold; };

  const toggleAll = () => {
    setOpen(!open);
    if (open) requestAnimationFrame(() => section.current?.scrollIntoView({ block: 'start' }));
  };

  return (
    <section ref={section} className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-28 scroll-mt-16" aria-labelledby={id}>
      <div data-rise className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 mb-6 sm:mb-10">
        <div>
          <h2 id={id} className="text-[30px] sm:text-[40px] lg:text-[52px] leading-[1.06] !tracking-[-0.035em] max-w-[15em] text-balance">What our students said about our program</h2>
          <p className="nl-sub sm:!text-[17px] mt-2 sm:mt-3 max-w-[52ch]">{ALL.length} students, one line each, from our end of course form.</p>
        </div>
        <div className="flex gap-2">
          {!open && (
            <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play the moving feedback' : 'Pause the moving feedback'} className="nl-round nl-wall-pause !w-12 !h-12">
              {paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
          )}
          <button type="button" onClick={toggleAll} aria-expanded={open} aria-controls="feedback-wall" className="nl-btn2">{open ? 'Show less' : `See all ${ALL.length}`}</button>
        </div>
      </div>
      <div ref={wall} id="feedback-wall" data-rise className="nl-wall" data-open={open ? '' : undefined} data-paused={paused ? '' : undefined}>
        {LANES.map((items, n) => (
          <div key={n} className="lane" data-back={n === 1 ? '1' : undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
            <div className="run" style={{ '--t': `${Math.round(items.length * SECONDS_PER_CARD[n])}s` }}>
              <Cards items={items} lane={n} />
              {!open && <Cards items={items} lane={n} copy />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
