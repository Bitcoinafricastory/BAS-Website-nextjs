'use client';

// Programs on /education with level buttons (All, then each level used).
// Every card stays in the HTML; the buttons only hide the others.
import { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function ProgramGrid({ programs }) {
  const levels = useMemo(() => ['All', ...new Set(programs.map((p) => p.level).filter(Boolean))], [programs]);
  const [level, setLevel] = useState('All');
  return (
    <>
      {levels.length > 2 && (
        <div role="group" aria-label="Level" className="nl-scroll !gap-2 mb-5 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          {levels.map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)}
              className={`flex-none min-h-10 px-4 rounded-full border text-sm font-semibold ${level === l ? 'bg-[var(--nl-ink)] text-[var(--nl-page)] border-[var(--nl-ink)]' : 'bg-[var(--nl-card)] border-[var(--nl-line2)]'}`}>
              {l}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))]">
        {programs.map((p) => (
          <Link key={`${p.kind}-${p.id}`} href={p.href}
            className={`nl-card nl-hover overflow-hidden flex-row sm:flex-col ${level === 'All' || p.level === level ? 'flex' : 'hidden'}`}>
            <span className="relative block flex-none nl-img w-[96px] sm:w-auto h-auto min-h-[96px] sm:h-[150px]">
              {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 640px) 320px, 96px" className="object-cover" />}
            </span>
            <span className="flex flex-col gap-1.5 p-3.5 sm:p-[18px] flex-1 min-w-0">
              {p.ours && <span className="nl-tag new self-start !h-[22px] !text-[11px]">By Bitcoin Africa Story</span>}
              <b className="nl-title text-base sm:text-[17px] leading-snug">{p.title}</b>
              {p.desc && <span className="nl-text2 text-sm line-clamp-2">{p.desc}</span>}
              <span className="nl-meta mt-auto pt-1">{p.level && <span>{p.level}</span>}{p.price && <span>{p.price}</span>}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
