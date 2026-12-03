'use client';

// "What we do" on the homepage: a row of cards that scrolls sideways, with
// arrow buttons on larger screens and a swipe on phones.
import { useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, GraduationCap, Mic, Newspaper, Users, MapPin } from 'lucide-react';

const ICONS = { news: Newspaper, podcast: Mic, directory: MapPin, classes: GraduationCap, community: Users };

export default function WhatWeDo({ items }) {
  const track = useRef(null);
  const move = (dir) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild;
    el.scrollBy({ left: dir * ((card?.offsetWidth || 340) + 16), behavior: 'smooth' });
  };

  return (
    <section id="what" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20" aria-labelledby="what-h">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 id="what-h" className="nl-h2">What we do</h2>
          <p className="nl-sub mt-1.5">Five ways we document and grow Bitcoin in Africa.</p>
        </div>
        <div className="hidden sm:flex gap-2.5">
          <button type="button" aria-label="Previous" onClick={() => move(-1)} className="nl-round !bg-[var(--nl-y)] !text-[var(--nl-on-y)] !border-0"><ArrowLeft size={18} /></button>
          <button type="button" aria-label="Next" onClick={() => move(1)} className="nl-round !bg-[var(--nl-y)] !text-[var(--nl-on-y)] !border-0"><ArrowRight size={18} /></button>
        </div>
      </div>
      <div ref={track} className="nl-scroll -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
        {items.map(({ key, title, text, href, cta, external }) => {
          const Icon = ICONS[key];
          return (
            <div key={key} className="nl-card flex-none w-[260px] sm:w-[340px] p-5 sm:p-[26px] flex flex-col gap-3 sm:min-h-[270px]">
              <span className="nl-ico" aria-hidden="true"><Icon size={20} /></span>
              <h3 className="text-lg">{title}</h3>
              <p className="nl-text2 text-[15px]">{text}</p>
              {external ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className="nl-btn2 !min-h-[42px] self-start mt-auto">{cta}</a>
              ) : (
                <Link href={href} className="nl-btn2 !min-h-[42px] self-start mt-auto">{cta}</Link>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
