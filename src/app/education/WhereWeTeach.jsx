'use client';

// Phones: a row of photos to swipe. Laptops: the places on the left, and the
// photo of the chosen one on the right.
import { useState } from 'react';
import Image from 'next/image';

export default function WhereWeTeach({ places }) {
  const [active, setActive] = useState(0);
  return (
    <div data-rise className="nl-scroll !gap-4 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 lg:relative lg:!flex-col lg:!gap-0 lg:!overflow-visible lg:min-h-[500px] lg:justify-center">
      {places.map((p, i) => (
        <div key={p.title} data-active={i === active} onMouseEnter={() => setActive(i)}
          className="group flex-none w-[82%] sm:w-[calc((100%-16px)/2)] lg:w-[36%] lg:border-t lg:border-[var(--nl-line2)] lg:last:border-b">
          <span className="relative block aspect-[4/3] rounded-[20px] overflow-hidden nl-img lg:absolute lg:aspect-auto lg:inset-y-0 lg:right-0 lg:w-[58%] lg:rounded-[28px] transition-[opacity,scale] duration-500 lg:opacity-0 lg:scale-[.98] lg:group-data-[active=true]:opacity-100 lg:group-data-[active=true]:scale-100">
            <Image src={p.image} alt={p.alt} fill sizes="(min-width: 1024px) 720px, (min-width: 640px) 50vw, 82vw" className={p.poster ? 'object-contain bg-[#0b0b0b]' : 'object-cover'} />
          </span>
          <button type="button" aria-pressed={i === active} onClick={() => setActive(i)} onFocus={() => setActive(i)}
            className="block w-full text-left mt-4 lg:mt-0 lg:py-7 max-lg:pointer-events-none cursor-pointer">
            <b className="block text-xl sm:text-2xl lg:text-[30px] leading-tight tracking-[-0.02em] transition-colors duration-300 lg:text-[var(--nl-mute)] lg:group-data-[active=true]:text-[var(--nl-ink)]">{p.title}</b>
            <span className="block text-[var(--nl-text2)] lg:text-[var(--nl-mute)] lg:group-data-[active=true]:text-[var(--nl-text2)] transition-colors duration-300 text-[15px] sm:text-base leading-relaxed mt-1.5">{p.text}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
