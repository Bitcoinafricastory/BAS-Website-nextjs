'use client';

// "What we do" on the homepage: cards that slide sideways. Phones swipe
// (one card and a peek of the next); larger screens show two or three whole
// cards at a time with arrow buttons, so nothing is ever cut off mid-card.
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, GraduationCap, MapPin, Mic, Newspaper, Users } from 'lucide-react';

const ICONS = { news: Newspaper, podcast: Mic, directory: MapPin, classes: GraduationCap, community: Users };

export default function WhatWeDo({ items }) {
  const track = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const sync = () => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
  };
  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const onResize = () => sync();
    window.addEventListener('resize', onResize);
    const t = setTimeout(sync, 0);
    return () => { clearTimeout(t); window.removeEventListener('resize', onResize); };
  }, []);

  const move = (dir) => {
    const el = track.current;
    if (!el) return;
    const card = el.firstElementChild;
    el.scrollBy({ left: dir * ((card?.offsetWidth || 320) + 20), behavior: 'smooth' });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="what-h">
      <div className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
        <h2 id="what-h" className="text-[26px] sm:text-[40px] leading-[1.1] !tracking-[-0.03em]">What we do</h2>
        <div className="hidden sm:flex gap-2">
          <button type="button" aria-label="Previous" onClick={() => move(-1)} disabled={edge.start}
            className="nl-round !w-12 !h-12 disabled:opacity-40"><ArrowLeft size={18} /></button>
          <button type="button" aria-label="Next" onClick={() => move(1)} disabled={edge.end}
            className="nl-round !w-12 !h-12 disabled:opacity-40"><ArrowRight size={18} /></button>
        </div>
      </div>
      <div ref={track} onScroll={sync} className="nl-scroll !gap-4 sm:!gap-5 -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 scroll-px-4 sm:scroll-px-0">
        {items.map(({ key, title, text, href, cta, external, image }) => {
          const Icon = ICONS[key] || Newspaper;
          const Tag = external ? 'a' : Link;
          const extra = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
          return (
            <Tag key={key} href={href} {...extra}
              className="nl-photo nl-zoom group flex-none w-[82%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] h-[400px] sm:h-[460px]">
              <span className="pic"><Image src={image} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 82vw" className="object-cover" /></span>
              <span className="relative z-10 flex flex-col gap-2 p-6 sm:p-7">
                <b className="flex items-center gap-2.5 text-xl sm:text-2xl tracking-[-0.02em]"><Icon size={22} className="text-[var(--nl-y)] flex-none" aria-hidden="true" />{title}</b>
                <span className="text-[15px] leading-relaxed text-[#d4d4d8] min-h-[4.9em]">{text}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-[15px] text-[var(--nl-y)]">{cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
              </span>
            </Tag>
          );
        })}
      </div>
    </section>
  );
}
