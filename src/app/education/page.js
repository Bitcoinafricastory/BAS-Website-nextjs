import { getEducationData, isClosedCohort } from '@/lib/education';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Bus, Check, CupSoda, PenLine, Send, ShoppingBasket, Smartphone, Tag } from 'lucide-react';
import BitcoinVideos from './BitcoinVideos';
import ProgramGrid from './ProgramGrid';
import NewsletterSignup from '@/components/NewsletterSignup';
import Carousel from '@/components/Carousel';
import ScrollMotion from '@/components/ScrollMotion';
import WhereWeTeach from './WhereWeTeach';
import Avatar from '@/components/ui/Avatar';
import { getTestimonials } from '@/lib/news';
import { GRADUATION } from '@/lib/grading';
import { courseListSchema, jsonLdScript, educationVideoSchema } from '@/lib/schema';

export const revalidate = 300;

// The cohort on now. Update for each new cohort: dates are class days
// (classes are at 17:00 WAT, 16:00 UTC).
const COHORT = {
  name: 'Cohort 8',
  dates: '16 November to 2 December 2026',
  schedule: 'Mondays, Wednesdays and Fridays at 17:00 WAT on Google Meet.',
  modules: [
    { title: 'Understanding Money', when: '16 and 18 November', dates: ['2026-11-16', '2026-11-18'], educators: ['Blaise Peter', 'Ash C'] },
    { title: 'How Bitcoin Works', when: '20 and 23 November', dates: ['2026-11-20', '2026-11-23'], educators: ['Matheus Benevenuto', 'Alex Hadonou'] },
    { title: 'Using Bitcoin Safely', when: '25 and 27 November', dates: ['2026-11-25', '2026-11-27'], educators: ['Patrick Maynard', 'David Blunden'] },
    { title: 'Bitcoin in Your Community', when: '30 November and 2 December', dates: ['2026-11-30', '2026-12-02'], educators: ['Destiny Smart'] },
  ],
};
// Portraits cut from the Cohort 8 poster, in public/assets/education.
const portrait = (name) => `/assets/education/teacher-${name.toLowerCase().replace(/\s+/g, '-')}.webp`;

// Shown along the foot of the hero: [number, label, short label for phones].
// From Destiny's records, 2 January 2027: 253 different people signed up for
// Cohorts 1 to 7 (Cohort 8 not counted), certificates are issued up to number
// 76, and students finished from Nigeria, South Africa, Kenya, Tanzania, Ghana,
// Zambia, Uganda and Malawi.
const FIGURES = [
  ['8', 'Diploma cohorts', 'Cohorts'],
  ['250+', 'People signed up', 'Sign-ups'],
  ['75+', 'Graduates with a certificate', 'Graduates'],
  ['8', 'African countries', 'Countries'],
];

// Graduates whose stories we have published. The first one is shown large.
const GRADUATES = [
  { title: 'Mary Otigbu', text: 'Cohort 2. Trains young people in Johannesburg, and came back to teach the diploma as a guest lecturer.', href: '/news/educating-the-next-generation', cta: 'Johannesburg, South Africa', image: '/assets/education/mary-otigbu-students.webp', imageClass: 'object-[70%_50%]' },
  { title: 'Omega', text: 'Thought Bitcoin was a scam until he took our online classes. Now leads Bitcoin Ikorodu, where local shops accept bitcoin.', href: '/news/bitcoin-ikorodu-building-a-bitcoin-circular-economy-in-nigeria', cta: 'Lagos, Nigeria', image: '/assets/education/bitcoin-ikorodu.webp' },
  { title: 'Emmanuel Gbodzi', text: 'Cohort 4. Helps his town set up wallets and use sats through Bitcoin Aves, and runs meetups.', href: '/news/proof-of-work-alumni-spotlight-series-1', cta: 'Akatsi, Ghana', image: '/assets/education/emmanuel-gbodzi.webp', imageClass: 'object-[50%_20%]' },
];

const PLACES = [
  { title: 'In schools', text: 'We take Bitcoin lessons into classrooms, in plain language.', image: '/assets/aboutus.webp', alt: 'A Bitcoin Africa Story teacher speaking to a class of pupils' },
  { title: 'Live online', text: 'The Bitcoin Diploma, taught live on Google Meet with My First Bitcoin. A phone and data is all you need.', image: '/assets/education/cohort-8-teachers.webp', alt: 'Poster of the Cohort 8 teachers', poster: true },
  { title: 'At meetups', text: 'The teaching started at small meetups in Nigeria. In 2025 we hosted more than 10 events.', image: '/assets/research.webp', alt: 'People at a Bitcoin Africa Story meetup' },
];

const YEARS = [
  ['2024', 'Started teaching Bitcoin in Nigeria, then ran our first two online cohorts. 20 students graduated and were rewarded in sats.'],
  ['2025', 'Ran Cohorts 3 to 6. More than 60 people signed up for Cohort 4 with no paid ads. Launched Bitcoin Ikorodu, now led by a graduate.'],
  ['2026', 'Ran Cohorts 7 and 8. Cohort 8 moved to the new four-module diploma, with six guest teachers joining from five countries.'],
];

// Everything below is from the end of course form, answered by 50 students of
// Cohorts 3 to 7. Their own words, with only capitals, full stops and one typo tidied,
// and no names: ask the student before adding one.
// (53 answers, three people sent it twice.) 28 of the 50 said yes to "Have you used Bitcoin in real life since starting?"
const USED = { yes: 28, of: 50 };
const BRAIDER = 'I am a hair braider and I’ve started accepting sats as a form of payment in my business. I have a QR code on the wall and customers can make payment by just scanning it.';
const USES = [
  { Icon: ShoppingBasket, text: 'To buy groceries from Pick n Pay.', who: 'Cohort 4' },
  { Icon: Tag, text: 'I now receive Bitcoin as payments for my goods.', who: 'Cohort 4' },
  { Icon: Bus, text: 'Paying fare, buying airtime.', who: 'Cohort 5' },
  { Icon: CupSoda, text: 'I spent some sats to buy a bottle of Coke at one of our merchant’s tuckshop.', who: 'Cohort 4' },
  { Icon: Send, text: 'Yes I have, for cross border payments.', who: 'Cohort 3' },
  { Icon: Smartphone, text: 'I have been able to top up my mobile with data and airtime using the Bitcoin Lightning Network.', who: 'Cohort 7' },
];
const FEEDBACK = [
  { id: 'c7-daily', name: 'Cohort 7 student', text: 'I see Bitcoin not as an alternative anymore, but as something I must put effort into understanding and making part of my daily life.' },
  { id: 'c3-zero', name: 'Cohort 3 student', text: 'I had basically zero knowledge of the technology behind Bitcoin, but the program has opened my eyes to the innovations and need of Bitcoin.' },
  { id: 'c5-asset', name: 'Cohort 5 student', text: 'Before the program, I saw Bitcoin as a trading asset. Now I understand that it is digital money that is decentralized and gives individuals full control over their money and value without relying on banks.' },
  { id: 'c4-more', name: 'Cohort 4 student', text: 'I had thought that I could only learn the basic things of Bitcoin and keep it on the surface but after this programme, I want to learn even more.' },
  { id: 'c6-regret', name: 'Cohort 6 student', text: 'Future cohorts should take their time to learn about Bitcoin in this Bitcoin Africa Story educational program and they will never have regrets.' },
  { id: 'c4-tutors', name: 'Cohort 4 student', text: 'Lessons delivery hasn’t been centralised on one tutor but rather distributed among great minds across Africa, which is a plus.' },
].map((f) => ({ ...f, role: 'End of course feedback', anonymous: true }));

const H2 = 'text-[26px] sm:text-[40px] leading-[1.1] !tracking-[-0.03em]';
const classTime = (d) => new Date(`${d}T16:00:00Z`).getTime();
const nowMs = () => Date.now();
const dayLabel = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '');

export const metadata = {
  title: 'Bitcoin Education Africa | Learn Bitcoin for Free',
  description:
    'Learn Bitcoin for free with live classes from Bitcoin Africa Story: eight Bitcoin Diploma cohorts since 2024, school sessions, meetups, and programs across Africa.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/education' },
};

export default async function EducationPage() {
  const [{ testimonials, programs: savedPrograms, otherPrograms, videos, resources }, siteTestimonials] = await Promise.all([getEducationData(), getTestimonials()]);

  // Cohorts that have finished are not offered as programs to join.
  const programs = (savedPrograms || []).filter((p) => !isClosedCohort(p));

  // Student feedback first, then Dashboard > Education testimonials, then the
  // site testimonials that are about our teaching.
  const quotes = [
    ...FEEDBACK,
    ...(testimonials || []),
    ...siteTestimonials.filter((t) => /educat|diploma|graduate/i.test(t.text || '')),
  ].filter((t) => t.text && t.name);

  // Course schema from real program data — makes free programs eligible for
  // Google's course rich results and readable by AI answer engines.
  // Programs store their blurb in `desc`, not `description` — remap it here,
  // otherwise every course in this list emits with an empty description.
  const allPrograms = [...(programs || []), ...(otherPrograms || [])].map((p) => ({ ...p, description: p.desc }));
  const coursesSchema = courseListSchema(allPrograms);

  // VideoObject per education video — makes each eligible for a video thumbnail
  // in normal search and for Google's Videos tab. Gracefully empty when no
  // videos exist in the collection.
  const videoSchemas = (videos || []).map((v) => educationVideoSchema(v)).filter(Boolean);

  const now = nowMs();
  const classDates = COHORT.modules.flatMap((m) => m.dates);
  const taught = classDates.filter((d) => classTime(d) < now).length;
  const nextIndex = COHORT.modules.findIndex((m) => m.dates.some((d) => classTime(d) >= now));
  const finished = nextIndex < 0;
  const nextDate = nextIndex >= 0 ? COHORT.modules[nextIndex].dates.find((d) => classTime(d) >= now) : null;

  const programCards = [
    ...(programs || []).map((p) => ({ ...p, kind: 'ours', ours: true, href: `/education/our-programs/${p.id}` })),
    ...(otherPrograms || []).map((p) => ({ ...p, kind: 'other', href: `/education/programs/${p.id}` })),
  ].map(({ id, kind, ours, href, title, desc, image, level, price }) => ({ id, kind, ours: Boolean(ours), href, title, desc, image: image || '', level: level || '', price: price || '' }));

  return (
    <div className="nl pt-16">
      <ScrollMotion />
      {coursesSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(coursesSchema)} />
      )}
      {videoSchemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      {/* ===== Hero: same layout as the home page. Phones: full-width photo, no
          card. Laptops: a card with the photo on the right. ===== */}
      <section className="max-w-7xl mx-auto lg:px-6 lg:pt-6 max-lg:[--nl-hero:#0b0b0b]">
        <div className="nl-hero bg-clip-padding relative overflow-hidden !rounded-none max-lg:!border-0 lg:!rounded-[28px] flex flex-col">
          <div className="relative z-10 order-2 lg:order-none -mt-[72px] lg:mt-0 px-4 sm:px-10 lg:px-14 lg:pt-20 lg:pb-16 lg:max-w-[620px]">
            <h1 className="hero-rise text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.02] !font-normal !tracking-[-0.04em]">
              Study Bitcoin,<br /><span className="text-[var(--nl-y)]">study freedom.</span>
            </h1>
            <p className="hero-rise [animation-delay:.1s] nl-sub !text-base sm:!text-lg leading-relaxed mt-3 sm:mt-6 max-w-[42ch]">
              Free live classes since 2024. Some of our graduates now teach their own towns.
            </p>
            <div className="hero-rise [animation-delay:.2s] mt-5 sm:mt-8 grid grid-cols-2 sm:flex sm:flex-wrap gap-3">
              <a href="#join" className="nl-btn">Join Cohort 9</a>
              <a href="#diploma" className="nl-btn2"><span className="sm:hidden">The diploma</span><span className="hidden sm:inline">See what you learn</span></a>
            </div>
          </div>
          <div className="nl-herophoto nl-settle overflow-hidden relative order-1 lg:order-none h-[380px] sm:h-[520px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]">
            <Image src="/assets/education.webp" alt="A Bitcoin Africa Story teacher in front of a full classroom" fill priority
              sizes="(min-width: 1024px) 820px, 100vw" className="object-cover object-[50%_30%]" />
          </div>
          <dl className="relative z-10 order-3 lg:order-none grid grid-cols-4 gap-x-2 sm:gap-x-6 mx-4 my-6 sm:mx-10 sm:my-8 lg:mx-14">
            {FIGURES.map(([n, label, short], i) => (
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

      {/* ===== Graduates: one large story, the others beside it. Phones swipe. ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="graduates-h">
        <div data-rise className="mb-5 sm:mb-8">
          <h2 id="graduates-h" className={H2}>What our graduates do next</h2>
          <p className="nl-sub sm:!text-[17px] mt-2">The class ends, and the work starts.</p>
        </div>
        <div data-stagger className="nl-scroll !gap-4 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 lg:!grid lg:grid-cols-[1.15fr_1fr] lg:grid-rows-2 lg:!gap-5 lg:!overflow-visible">
          {GRADUATES.map((g, i) => (
            <Link key={g.title} href={g.href}
              className={`nl-photo nl-zoom group flex-none w-[82%] sm:w-[calc((100%-16px)/2)] h-[400px] sm:h-[460px] lg:w-auto ${i === 0 ? 'lg:row-span-2 lg:h-[600px] nl-photo-big' : 'lg:h-[290px] nl-photo-side'}`}>
              <span className="pic"><Image src={g.image} alt="" fill sizes={i === 0 ? '(min-width: 1024px) 660px, (min-width: 640px) 50vw, 82vw' : '(min-width: 1024px) 300px, (min-width: 640px) 50vw, 82vw'} className={`object-cover ${g.imageClass || ''}`} /></span>
              <span className={`relative z-10 flex flex-col gap-2 p-6 sm:p-7 ${i === 0 ? 'lg:p-9 lg:gap-3' : ''}`}>
                <b className={`text-xl sm:text-2xl tracking-[-0.02em] ${i === 0 ? 'lg:text-[36px] lg:leading-tight' : ''}`}>{g.title}</b>
                <span className={`text-[15px] leading-relaxed text-[#d4d4d8] max-lg:min-h-[4.9em] ${i === 0 ? 'lg:text-[18px] lg:max-w-[46ch]' : ''}`}>{g.text}</span>
                <span className="inline-flex items-center gap-2 font-semibold text-[15px] text-[var(--nl-y)]">{g.cta} <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
              </span>
            </Link>
          ))}
        </div>
        <Link data-rise href="/news/unique-graphic-received-his-first-sats-during-bas-1st-bitcoin-diploma-cohort" className="nl-card nl-hover group mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 p-5 sm:px-7 sm:py-6">
          <span className="flex-[1_1_420px] text-[15px] sm:text-[17px] leading-relaxed nl-text2">
            <b className="nl-title text-[var(--nl-ink)]">Unique, Cohort 1,</b> was paid in sats for a design job. The client was a classmate who started Bitcoin Sisonke right after the cohort.
          </span>
          <span className="inline-flex items-center gap-2 font-semibold text-[15px]">Read the story <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
        </Link>
      </section>

      {/* ===== What students do with bitcoin, in their own words ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-28" aria-labelledby="use-h">
        <div data-rise className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4 mb-6 sm:mb-10">
          <h2 id="use-h" className="text-[30px] sm:text-[40px] lg:text-[52px] leading-[1.06] !tracking-[-0.035em]">They use it in real life</h2>
          <p className="flex items-center gap-4 max-w-[430px]">
            <b className="flex-none text-[40px] sm:text-[56px] leading-none !font-medium tracking-[-0.05em]">{USED.yes}<span className="nl-mute text-[.55em] tracking-[-0.02em]"> of {USED.of}</span></b>
            <span className="nl-text2 text-[15px] sm:text-base leading-snug">students told us they had used Bitcoin in real life by the end of their course.</span>
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-x-16 gap-y-3">
          <figure data-rise className="nl-scan m-0 rounded-[24px] sm:rounded-[28px] p-6 sm:p-10 flex flex-col justify-between gap-8 sm:gap-10">
            <svg viewBox="0 0 64 64" aria-hidden="true" className="w-16 h-16 sm:w-[88px] sm:h-[88px]" fill="none" stroke="currentColor" strokeWidth="4">
              <path d="M4 18V8a4 4 0 0 1 4-4h10M46 4h10a4 4 0 0 1 4 4v10M60 46v10a4 4 0 0 1-4 4H46M18 60H8a4 4 0 0 1-4-4V46" strokeLinecap="round" />
              <path d="M17 17h10v10H17zM37 17h10v10H37zM17 37h10v10H17z" strokeLinejoin="round" />
              <path d="M37 37h4M47 37v4M37 47h4M45 47h2" strokeLinecap="round" />
              <path className="beam" d="M9 32h46" strokeLinecap="round" />
            </svg>
            <blockquote className="text-[22px] sm:text-[30px] leading-[1.28] tracking-[-0.025em] font-medium">{BRAIDER}</blockquote>
            <figcaption><b className="block text-[15px] sm:text-[17px]">Hair braider, Cohort 4</b><span className="text-sm sm:text-[15px]">End of course feedback</span></figcaption>
          </figure>
          <ul data-stagger className="list-none m-0 p-0 flex flex-col justify-between">
            {USES.map(({ Icon, text, who }) => (
              <li key={text} className="flex items-start gap-4 sm:gap-5 py-4 sm:py-[18px] border-b border-[var(--nl-line2)] last:border-b-0">
                <span aria-hidden="true" className="flex-none grid place-items-center w-11 h-11 rounded-full bg-[var(--nl-soft)] text-[var(--nl-accent-fg)]"><Icon size={20} /></span>
                <span className="text-[16px] sm:text-[18px] leading-snug pt-0.5">{text}<span className="block nl-mute text-sm mt-1">{who} student</span></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== The diploma as one path: four modules, the quiz, the certificate.
          The line fills in as you scroll. ===== */}
      <section id="diploma" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-28 scroll-mt-4 grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-x-16 xl:gap-x-24 gap-y-9" aria-labelledby="dip-h">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div data-rise>
            <h2 id="dip-h" className="text-[30px] sm:text-[40px] lg:text-[52px] leading-[1.06] !tracking-[-0.035em]">Your path to the Bitcoin Diploma</h2>
            <p className="nl-sub sm:!text-[17px] leading-relaxed mt-3 sm:mt-5 max-w-[46ch]">
              {finished
                ? `Four modules and at least eight hours of live teaching. This is how ${COHORT.name} ran, from ${COHORT.dates}.`
                : `${COHORT.name} is on now. ${COHORT.schedule} Graduation is on ${GRADUATION}.`}
            </p>
            {!finished && (
              <div className="flex items-center gap-3.5 mt-6" aria-label={`${taught} of ${classDates.length} classes taught`}>
                <div aria-hidden="true" className="flex-1 h-2.5 rounded-full bg-[var(--nl-raise)] overflow-hidden"><div className="h-full bg-[var(--nl-y)] rounded-full" style={{ width: `${(taught / classDates.length) * 100}%` }} /></div>
                <b className="text-[15px] whitespace-nowrap">{taught} of {classDates.length} classes taught</b>
              </div>
            )}
            <div className="flex flex-wrap gap-3 mt-6 sm:mt-8">
              <a href="#join" className="nl-btn max-sm:flex-1">Join Cohort 9</a>
              <Link href="/grade" className="nl-btn2 max-sm:flex-1">{COHORT.name} graduation</Link>
            </div>
          </div>
        </div>
        <ol data-path className="nl-path">
          {COHORT.modules.map((m, i) => (
            <li key={m.title} data-stop data-on="1">
              <span aria-hidden="true" className="dot">{i + 1}</span>
              <div data-rise className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
                <div className="flex-[1_1_220px] pt-1.5 sm:pt-2">
                  <h3 className="text-xl sm:text-[26px] leading-tight !tracking-[-0.025em]">{m.title}</h3>
                  <p className="nl-text2 text-[15px] sm:text-base mt-1.5">Taught by {m.educators.join(' and ')}{i === COHORT.modules.length - 1 ? ', with a guest speaker' : ''}</p>
                  {!finished && <p className="nl-mute text-sm mt-1.5">{i === nextIndex ? `Next class: ${dayLabel(nextDate)}` : m.when}</p>}
                </div>
                <div className="flex gap-2.5 flex-none">
                  {m.educators.map((name) => (
                    <Image key={name} src={portrait(name)} alt={name} width={320} height={498} sizes="96px" className="w-[76px] h-[118px] sm:w-[92px] sm:h-[143px] rounded-[10px] object-cover" />
                  ))}
                </div>
              </div>
            </li>
          ))}
          <li data-stop data-on="1">
            <span aria-hidden="true" className="dot"><PenLine size={19} /></span>
            <div data-rise className="pt-1.5 sm:pt-2">
              <h3 className="text-xl sm:text-[26px] leading-tight !tracking-[-0.025em]">The final quiz</h3>
              <p className="nl-text2 text-[15px] sm:text-base leading-relaxed mt-1.5 max-w-[48ch]">30 questions, plus ten short ones about your own story. Coming to class is half of your marks, and 60 out of 100 is a pass.</p>
            </div>
          </li>
          <li data-stop data-on="1">
            <span aria-hidden="true" className="dot"><Check size={21} strokeWidth={2.6} /></span>
            <div data-rise>
              <div className="pt-1.5 sm:pt-2">
                <h3 className="text-xl sm:text-[26px] leading-tight !tracking-[-0.025em]">Your certificate and sats</h3>
                <p className="nl-text2 text-[15px] sm:text-base leading-relaxed mt-1.5">Every graduate gets both. The sats are a small reward for finishing.</p>
              </div>
              <div className="nl-cert mt-5 sm:mt-6"><Image src="/assets/education/certificate.webp" alt="The Bitcoin Diploma graduation certificate" width={1200} height={567} sizes="(min-width: 1024px) 620px, 90vw" /></div>
            </div>
          </li>
        </ol>
      </section>

      {/* ===== Quotes: one at a time on laptops, cards on phones ===== */}
      {quotes.length > 0 && (
        <Carousel id="quotes-h" title="What people say about our classes">
          {quotes.map((t) => (
            <figure key={t.id} className="nl-card flex-none w-[86%] sm:w-[calc((100%-20px)/2)] lg:w-full p-6 sm:p-7 lg:!px-0 lg:!py-12 lg:!bg-transparent lg:!rounded-none lg:!border-x-0 flex flex-col justify-between gap-6 lg:gap-10 m-0">
              <blockquote className={t.text.length < 190 ? 'text-[20px] sm:text-[22px] lg:text-[44px] leading-snug lg:leading-[1.2] tracking-[-0.01em] lg:tracking-[-0.03em] lg:max-w-[25em]' : 'text-[16px] sm:text-[17px] lg:text-[28px] leading-relaxed lg:leading-[1.4] lg:tracking-[-0.02em] lg:max-w-[38em]'}>{t.text.replace(/\s+/g, ' ').trim()}</blockquote>
              <figcaption className="flex items-center gap-3">
                {!t.anonymous && <Avatar src={t.image} name={t.name} size={44} className="nl-av !w-11 !h-11 !bg-none !bg-[var(--nl-soft)] rounded-full" />}
                <span><b className="block text-[15px] lg:text-[17px]">{t.name}</b>{t.role && <span className="nl-mute text-sm lg:text-[15px]">{t.role}</span>}</span>
              </figcaption>
            </figure>
          ))}
        </Carousel>
      )}

      {/* ===== Year by year: a dark band across the page ===== */}
      <section className="nl-band mt-16 sm:mt-28 py-14 sm:py-24" aria-labelledby="years-h">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 data-rise id="years-h" className={H2}>Our teaching, year by year</h2>
          <ol data-stagger className="nl-years mt-8 sm:mt-14">
            {YEARS.map(([year, text]) => (
              <li key={year}>
                <b className="block text-[44px] sm:text-[64px] lg:text-[88px] leading-none !font-medium tracking-[-0.05em]">{year}</b>
                <p className="text-[#c9c9ce] text-[15px] sm:text-[17px] leading-relaxed mt-3 sm:mt-5 max-w-[36ch]">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== Where we teach ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-28" aria-labelledby="where-h">
        <h2 data-rise id="where-h" className={`${H2} mb-5 sm:mb-10`}>Where we teach</h2>
        <WhereWeTeach places={PLACES} />
      </section>

      {/* ===== Next cohort ===== */}
      <section id="join" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24 scroll-mt-4" aria-labelledby="join-h">
        <div data-rise className="bg-[var(--nl-y)] text-[#111] rounded-[24px] sm:rounded-[28px] p-6 sm:p-12 lg:p-14 grid grid-cols-1 gap-x-14 gap-y-6 lg:grid-cols-[1.1fr_1fr] items-center">
          <div>
            <h2 id="join-h" className="text-[30px] sm:text-[48px] leading-[1.05] !tracking-[-0.03em]">Join Cohort 9</h2>
            <p className="text-base sm:text-lg leading-relaxed mt-3 max-w-[44ch]">It starts in 2027. The classes, the student guide and the certificate are all free, and graduates get a small reward in sats.</p>
          </div>
          <div className="min-w-0">
            <p className="font-semibold">Leave your email and we will write when seats open.</p>
            <div className="nl-on-yellow"><NewsletterSignup variant="waitlist" /></div>
          </div>
        </div>
      </section>

      {/* ===== Programs ===== */}
      {programCards.length > 0 && (
        <section id="programs" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24 scroll-mt-20" aria-labelledby="prog-h">
          <div className="mb-5 sm:mb-6">
            <h2 id="prog-h" className={H2}>More programs to learn from</h2>
            <p className="nl-sub mt-1.5">Free and paid Bitcoin programs across Africa and beyond.</p>
          </div>
          <div data-rise><ProgramGrid programs={programCards} /></div>
        </section>
      )}

      <BitcoinVideos videos={videos} />

      {/* ===== Tools and resources ===== */}
      {(resources || []).length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-24" aria-labelledby="res-h">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5 sm:mb-6">
            <div><h2 id="res-h" className={H2}>Tools and resources</h2><p className="nl-sub mt-1.5">What learners use after class.</p></div>
            <Link href="/resources" className="nl-btn2 !min-h-11">All resources</Link>
          </div>
          <div data-stagger className="grid gap-3 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]">
            {resources.slice(0, 6).map((r) => (
              <a key={r.id} href={r.link} target="_blank" rel="noopener noreferrer" className="nl-card nl-hover flex items-center gap-3.5 p-3.5">
                <span className="relative w-12 h-12 rounded-xl overflow-hidden flex-none nl-img">
                  {r.imageSrc && <Image src={r.imageSrc} alt={r.imageAlt || ''} fill sizes="48px" className="object-cover" />}
                </span>
                <span className="min-w-0"><b className="nl-title block text-[15px]">{r.title}</b>{r.subtitle && <span className="block nl-mute text-[13px] line-clamp-1">{r.subtitle}</span>}</span>
              </a>
            ))}
          </div>
        </section>
      )}
      <div className="pb-16 sm:pb-20" />
    </div>
  );
}
