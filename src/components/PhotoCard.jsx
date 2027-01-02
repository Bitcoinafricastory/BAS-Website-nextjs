// Carousel card: photo on top fading into a dark panel with the words.
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

export default function PhotoCard({ title, text, href, cta, external, image, imageClass = '', Icon }) {
  const Tag = external ? 'a' : Link;
  const extra = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  return (
    <Tag href={href} {...extra}
      className="nl-photo nl-zoom group flex-none w-[82%] sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] h-[400px] sm:h-[460px]">
      <span className="pic"><Image src={image} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 82vw" className={`object-cover ${imageClass}`} /></span>
      <span className="relative z-10 flex flex-col gap-2 p-6 sm:p-7">
        <b className="flex items-center gap-2.5 text-xl sm:text-2xl tracking-[-0.02em]">{Icon && <Icon size={22} className="text-[var(--nl-y)] flex-none" aria-hidden="true" />}{title}</b>
        <span className="text-[15px] leading-relaxed text-[#d4d4d8] min-h-[4.9em]">{text}</span>
        <span className="inline-flex items-center gap-2 font-semibold text-[15px] text-[var(--nl-y)]">{cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></span>
      </span>
    </Tag>
  );
}
