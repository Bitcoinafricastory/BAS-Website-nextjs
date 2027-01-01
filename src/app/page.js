import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, MapPin, Play, Plus } from 'lucide-react';
import { getAllNews, getTestimonials, getPodcastEpisodes } from '@/lib/news';
import { getEntities } from '@/lib/entities';
import { getFeatured, getLatest } from '@/lib/editorial';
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

const href = (p) => `/news/${p.slug || p.id}`;
const shortDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
const author = (p) => p.author || p.authorName || '';
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

const FAQS = [
  {
    q: 'How do I share my story?',
    a: 'Send it through the Share your story page. Tell us who you are, where you are, and what you are building with Bitcoin.',
  },
  {
    q: 'Can I reuse your stories?',
    a: 'Yes. Our stories and podcast are free to reuse under CC BY-SA 4.0. Credit Bitcoin Africa Story, link to the original, and share your version under the same licence.',
  },
  {
    q: 'Is the Bitcoin Diploma free?',
    a: 'Yes. The classes, the student guide and the certificate are all free. More than 100 people have learned with us, and Cohort 9 starts in 2027.',
  },
  {
    q: 'How do I add my project to the directory?',
    a: 'Use the form at the bottom of the Directory page. Our reporters check every entry before it goes live.',
  },
];

// Section title with an optional "more" link on the right.
function SectionHead({ id, title, link, linkText }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5 sm:mb-8">
      <h2 id={id} className="text-[26px] sm:text-[40px] leading-[1.1] !tracking-[-0.03em]">{title}</h2>
      {link && <Link href={link} className="nl-link !min-h-0 !text-sm sm:!text-base !font-semibold whitespace-nowrap sm:pb-1">{linkText} <ArrowRight size={16} /></Link>}
    </div>
  );
}

// Directory entries filed under these are not in one particular country.
const NOT_A_COUNTRY = /pan-african|multiple|other/i;

export default async function HomePage() {
  const [posts, entities, testimonials, episodes] = await Promise.all([
    getAllNews(),
    getEntities(),
    getTestimonials(),
    getPodcastEpisodes(),
  ]);

  // Each story appears once on the page: the top pick, the three beside it,
  // then the next five as "Latest stories".
  const top = getFeatured(posts);
  const side = getLatest(posts, 3, top ? [top.id] : []);
  const used = [top?.id, ...side.map((p) => p.id)].filter(Boolean);
  const latest = getLatest(posts, 5, used);

  const perCountry = new Map();
  for (const { country } of entities) {
    if (country && !NOT_A_COUNTRY.test(country)) perCountry.set(country, (perCountry.get(country) || 0) + 1);
  }
  const byCountry = [...perCountry].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const countries = byCountry.length;
  const figures = [
    [posts.length, 'Stories published', 'Stories'],
    [8, 'Diploma cohorts', 'Cohorts'],
    [entities.length, 'Builders in the directory', 'Builders'],
    [episodes.length, 'Podcast episodes', 'Episodes'],
  ];
  const whatWeDo = [
    { key: 'news', title: 'News and stories', text: 'Reporting on the people, projects and policy shaping Bitcoin across the continent.', href: '/news', cta: 'Read the news', image: '/assets/story.webp' },
    { key: 'podcast', title: 'Podcast', text: 'Long conversations with builders, from Kibera to Ikorodu.', href: '/podcast', cta: 'Listen', image: episodes[0]?.image || '/assets/aboutus.webp' },
    { key: 'directory', title: 'The directory', text: `${entities.length} people, companies and communities building Bitcoin${countries ? ` in ${countries} countries and beyond` : ''}.`, href: '/directory', cta: 'Browse the directory', image: '/assets/research.webp' },
    { key: 'classes', title: 'Free Bitcoin classes', text: 'The Bitcoin Diploma, taught live with My First Bitcoin. Cohort 9 starts in 2027.', href: '/education', cta: 'Learn with us', image: '/assets/education.webp' },
    { key: 'community', title: 'Community', text: 'Meetups on the ground, and Telegram and WhatsApp groups for Bitcoiners across Africa.', href: TELEGRAM, cta: 'Join the community', external: true, image: '/assets/communities.webp' },
  ];
  const [ep, ...moreEps] = episodes;
  const [bigStory, ...smallStories] = latest;

  return (
    <div className="nl pt-16">
      {/* ===== Hero: the photo fades into the panel, figures along the bottom.
          Phones: full-width photo with the words over its foot. Laptops: photo on the right. ===== */}
      <section className="max-w-7xl mx-auto lg:px-6 lg:pt-6 max-lg:[--nl-hero:#0b0b0b]">
        <div className="nl-hero bg-clip-padding relative overflow-hidden !rounded-none max-lg:!border-0 lg:!rounded-[28px] flex flex-col">
          <div className="relative z-10 order-2 lg:order-none -mt-[72px] lg:mt-0 px-4 sm:px-10 lg:px-14 lg:pt-20 lg:pb-16 lg:max-w-[620px]">
            <h1 className="text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.02] !font-normal !tracking-[-0.04em]">
              Africa&rsquo;s Bitcoin stories, <span className="text-[var(--nl-y)]">from the ground.</span>
            </h1>
            <p className="nl-sub hidden sm:block !text-lg leading-relaxed mt-6 max-w-[42ch]">
              News, interviews and a podcast on the people using Bitcoin across Africa, and free classes for anyone starting out.
            </p>
            <div className="mt-5 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
              <Link href="/news" className="nl-btn"><span className="sm:hidden">Read stories</span><span className="hidden sm:inline">Read the stories</span></Link>
              <Link href="/education" className="nl-btn2"><span className="sm:hidden">Learn free</span><span className="hidden sm:inline">Learn Bitcoin free</span></Link>
            </div>
          </div>
          <div className="nl-herophoto relative order-1 lg:order-none h-[410px] sm:h-[520px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]">
            <Image
              src="/assets/dontebg.webp"
              alt="The Bitcoin Africa Story community holding the banner at a meetup"
              fill
              priority
              sizes="(min-width: 1024px) 820px, 100vw"
              className="object-cover object-[38%_50%] lg:object-[62%_60%]"
            />
          </div>
          <span className="absolute z-10 left-4 top-4 sm:left-6 sm:top-6 lg:left-auto lg:right-6 inline-flex items-center gap-1.5 h-[30px] sm:h-[34px] px-3 rounded-full bg-white text-[#111] text-[12px] sm:text-[13px] font-semibold">
            <MapPin size={14} aria-hidden="true" /> Lagos, Nigeria
          </span>
          <dl className="relative z-10 order-3 lg:order-none grid grid-cols-4 gap-x-2 sm:gap-x-6 mx-4 my-6 sm:mx-10 sm:my-8 lg:mx-14">
            {figures.map(([n, label, short]) => (
              <div key={label} className="flex flex-col">
                <dd className="order-1 m-0 text-[24px] sm:text-[48px] leading-none font-medium tracking-[-0.04em]">{n}</dd>
                <dt className="order-2 nl-sub !text-[12px] sm:!text-[15px] leading-snug mt-1.5 sm:mt-2">
                  <span className="sm:hidden">{short || label}</span><span className="hidden sm:inline">{label}</span>
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ===== Top pick ===== */}
      {top && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="top-h">
          <SectionHead id="top-h" title="Top pick" link="/news" linkText="All stories" />
          <div className="grid gap-6 lg:gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Link href={href(top)} className="nl-zoom group block max-sm:bg-[var(--nl-card)] max-sm:border max-sm:border-[var(--nl-line)] max-sm:rounded-2xl max-sm:overflow-hidden max-sm:pb-5">
              <span className="relative block aspect-[16/10] sm:rounded-2xl overflow-hidden nl-img">
                {top.image && <Image src={top.image} alt={top.title} fill priority sizes="(min-width: 1280px) 720px, 100vw" className="object-cover" />}
              </span>
              <span className="nl-meta mt-4 max-sm:px-5">{top.category && <span>{top.category}</span>}<span>{shortDate(top.date)}</span>{top.readTime && <span>{top.readTime}</span>}</span>
              <b className="block text-[22px] sm:text-[32px] leading-[1.15] tracking-[-0.02em] mt-2 max-sm:px-5 group-hover:underline decoration-[var(--nl-y)] decoration-[3px] underline-offset-4">{top.title}</b>
              {top.excerpt && <span className="nl-text2 text-[15px] sm:text-[17px] leading-relaxed mt-3 line-clamp-3 max-sm:px-5">{top.excerpt}</span>}
              {author(top) && <span className="block nl-mute text-sm mt-3 max-sm:px-5">By {author(top)}</span>}
            </Link>
            <div className="nl-divide max-sm:flex max-sm:flex-col max-sm:gap-3">
              {side.map((p, i) => (
                <Link key={p.id} href={href(p)} className={`nl-zoom group flex gap-4 items-start ${i ? 'pt-5' : ''} pb-5 max-sm:flex-row-reverse max-sm:items-center max-sm:bg-[var(--nl-card)] max-sm:border max-sm:border-[var(--nl-line)] max-sm:rounded-2xl max-sm:p-3`}>
                  <span className="min-w-0 flex-1">
                    <span className="nl-meta">{p.category && <span>{p.category}</span>}<span>{shortDate(p.date)}</span></span>
                    <b className="block text-[17px] sm:text-[19px] leading-snug mt-1.5 group-hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">{p.title}</b>
                    {p.excerpt && <span className="hidden sm:line-clamp-2 nl-text2 text-sm leading-normal mt-1.5">{p.excerpt}</span>}
                  </span>
                  <span className="relative w-[92px] h-[72px] sm:w-[124px] sm:h-[92px] rounded-xl overflow-hidden flex-none nl-img">
                    {p.image && <Image src={p.image} alt="" fill sizes="124px" className="object-cover" />}
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/news" className="nl-btn2 w-full mt-4 sm:hidden">All stories</Link>
        </section>
      )}

      {/* ===== Latest stories (larger screens; phones go to All stories) ===== */}
      {latest.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24 hidden sm:block" aria-labelledby="latest-h">
          <SectionHead id="latest-h" title="Latest stories" link="/news" linkText="More stories" />
          <div className="grid gap-x-8 gap-y-10 lg:grid-cols-2">
            <Link href={href(bigStory)} className="nl-zoom group block">
              <span className="relative block aspect-[4/3] rounded-[20px] overflow-hidden nl-img nl-edge">
                {bigStory.image && <Image src={bigStory.image} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />}
              </span>
              <span className="nl-meta mt-5">{bigStory.category && <span>{bigStory.category}</span>}<span>{shortDate(bigStory.date)}</span></span>
              <b className="block text-[28px] leading-[1.15] tracking-[-0.02em] mt-2 group-hover:underline decoration-[var(--nl-y)] decoration-[3px] underline-offset-4">{bigStory.title}</b>
            </Link>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 content-between">
              {smallStories.map((p) => (
                <Link key={p.id} href={href(p)} className="nl-zoom group block">
                  <span className="relative block aspect-[16/10] rounded-2xl overflow-hidden nl-img nl-edge">
                    {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 300px, 50vw" className="object-cover" />}
                  </span>
                  <span className="nl-meta mt-3">{p.category && <span>{p.category}</span>}<span>{shortDate(p.date)}</span></span>
                  <b className="block text-[17px] leading-snug mt-1.5 group-hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">{p.title}</b>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== What we do: a row of cards that slides ===== */}
      <WhatWeDo items={whatWeDo} />

      {/* ===== Where the builders are: countries in large type ===== */}
      {byCountry.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="where-h">
          <SectionHead id="where-h" title="Where the builders are" link="/directory" linkText="Directory" />
          <ul className="list-none m-0 p-0 flex flex-wrap gap-x-5 gap-y-1 sm:gap-x-10 sm:gap-y-2">
            {byCountry.map(([name, n]) => (
              <li key={name} className="flex items-start gap-1 sm:gap-2 text-[28px] sm:text-[52px] leading-[1.2] tracking-[-0.04em]">
                {name}
                <span className="mt-[0.35em] text-[12px] sm:text-[15px] leading-none tracking-normal font-semibold text-center min-w-[22px] sm:min-w-[26px] px-1.5 py-[5px] rounded-full bg-[var(--nl-y)] text-[var(--nl-on-y)]">{n}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ===== Podcast ===== */}
      {ep && (
        <section id="podcast" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="pod-h">
          <SectionHead id="pod-h" title="Podcast" link="/podcast" linkText="All episodes" />
          <div className="grid gap-6 lg:gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
            <a href={ep.url || '/podcast'} target={ep.url ? '_blank' : undefined} rel="noopener noreferrer" aria-label={`Play episode ${ep.episodeNumber || ''}`.trim()} className="relative block aspect-[16/9] rounded-2xl overflow-hidden nl-img">
              {ep.image && <Image src={ep.image} alt={ep.title} fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />}
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[68px] h-[68px] rounded-full bg-white text-[#111] shadow-lg flex items-center justify-center"><Play size={26} fill="currentColor" /></span>
            </a>
            <div>
              {ep.episodeNumber && <span className="nl-meta">Latest · Episode {ep.episodeNumber}</span>}
              <h3 className="text-xl sm:text-2xl leading-snug mt-1.5 mb-4">{ep.title}</h3>
              {moreEps.slice(0, 3).map((e) => (
                <a key={e.id} href={e.url || '/podcast'} target={e.url ? '_blank' : undefined} rel="noopener noreferrer" className="nl-ep">
                  <i aria-hidden="true"><Play size={14} fill="currentColor" /></i>
                  <span className="font-semibold line-clamp-1">{e.title}</span>
                  {e.episodeNumber && <span className="ml-auto nl-mute text-[13px] whitespace-nowrap">Ep. {e.episodeNumber}</span>}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== What people say: quotes, not boxes ===== */}
      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="say-h">
          <SectionHead id="say-h" title="What people say" />
          <div className="nl-scroll !gap-4 md:!gap-6 -mx-4 px-4 scroll-px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:[&>*:nth-child(n+4)]:hidden">
            {testimonials.map((t) => (
              <figure key={t.id} className="m-0 flex flex-col gap-3 flex-none w-[82%] md:w-auto border-l-2 border-[var(--nl-y)] pl-5 max-sm:border max-sm:border-[var(--nl-line)] max-sm:rounded-2xl max-sm:bg-[var(--nl-card)] max-sm:p-5">
                <blockquote className="m-0 text-[16px] leading-relaxed">&ldquo;{t.text}&rdquo;</blockquote>
                <figcaption className="flex items-center gap-3 mt-auto">
                  <span className="nl-av !w-9 !h-9 !text-sm">
                    {t.image ? <Image src={t.image} alt="" width={36} height={36} className="w-full h-full object-cover" /> : initials(t.name)}
                  </span>
                  <span className="text-sm">
                    <b className="block">{t.name || 'Anonymous'}</b>
                    {t.twitterLink
                      ? <a href={t.twitterLink} target="_blank" rel="noopener noreferrer" className="nl-mute underline underline-offset-2">{t.location || t.role || 'On X'}, on X</a>
                      : (t.location || t.role) && <span className="nl-mute">{t.location || t.role}</span>}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ===== Questions ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="faq-h">
        <SectionHead id="faq-h" title="Questions" link="/faq" linkText="All questions" />
        <div className="grid gap-x-12 gap-y-2.5 lg:grid-cols-2 items-start">
          {FAQS.map((f, i) => (
            <details key={f.q} className="nl-faq" open={i === 0}>
              <summary>{f.q}<span className="pm" aria-hidden="true"><Plus size={16} /></span></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ===== Support ===== */}
      <section id="donate" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-24">
        <div className="nl-soft !rounded-[20px] p-6 sm:px-10 sm:py-9 flex flex-wrap items-center justify-between gap-6 sm:gap-x-12">
          <div className="max-w-[640px]">
            <h2 className="text-2xl sm:text-[28px] leading-tight">Keep the stories and classes free</h2>
            <p className="nl-text2 mt-2">Donations in sats pay for reporting trips, the podcast and classes.</p>
          </div>
          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            <Link href="/donate" className="nl-btn flex-1 sm:flex-none">Donate in sats</Link>
            <Link href="/share" className="nl-btn2 flex-1 sm:flex-none">Share your story</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
