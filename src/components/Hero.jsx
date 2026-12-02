import Link from 'next/link';
import { ArrowRight, BookOpen, Calendar, Newspaper, Users } from 'lucide-react';

// Homepage hero in the BAS New Look: a black panel with the headline and two
// actions, the community photo beside it on desktop, then the four figures.
// Stories Published comes from the real article count (passed in from the
// homepage) so it can't go stale. The rest are figures only Destiny can know,
// so they stay manual.
const FALLBACK_STORY_COUNT = 45;

function buildStats(storyCount) {
  return [
    { value: storyCount || FALLBACK_STORY_COUNT, label: 'Stories published', Icon: Newspaper },
    { value: 500, label: 'People taught', Icon: BookOpen },
    { value: 50, label: 'Communities', Icon: Users },
    { value: 2, label: 'Years on the ground', Icon: Calendar },
  ];
}

// The entrance animation is plain CSS (.hero-rise in globals.css), so the
// headline shows as soon as the HTML paints, even on a slow connection.
const rise = (i) => ({ animationDelay: `${i * 80}ms` });

export default function Hero({ storyCount }) {
  const stats = buildStats(storyCount);
  return (
    <section id="hero" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8">
      <div className="nl-hero overflow-hidden grid lg:grid-cols-[1.05fr_0.95fr]">
        <div className="p-6 sm:p-10 lg:p-14 flex flex-col justify-center">
          <h1 style={rise(0)} className="hero-rise nl-h1 lg:!text-[56px] max-w-xl">
            Showing Africa&rsquo;s Bitcoin <span className="text-[var(--nl-y)]">proof&#8209;of&#8209;work.</span>
          </h1>
          <p style={rise(1)} className="hero-rise nl-sub !text-[16px] sm:!text-lg leading-relaxed mt-4 max-w-md">
            An independent media and education platform driving Bitcoin adoption across Africa through education, community building, and real stories from the people living it.
          </p>
          <div style={rise(2)} className="hero-rise mt-8 flex flex-wrap gap-3">
            <Link href="/news" className="nl-btn w-full sm:w-auto">Read the stories <ArrowRight size={18} /></Link>
            <Link href="/education" className="nl-btn2 w-full sm:w-auto">Study Bitcoin</Link>
          </div>
        </div>
        {/* Desktop-only photo. The <source> only matches at desktop widths and
            the fallback is a 1x1 inline GIF, so phones download nothing. */}
        <div className="hidden lg:block relative min-h-[480px]">
          <picture>
            <source media="(min-width: 1024px)" srcSet="/assets/dontebg.webp" />
            <img
              src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
              alt="Bitcoin Africa Story community meetup"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </picture>
        </div>
      </div>

      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-3 sm:mt-4">
        {stats.map(({ value, label, Icon }) => (
          <li key={label} className="nl-card p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
            <span className="nl-ico hidden sm:flex" aria-hidden="true"><Icon size={20} /></span>
            <span>
              <b className="block text-2xl sm:text-[28px] leading-none">{value}+</b>
              <span className="block nl-mute text-sm mt-1.5">{label}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
