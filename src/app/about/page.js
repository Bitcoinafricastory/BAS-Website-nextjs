import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { aboutPageSchema, jsonLdScript } from '@/lib/schema';
import { getActiveAuthors } from '@/lib/authors';
import { getEntities } from '@/lib/entities';
import { getAllNews } from '@/lib/news';
import { countByCountry } from '@/lib/entityTypes';
import { LEDGER, LEDGER_PERIOD, LEDGER_TOTAL } from '@/lib/ledger';
import ScrollMotion from '@/components/ScrollMotion';
import UiAvatar from '@/components/ui/Avatar';

export const revalidate = 3600;

export const metadata = {
  title: 'About Us',
  description:
    'Learn about our mission to empower Africa through Bitcoin education, community building, and grassroots initiatives.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/about' },
};

const QUESTION = 'Why are so many Africans still excluded from financial opportunities when Bitcoin exists?';

// From Destiny's own records (graduate, sign-up and feedback sheets, and the
// site's stories), checked 2 January 2027. The Ikorodu outreach and the meetups
// are from Destiny, the same day.
const YEARS = [
  ['2024', [
    ['We started teaching', 'Small Bitcoin meetups and classes in Nigeria.'],
    ['Outreach in Ikorodu', 'Community outreach on the ground in Ikorodu, Lagos, from our first year.'],
    ['First 100 students', 'Reached across several cities.'],
    ['First two online cohorts', '20 students graduated and were rewarded in sats.'],
    ['Beyond Nigeria', 'Classes reached Ghana, Kenya and South Africa.'],
  ]],
  ['2025', [
    ['300+ community members', 'Students, volunteers and educators across Africa.'],
    ['Four more cohorts', 'Cohorts 3 to 6 of the Bitcoin Diploma, taught live online.'],
    ['A year of meetups', 'Lots of them, plus school sessions, workshops and church outreach.'],
    ['Bitcoin Ikorodu', 'A Bitcoin circular economy in Lagos, now led by one of our graduates.'],
  ]],
  ['2026', [
    ['120 stories published', 'From circular economies and merchants to grants and regulation.'],
    ['100+ builders mapped', 'A public directory of the people and projects building Bitcoin in Africa.'],
    ['More meetups', 'Our third year was full of them too.'],
    ['The podcast', 'Long conversations with builders, from Ikorodu to Kibera.'],
    ['Cohorts 7 and 8', 'Cohort 8 brought a new four-module diploma and six guest teachers.'],
    ['Ikorodu grows', '6+ merchants accept bitcoin. One paid his shop rent from his Bitcoin savings.'],
    ['Free to reuse', 'We opened our stories and podcast to everyone under CC BY-SA 4.0.'],
  ]],
];

const H2 = 'text-[30px] sm:text-[40px] lg:text-[52px] leading-[1.06] !tracking-[-0.035em]';

export default async function AboutPage() {
  const [authors, entities, posts] = await Promise.all([getActiveAuthors(), getEntities(), getAllNews()]);
  const writers = [...authors].sort((a, b) => /founder/i.test(b.role || '') - /founder/i.test(a.role || '')).slice(0, 8);
  const stories = posts.length || '120+';
  const builders = entities.length || '115+';
  const countries = countByCountry(entities).length || 11;
  const figures = [
    [stories, 'Stories published', 'Stories'],
    ['250+', 'Diploma sign-ups', 'Sign-ups'],
    [builders, 'Builders in the directory', 'Builders'],
    [countries, 'African countries mapped', 'Countries'],
  ];
  const work = [
    { title: 'We report', text: 'The builders, communities and merchants making Bitcoin work in Africa, in stories and on our podcast.', href: '/news', cta: `Read ${stories} stories`, image: '/assets/story.webp', wide: true },
    { title: 'We teach', text: 'Eight free Bitcoin Diploma cohorts with My First Bitcoin, and lessons in schools.', href: '/education', cta: 'See our classes', image: '/assets/aboutus.webp' },
    { title: 'We build community', text: 'Meetups on the ground, and Bitcoin Ikorodu, where 6+ merchants accept bitcoin.', href: '/news/bitcoin-ikorodu-building-a-bitcoin-circular-economy-in-nigeria', cta: 'Visit Bitcoin Ikorodu', image: '/assets/bitcoin-ikorodu-kids.webp' },
    { title: 'We keep the record', text: 'A public directory of the people, companies and communities building Bitcoin here, checked by our reporters.', href: '/directory', cta: `Meet ${builders} builders`, image: '/assets/research.webp', wide: true },
  ];

  return (
    <div className="nl pt-16">
      <ScrollMotion />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(aboutPageSchema())} />

      {/* ===== Hero: same layout as Home and Education ===== */}
      <section className="max-w-7xl mx-auto lg:px-6 lg:pt-6 max-lg:[--nl-hero:#0b0b0b]">
        <div className="nl-hero bg-clip-padding relative overflow-hidden !rounded-none max-lg:!border-0 lg:!rounded-[28px] flex flex-col">
          <div className="relative z-10 order-2 lg:order-none -mt-[72px] lg:mt-0 px-4 sm:px-10 lg:px-14 lg:pt-16 lg:pb-12 lg:max-w-[640px]">
            <h1 className="hero-rise text-[34px] sm:text-[50px] lg:text-[56px] leading-[1.05] !font-normal !tracking-[-0.04em]">
              Independent reporting and free Bitcoin education, <span className="text-[var(--nl-y)]">from Lagos since 2024.</span>
            </h1>
            <p className="hero-rise [animation-delay:.1s] nl-sub !text-base sm:!text-lg leading-relaxed mt-3 sm:mt-6 max-w-[42ch]">
              Volunteer-led, funded by readers, and not affiliated with any exchange or company.
            </p>
            <div className="hero-rise [animation-delay:.2s] mt-5 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
              <Link href="/donate" className="nl-btn">Support us</Link>
              <Link href="/contact" className="nl-btn2">Contact us</Link>
            </div>
          </div>
          <div className="nl-herophoto nl-settle overflow-hidden relative order-1 lg:order-none h-[360px] sm:h-[520px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[62%]">
            <Image src="/assets/communities.webp" alt="Bitcoin Africa Story students and volunteers holding the banner at a meetup" fill priority
              sizes="(min-width: 1024px) 820px, 100vw" className="object-cover object-[52%_50%]" />
          </div>
          <dl className="relative z-10 order-3 lg:order-none grid grid-cols-4 gap-x-2 sm:gap-x-6 mx-4 my-6 sm:mx-10 sm:my-8 lg:mx-14">
            {figures.map(([n, label, short], i) => (
              <div key={label} className="hero-rise flex flex-col" style={{ animationDelay: `${0.3 + i * 0.08}s` }}>
                <dd className="order-1 m-0 text-[24px] sm:text-[48px] leading-none font-medium tracking-[-0.04em]">{n}</dd>
                <dt className="order-2 nl-sub !text-[12px] sm:!text-[15px] leading-snug mt-1.5 sm:mt-2">
                  <span className="sm:hidden">{short}</span><span className="hidden sm:inline">{label}</span>
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ===== The question: its words light up as the reader scrolls ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-36" aria-labelledby="ask-h">
        <h2 id="ask-h" data-path className="nl-ask text-[34px] sm:text-[54px] lg:text-[72px] leading-[1.1] !font-medium !tracking-[-0.045em] max-w-[17em]" style={{ '--n': QUESTION.split(' ').length }}>
          {QUESTION.split(' ').map((w, i) => <span key={i} style={{ '--i': i }}>{w} </span>)}
        </h2>
        <div data-rise className="mt-8 sm:mt-14 lg:ml-[38%] nl-text2 text-[17px] sm:text-[20px] leading-[1.65] space-y-5 max-w-[36em]">
          <p>In 2024 that question started small meetups in Nigeria. They grew into a network of learners, merchants, educators and creators across the continent.</p>
          <p>Today we report on the people building Bitcoin in Africa, teach the Bitcoin Diploma for free, and help communities use bitcoin day to day.</p>
        </div>
      </section>

      {/* ===== What we do: a wide and a narrow photo, then the other way round ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-32" aria-labelledby="do-h">
        <h2 data-rise id="do-h" className={`${H2} mb-6 sm:mb-10`}>What we do</h2>
        <div data-stagger className="nl-scroll !gap-4 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 lg:!grid lg:grid-cols-12 lg:!gap-5 lg:!overflow-visible">
          {work.map((w) => (
            <Link key={w.title} href={w.href} className={`nl-photo nl-photo-big nl-zoom group flex-none w-[82%] sm:w-[calc((100%-16px)/2)] h-[420px] sm:h-[460px] lg:w-auto ${w.wide ? 'lg:col-span-7' : 'lg:col-span-5'}`}>
              <span className="pic"><Image src={w.image} alt="" fill sizes={w.wide ? '(min-width: 1024px) 720px, (min-width: 640px) 50vw, 82vw' : '(min-width: 1024px) 510px, (min-width: 640px) 50vw, 82vw'} className="object-cover" /></span>
              <span className="relative z-10 flex flex-col gap-2 p-6 sm:p-7 lg:p-8">
                <b className="text-xl sm:text-2xl lg:text-[32px] leading-tight tracking-[-0.025em]">{w.title}</b>
                <span className="text-[15px] lg:text-[17px] leading-relaxed text-[#d4d4d8] max-lg:min-h-[6.5em] max-w-[44ch]">{w.text}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-[15px] text-[var(--nl-y)] mt-1">{w.cta} <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== Our story: the year stays put while its milestones go by ===== */}
      <section className="nl-band mt-20 sm:mt-32 py-16 sm:py-28" aria-labelledby="story-h">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 data-rise id="story-h" className={H2}>How it grew</h2>
          <ol className="list-none m-0 p-0 mt-8 sm:mt-16">
            {YEARS.map(([year, items]) => (
              <li key={year} className="lg:grid lg:grid-cols-[38%_1fr] border-t border-[#33333a] pb-10 sm:pb-16">
                <b className="nl-year">{year}</b>
                <ul data-stagger className="list-none m-0 p-0 grid sm:grid-cols-2 gap-x-10 gap-y-7 sm:gap-y-10 pt-1 lg:pt-10">
                  {items.map(([title, text]) => (
                    <li key={title}>
                      <b className="block text-[19px] sm:text-[22px] leading-snug tracking-[-0.02em] font-semibold">{title}</b>
                      <p className="text-[#c9c9ce] text-[15px] sm:text-[17px] leading-relaxed mt-1.5">{text}</p>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== Writers. They are not the BAS team (Destiny, 2 January 2027): do not
          call them that, and add a team section only with names from Destiny. ===== */}
      {writers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-32" aria-labelledby="writers-h">
          <div data-rise className="flex items-end justify-between gap-4 mb-6 sm:mb-10">
            <div>
              <h2 id="writers-h" className={H2}>Our writers</h2>
              <p className="nl-sub sm:!text-[17px] mt-2 sm:mt-3">The people behind the stories you read here.</p>
            </div>
            <Link href="/authors" className="nl-btn2 flex-none">All writers</Link>
          </div>
          <div data-stagger className="nl-scroll !gap-4 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:!grid sm:grid-cols-2 lg:grid-cols-4 sm:!gap-x-5 sm:!gap-y-10 sm:!overflow-visible">
            {writers.map((a) => (
              <Link key={a.id || a.slug} href={`/authors/${(a.slug || '').trim()}`} className="nl-zoom group flex-none w-[68%] sm:w-auto">
                <span className="nl-edge relative block aspect-square rounded-[24px] overflow-hidden"><UiAvatar src={a.avatar} name={a.name} size={300} className="!bg-none !bg-[var(--nl-y)] !w-full !h-full text-[64px]" /></span>
                <b className="nl-title block text-xl leading-snug tracking-[-0.02em] mt-4">{a.name}</b>
                {a.role && <span className="nl-text2 block text-[15px] leading-snug mt-1">{a.role}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ===== The ledger ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-32 pb-16 sm:pb-24" aria-labelledby="money-h">
        <div className="bg-[var(--nl-y)] text-[#111] rounded-[24px] sm:rounded-[32px] p-6 sm:p-12 lg:p-14">
          <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
            <div>
              <h2 id="money-h" className={H2}>Every sat is published</h2>
              <p className="text-base sm:text-[19px] leading-relaxed mt-3 max-w-[44ch]">Donors gave {LEDGER_TOTAL} from {LEDGER_PERIOD}. This is where it went.</p>
            </div>
            <Link href="/donate#ledger" className="nl-btn !bg-[#111] !text-white w-full sm:w-auto">See the ledger</Link>
          </div>
          <div data-rise className="nl-split mt-8 sm:mt-14" aria-hidden="true">{LEDGER.map((r) => <i key={r.label} style={{ flexGrow: r.pct }} />)}</div>
          <ul className="nl-splitkey list-none m-0 p-0 mt-6 sm:mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-3 sm:gap-y-5">
            {LEDGER.map((r) => (
              <li key={r.label} className="flex items-center gap-3 text-[15px] sm:text-[17px]"><i aria-hidden="true" /><span className="flex-1">{r.label}</span><b className="font-semibold">{r.pct}%</b></li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
