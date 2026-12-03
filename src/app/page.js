import Link from 'next/link';
import Image from 'next/image';
import { GraduationCap, MapPin, Mic, Newspaper, Play, Plus, Search } from 'lucide-react';
import { getAllNews, getTestimonials, getPodcastEpisodes } from '@/lib/news';
import { getEntities } from '@/lib/entities';
import { getFeatured, getLatest } from '@/lib/editorial';
import LatestStories from '@/components/home/LatestStories';
import WhatWeDo from '@/components/home/WhatWeDo';
import { SITE_URL } from '@/lib/schema';

export const metadata = {
  title: 'Bitcoin Africa Story | Bitcoin Adoption, News & Stories from Africa',
  description:
    'Independent media and education platform documenting Bitcoin adoption, innovation, and impact across Africa — through journalism, podcasts, education, and community reporting.',
  alternates: { canonical: SITE_URL },
  // NOTE: a page-level `openGraph` / `twitter` object REPLACES the one in
  // layout.js — it does not merge with it. Omitting `images` here meant the
  // homepage shipped with no og:image at all, while every sub-page (which
  // doesn't override openGraph) correctly inherited the layout's. Any page
  // that overrides these blocks must repeat the image explicitly.
  openGraph: {
    title: 'Bitcoin Africa Story | Bitcoin Adoption, News & Stories from Africa',
    description:
      'Documenting Bitcoin adoption, innovation, and impact across Africa — through journalism, podcasts, education, and community reporting.',
    url: SITE_URL,
    siteName: 'Bitcoin Africa Story',
    type: 'website',
    images: [
      {
        url: `${SITE_URL}/assets/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: 'Bitcoin Africa Story — Documenting Bitcoin adoption across Africa',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bitcoin Africa Story',
    description:
      'Documenting Bitcoin adoption, innovation, and impact across Africa.',
    images: [`${SITE_URL}/assets/og-image.jpg`],
  },
};

export const revalidate = 300;

const TELEGRAM = 'https://t.me/+KirVlW8gMMtlNDI8';
const TOPICS = ['Adoption', 'Community', 'Education', 'Technology'];
const DAY = 24 * 3600 * 1000;
// Published in the last three days. The page is rebuilt every five minutes.
const isNew = (p) => Boolean(p?.date) && Date.now() - new Date(p.date).getTime() < 3 * DAY;

const href = (p) => `/news/${p.slug || p.id}`;
const shortDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
const shortRead = (r) => (r ? String(r).replace(/\s*read$/i, '') : '');
const author = (p) => p.author || p.authorName || '';
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

// Only the fields a card needs go to the browser.
const card = (p) => ({ id: p.id, href: href(p), title: p.title, image: p.image || '', category: p.category || '', date: shortDate(p.date), readTime: shortRead(p.readTime) });

const FAQS = [
  {
    q: 'How do I share my story?',
    a: 'Send it through Share your story on the News page. Tell us who you are, where you are, and what you are building with Bitcoin.',
  },
  {
    q: 'Can I reuse your stories?',
    a: 'Yes. Our stories and podcast are free to reuse under CC BY-SA 4.0. Credit Bitcoin Africa Story, link to the original, and share your version under the same licence.',
  },
  {
    q: 'Is the Bitcoin Diploma free?',
    a: 'Yes. The classes, the student guide and the certificate are all free. More than 100 people have learned with us, and Cohort 9 starts next year.',
  },
  {
    q: 'How do I add my project to the directory?',
    a: 'Use the form at the bottom of the Directory page. Our reporters check every entry before it goes live.',
  },
];

export default async function HomePage() {
  const [posts, entities, testimonials, episodes] = await Promise.all([
    getAllNews(),
    getEntities(),
    getTestimonials(),
    getPodcastEpisodes(),
  ]);

  const top = getFeatured(posts);
  const side = getLatest(posts, 3, top ? [top.id] : []);
  const used = [top?.id, ...side.map((p) => p.id)].filter(Boolean);
  const latest = getLatest(posts, 50, used);
  const topics = { All: latest.slice(0, 4).map(card) };
  for (const t of TOPICS) topics[t] = posts.filter((p) => p.category === t && p.id !== top?.id).slice(0, 4).map(card);
  const newest = getLatest(posts, 1)[0];

  const countries = new Set(entities.map((e) => e.country).filter(Boolean)).size;
  const stats = [
    { n: posts.length, label: 'Stories published', short: 'Stories published', Icon: Newspaper },
    { n: 8, label: 'Diploma cohorts', short: 'Diploma cohorts', Icon: GraduationCap },
    { n: entities.length, label: 'Builders in the directory', short: 'Directory builders', Icon: MapPin },
    { n: episodes.length, label: 'Podcast episodes', short: 'Podcast episodes', Icon: Mic },
  ];
  const whatWeDo = [
    { key: 'news', title: 'News and stories', text: 'Reporting on the people, projects and policy shaping Bitcoin across the continent.', href: '/news', cta: 'Read the news' },
    { key: 'podcast', title: 'Podcast', text: 'Long conversations with builders, from Kibera to Ikorodu.', href: '/podcast', cta: 'Listen' },
    { key: 'directory', title: 'The directory', text: `${entities.length} people, companies and communities building Bitcoin${countries ? ` in ${countries} countries` : ''}.`, href: '/directory', cta: 'Browse the directory' },
    { key: 'classes', title: 'Free Bitcoin classes', text: 'The Bitcoin Diploma, taught live with My First Bitcoin. Cohort 9 starts next year.', href: '/education', cta: 'Learn with us' },
    { key: 'community', title: 'Community', text: 'Meetups on the ground, and Telegram and WhatsApp groups for Bitcoiners across Africa.', href: TELEGRAM, cta: 'Join the community', external: true },
  ];
  const [ep, ...moreEps] = episodes;

  return (
    <div className="nl pt-16">
      {/* ===== Hero ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        <div className="nl-hero overflow-hidden rounded-[24px] sm:rounded-[28px] p-5 sm:p-10 lg:p-14 flex flex-wrap items-center gap-8 lg:gap-12">
          <div className="flex-[1_1_480px] min-w-0">
            <h1 className="text-[34px] sm:text-[46px] lg:text-[58px] leading-[1.06] !font-normal tracking-[-0.03em]">
              Africa&rsquo;s Bitcoin stories, <span className="text-[var(--nl-y)]">from the ground.</span>
            </h1>
            <p className="nl-sub !text-base sm:!text-lg leading-relaxed mt-4 max-w-[46ch]">
              <span className="sm:hidden">News, interviews and a podcast on Bitcoin across Africa, and free classes.</span>
              <span className="hidden sm:inline">News, interviews and a podcast on the people using Bitcoin across Africa, and free classes for anyone starting out.</span>
            </p>
            <div className="mt-7 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
              <Link href="/news" className="nl-btn"><span className="sm:hidden">Read stories</span><span className="hidden sm:inline">Read the stories</span></Link>
              <Link href="/education" className="nl-btn2"><span className="sm:hidden">Learn free</span><span className="hidden sm:inline">Learn Bitcoin free</span></Link>
            </div>
            <form role="search" action="/search" method="get" className="nl-search mt-8 hidden md:flex">
              <Search size={20} className="flex-none opacity-60" aria-hidden="true" />
              <input type="search" name="q" placeholder="Search stories, people or places" aria-label="Search stories, people or places" />
              <button type="submit" className="nl-btn !min-h-12">Search</button>
            </form>
          </div>
          <div className="flex-[1_1_420px] min-w-0 relative sm:pl-7 pb-10">
            <Image
              src="/assets/dontebg.webp"
              alt="The Bitcoin Africa Story community holding the banner at a meetup"
              width={1200}
              height={900}
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="w-full h-[240px] sm:h-[360px] lg:h-[440px] object-cover rounded-[18px] sm:rounded-[22px]"
            />
            {newest && (
              <Link href={href(newest)} className="absolute left-0 sm:left-0 bottom-0 w-[calc(100%-24px)] sm:w-[320px] ml-3 sm:ml-0 bg-white text-[#111] rounded-2xl p-3 sm:px-[18px] sm:py-4 shadow-[0_18px_40px_-12px_rgba(0,0,0,.45)] flex gap-3 items-center">
                {newest.image && <Image src={newest.image} alt="" width={64} height={64} className="w-14 h-14 sm:w-16 sm:h-16 rounded-[10px] object-cover flex-none" />}
                <span className="min-w-0">
                  <span className="block text-xs text-[#6b7280]">Latest story</span>
                  <b className="text-sm leading-snug line-clamp-2">{newest.title}</b>
                </span>
              </Link>
            )}
            <span className="hidden sm:inline-flex absolute right-4 top-4 items-center gap-1.5 h-[34px] px-3 rounded-full bg-white text-[#111] text-[13px] font-semibold">
              <MapPin size={14} aria-hidden="true" /> Lagos, Nigeria
            </span>
          </div>
        </div>
      </section>

      {/* ===== Figures ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:pt-5">
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map(({ n, label, short, Icon }) => (
            <li key={label} className="nl-card flex items-center gap-4 p-4 sm:px-[22px] sm:py-5">
              <span className="nl-ico hidden sm:flex" aria-hidden="true"><Icon size={20} /></span>
              <span>
                <b className="block text-[22px] leading-tight">{n}</b>
                <span className="nl-mute text-sm"><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{label}</span></span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ===== Top pick ===== */}
      {top && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px]" aria-labelledby="top-h">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5 sm:mb-6">
            <div>
              <h2 id="top-h" className="nl-h2">Top pick</h2>
              <p className="nl-sub mt-1.5">The story to read today.</p>
            </div>
            <Link href="/news" className="nl-btn2 !min-h-11 hidden md:inline-flex">All stories</Link>
          </div>
          <div className="flex flex-wrap gap-4 sm:gap-5">
            <Link href={href(top)} className="nl-card nl-hover overflow-hidden flex-[999_1_560px] min-w-0">
              <span className="relative block h-[220px] sm:h-[360px] nl-img">
                {top.image && <Image src={top.image} alt={top.title} fill priority sizes="(min-width: 1280px) 720px, 100vw" className="object-cover" />}
                <span className="absolute left-4 top-4 flex gap-1.5">
                  {top.category && <span className="nl-tag">{top.category}</span>}
                  {isNew(top) && <span className="nl-tag new">New</span>}
                </span>
              </span>
              <span className="block p-5 sm:px-[26px] sm:pt-6 sm:pb-[26px]">
                <b className="nl-title block text-[22px] sm:text-[28px] leading-[1.2] tracking-[-0.015em]">{top.title}</b>
                {top.excerpt && <span className="nl-text2 text-[15px] sm:text-base mt-2.5 mb-4 line-clamp-3">{top.excerpt}</span>}
                <span className="nl-meta">
                  {author(top) && <span>{author(top)}</span>}
                  {top.readTime && <span>{top.readTime}</span>}
                  <span>{shortDate(top.date)}</span>
                </span>
              </span>
            </Link>
            <div className="flex-[1_1_440px] min-w-0 flex flex-col gap-3">
              {side.map((p) => (
                <Link key={p.id} href={href(p)} className="nl-card nl-hover flex gap-4 sm:gap-[18px] p-3 sm:p-4 items-start">
                  <span className="relative w-[96px] h-[72px] sm:w-[150px] sm:h-[112px] rounded-xl overflow-hidden flex-none nl-img">
                    {p.image && <Image src={p.image} alt="" fill sizes="150px" className="object-cover" />}
                  </span>
                  <span className="min-w-0">
                    <b className="nl-title text-[15px] sm:text-[17px] leading-snug mb-1.5 line-clamp-3">{p.title}</b>
                    {p.excerpt && <span className="hidden sm:line-clamp-2 nl-text2 text-sm leading-normal mb-2">{p.excerpt}</span>}
                    <span className="nl-meta">
                      {p.category && <span>{p.category}</span>}
                      {p.readTime ? <span>{shortRead(p.readTime)}</span> : <span>{shortDate(p.date)}</span>}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/news" className="nl-btn2 w-full mt-4 md:hidden">All stories</Link>
        </section>
      )}

      {/* ===== Latest stories (larger screens) ===== */}
      <LatestStories topics={topics} />

      {/* ===== What we do ===== */}
      <WhatWeDo items={whatWeDo} />

      {/* ===== Podcast ===== */}
      {ep && (
        <section id="podcast" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20" aria-labelledby="pod-h">
          <div className="mb-5 sm:mb-6">
            <h2 id="pod-h" className="nl-h2">Podcast</h2>
            <p className="nl-sub mt-1.5">Long conversations with people building Bitcoin in Africa.</p>
          </div>
          <div className="nl-card overflow-hidden flex flex-wrap">
            <a href={ep.url || '/podcast'} target={ep.url ? '_blank' : undefined} rel="noopener noreferrer" aria-label={`Play episode ${ep.episodeNumber || ''}`.trim()} className="relative block flex-[1_1_520px] min-w-0 min-h-[200px] sm:min-h-[320px] nl-img">
              {ep.image && <Image src={ep.image} alt={ep.title} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />}
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[72px] h-[72px] rounded-full bg-[var(--nl-y)] text-[#111] flex items-center justify-center"><Play size={28} fill="currentColor" /></span>
            </a>
            <div className="flex-[1_1_420px] min-w-0 p-5 sm:p-8">
              {ep.episodeNumber && <span className="nl-mute text-sm">Episode {ep.episodeNumber}</span>}
              <h3 className="text-xl sm:text-2xl leading-snug mt-1.5 mb-4 sm:mb-5">{ep.title}</h3>
              {moreEps.slice(0, 3).map((e) => (
                <a key={e.id} href={e.url || '/podcast'} target={e.url ? '_blank' : undefined} rel="noopener noreferrer" className="nl-ep">
                  <i aria-hidden="true"><Play size={14} fill="currentColor" /></i>
                  <span className="font-semibold line-clamp-1">{e.title}</span>
                  {e.episodeNumber && <span className="ml-auto nl-mute text-[13px] whitespace-nowrap">Ep. {e.episodeNumber}</span>}
                </a>
              ))}
              <Link href="/podcast" className="nl-btn2 !min-h-11 mt-5">All episodes</Link>
            </div>
          </div>
        </section>
      )}

      {/* ===== What people say ===== */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20" aria-labelledby="say-h">
          <div className="sm:text-center mb-5 sm:mb-7">
            <h2 id="say-h" className="nl-h2">What people say</h2>
            <p className="nl-sub mt-1.5">In their own words, on X.</p>
          </div>
          <div className="nl-scroll -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:[&>*:nth-child(n+4)]:hidden">
            {testimonials.map((t) => (
              <figure key={t.id} className="nl-card m-0 p-[22px] flex flex-col gap-3.5 flex-none w-[82%] md:w-auto">
                <figcaption className="flex items-center gap-3">
                  <span className="nl-av">
                    {t.image ? <Image src={t.image} alt="" width={48} height={48} className="w-full h-full object-cover" /> : initials(t.name)}
                  </span>
                  <span>
                    <b className="block text-[15px]">{t.name || 'Anonymous'}</b>
                    {(t.location || t.role) && <span className="nl-mute text-[13px]">{t.location || t.role}</span>}
                  </span>
                </figcaption>
                <blockquote className="m-0 nl-text2 text-[15px] leading-relaxed">&ldquo;{t.text}&rdquo;</blockquote>
                {t.twitterLink && (
                  <a href={t.twitterLink} target="_blank" rel="noopener noreferrer" className="mt-auto text-sm font-semibold underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">View post on X</a>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ===== Questions ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 flex flex-wrap gap-6 sm:gap-x-16 sm:gap-y-10" aria-labelledby="faq-h">
        <div className="flex-[1_1_320px] min-w-0">
          <h2 id="faq-h" className="nl-h2">Questions</h2>
          <p className="nl-sub mt-1.5 max-w-[32ch]">Something else? Write to us on WhatsApp or Telegram.</p>
          <Link href="/contact" className="nl-btn2 mt-5 hidden sm:inline-flex">Contact us</Link>
        </div>
        <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-2.5">
          {FAQS.map((f, i) => (
            <details key={f.q} className="nl-faq" open={i === 0}>
              <summary>{f.q}<span className="pm" aria-hidden="true"><Plus size={16} /></span></summary>
              <p>{f.a}</p>
            </details>
          ))}
          <Link href="/contact" className="nl-btn2 mt-2 sm:hidden">Contact us</Link>
        </div>
      </section>

      {/* ===== Donate ===== */}
      <section id="donate" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="nl-hero rounded-[24px] sm:rounded-[28px] p-6 sm:px-14 sm:py-12 flex flex-wrap items-center justify-between gap-6 sm:gap-x-12">
          <div className="max-w-[640px]">
            <h2 className="text-2xl sm:text-[30px] leading-tight">Keep the stories and classes free</h2>
            <p className="nl-sub mt-2.5">Donations in sats pay for reporting trips, the podcast and classes.</p>
          </div>
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 w-full sm:w-auto">
            <Link href="/donate" className="nl-btn">Donate in sats</Link>
            <Link href="/news#share" className="nl-btn2">Share your story</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
