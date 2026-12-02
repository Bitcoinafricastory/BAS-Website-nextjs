'use client';

import Image from 'next/image';

import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, AtSign } from 'lucide-react';

export default function TestimonialCarousel({ testimonials = [] }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollByCard = (dir) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('[data-card]');
    const step = card ? card.offsetWidth + 20 : track.clientWidth * 0.85;
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector('[data-card]');
    const step = card ? card.offsetWidth + 20 : 1;
    setActiveIndex(Math.round(track.scrollLeft / step));
  };

  if (!testimonials.length) return null;

  return (
    <div className="relative">
      {/* Snap-scroll row: 1 card on mobile, about 1.3 on tablet, 3 on desktop.
          Native touch scroll on mobile, arrow buttons for pointer users. */}
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-4 px-4 pb-2 -mx-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {testimonials.map((testimonial) => (
          <figure
            key={testimonial.id}
            data-card
            className="nl-card snap-start shrink-0 w-[86%] sm:w-[60%] lg:w-[calc(33.333%-14px)] p-6 sm:p-7 flex flex-col"
          >
            <figcaption className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-full bg-[var(--nl-soft)] flex-none flex items-center justify-center font-semibold overflow-hidden">
                {testimonial.image ? (
                  <Image src={testimonial.image} alt={testimonial.name} width={48} height={48} className="w-full h-full object-cover" />
                ) : (
                  testimonial.avatar || (testimonial.name ? testimonial.name[0] : 'U')
                )}
              </span>
              <span>
                <b className="block text-[15px]">{testimonial.name || 'Anonymous'}</b>
                <span className="block nl-mute text-sm">{testimonial.role || testimonial.location || 'Movement member'}</span>
              </span>
            </figcaption>
            <blockquote className="nl-text2 text-[15px] leading-relaxed mt-5 line-clamp-6">&ldquo;{testimonial.text || 'Success story on X'}&rdquo;</blockquote>
            {testimonial.twitterLink && (
              <a href={testimonial.twitterLink} target="_blank" rel="noopener noreferrer" className="nl-btn2 nl-sm self-start mt-auto pt-0 !mt-5">
                <AtSign size={14} /> View post on X
              </a>
            )}
          </figure>
        ))}
      </div>

      <div className="flex items-center justify-center gap-5 mt-6">
        <button type="button" onClick={() => scrollByCard(-1)} className="nl-round" aria-label="Previous testimonials">
          <ArrowLeft size={18} />
        </button>
        <div className="flex gap-1.5" aria-hidden="true">
          {testimonials.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === activeIndex ? 'w-6 bg-[var(--nl-y)]' : 'w-1.5 bg-[var(--nl-line2)]'}`} />
          ))}
        </div>
        <button type="button" onClick={() => scrollByCard(1)} className="nl-round" aria-label="Next testimonials">
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}
