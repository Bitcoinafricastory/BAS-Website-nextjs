import { getEducationData } from '@/lib/education';
import Link from 'next/link';
import Image from 'next/image';
import BitcoinVideos from './BitcoinVideos';
import ProgramGrid from './ProgramGrid';
import NewsletterSignup from '@/components/NewsletterSignup';
import { GRADUATION } from '@/lib/grading';
import { courseListSchema, jsonLdScript, educationVideoSchema } from '@/lib/schema';

export const revalidate = 300;

// The cohort on now. Update for each new cohort: dates are class days
// (classes are at 17:00 WAT, 16:00 UTC).
const COHORT = {
  name: 'Bitcoin Diploma, Cohort 8',
  schedule: 'Mondays, Wednesdays and Fridays at 17:00 WAT on Google Meet.',
  modules: [
    { title: 'Understanding Money', when: '16 and 18 November', dates: ['2026-11-16', '2026-11-18'], educators: 'Blaise Peter, Ash C' },
    { title: 'How Bitcoin Works', when: '20 and 23 November', dates: ['2026-11-20', '2026-11-23'], educators: 'Matheus Benevenuto, Alex Hadonou' },
    { title: 'Using Bitcoin Safely', when: '25 and 27 November', dates: ['2026-11-25', '2026-11-27'], educators: 'Patrick Maynard, David Blunden' },
    { title: 'Bitcoin in Your Community', when: '30 November and 2 December', dates: ['2026-11-30', '2026-12-02'], educators: 'Destiny Smart, guest speaker' },
  ],
};
const classTime = (d) => new Date(`${d}T16:00:00Z`).getTime();
const nowMs = () => Date.now();
const dayLabel = (d) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '');

export const metadata = {
  title: 'Bitcoin Education Africa | Learn Bitcoin for Free',
  description:
    'Start your Bitcoin journey with our free educational programs, workshops, and resources tailored for the African context.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/education' },
};

export default async function EducationPage() {
  const { programs, otherPrograms, videos, resources } = await getEducationData();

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
  const nextDate = nextIndex >= 0 ? COHORT.modules[nextIndex].dates.find((d) => classTime(d) >= now) : null;

  const programCards = [
    ...(programs || []).map((p) => ({ ...p, kind: 'ours', ours: true, href: `/education/our-programs/${p.id}` })),
    ...(otherPrograms || []).map((p) => ({ ...p, kind: 'other', href: `/education/programs/${p.id}` })),
  ].map(({ id, kind, ours, href, title, desc, image, level, price }) => ({ id, kind, ours: Boolean(ours), href, title, desc, image: image || '', level: level || '', price: price || '' }));
  const poster = (programs || []).find((p) => p.image)?.image;

  return (
    <div className="nl pt-16">
      {coursesSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(coursesSchema)} />
      )}
      {videoSchemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      {/* ===== Hero ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        <div className="nl-hero !rounded-[24px] sm:!rounded-[28px] p-5 sm:p-10 lg:p-14 flex flex-wrap items-center gap-8 lg:gap-14">
          <div className="flex-[1_1_480px] min-w-0">
            <h1 className="text-[34px] sm:text-[48px] lg:text-[60px] leading-[1.04] !font-normal tracking-[-0.035em]">
              Study Bitcoin,<br /><span className="text-[var(--nl-y)]">study freedom.</span>
            </h1>
            <p className="nl-sub !text-base sm:!text-lg mt-4 max-w-[44ch]">Live classes, a free diploma, and the best programs and tools to keep learning.</p>
            <div className="mt-7 grid grid-cols-1 sm:flex sm:flex-wrap gap-3">
              <a href="#cohort" className="nl-btn">Join the next diploma</a>
              <a href="#programs" className="nl-btn2">See all programs</a>
            </div>
          </div>
          <Image src="/assets/education.webp" alt="Bitcoin Africa Story learners in class" width={900} height={600} priority sizes="(min-width: 1024px) 520px, 100vw"
            className="flex-[1_1_420px] min-w-0 w-full h-[220px] sm:h-[360px] object-cover rounded-[18px] sm:rounded-[22px]" />
        </div>
      </section>

      {/* ===== Figures ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:pt-5">
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[['8 cohorts', 'Since 2024'], ['4 modules', 'At least 8 teaching hours'], ['100+', 'People taught'], ['Free', 'Phone and data is all you need']].map(([n, l]) => (
            <li key={n} className="nl-card p-4 sm:px-[22px] sm:py-5"><b className="block text-[22px] leading-tight">{n}</b><span className="nl-mute text-sm">{l}</span></li>
          ))}
        </ul>
      </section>

      {/* ===== Current cohort ===== */}
      <section id="cohort" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px] scroll-mt-20">
        <div className="bg-[var(--nl-y)] text-[#111] rounded-[24px] sm:rounded-[28px] p-5 sm:p-12">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
            <div>
              <h2 className="text-[26px] sm:text-[38px] leading-[1.08] tracking-[-0.03em]">{COHORT.name}</h2>
              <p className="text-base sm:text-[17px] mt-2.5 max-w-[58ch]">{COHORT.schedule} Graduation is on {GRADUATION}.</p>
            </div>
            <Link href="/grade" className="nl-btn !bg-[#111] !text-white w-full sm:w-auto">Graduation steps</Link>
          </div>
          <div className="flex items-center gap-3.5 mt-6" aria-label={`${taught} of ${classDates.length} classes taught`}>
            <div aria-hidden="true" className="flex-1 h-2.5 rounded-full bg-black/10 overflow-hidden"><div className="h-full bg-[#111] rounded-full" style={{ width: `${(taught / classDates.length) * 100}%` }} /></div>
            <b className="text-[15px] whitespace-nowrap">{taught} of {classDates.length} classes taught</b>
          </div>
          <ol className="grid gap-3 mt-5 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(250px,100%),1fr))]">
            {COHORT.modules.map((m, i) => {
              const done = m.dates.every((d) => classTime(d) < now);
              const isNext = i === nextIndex;
              return (
                <li key={m.title} className={`bg-white rounded-2xl p-4 sm:p-[18px] flex flex-col gap-1 ${isNext ? 'outline outline-[3px] -outline-offset-[3px] outline-[#111]' : ''}`}>
                  <span className={`self-start inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold ${isNext ? 'bg-[#111] text-[#fad604]' : done ? 'bg-[#ecfdf3] text-[#166534]' : 'bg-[#f3f4f6] text-[#374151]'}`}>
                    {isNext ? `Next class: ${dayLabel(nextDate)}` : done ? 'Done' : 'Coming up'}
                  </span>
                  <small className="text-[13px] text-[#6b7280] mt-1">{m.when}</small>
                  <b className="text-base">{m.title}</b>
                  <span className="text-sm text-[#4b5563]">{m.educators}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ===== Next cohort ===== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px] flex flex-wrap items-center gap-x-14 gap-y-8">
        <div className="flex-[1_1_440px] min-w-0">
          <h2 className="nl-h2">Join Cohort 9</h2>
          <p className="nl-sub mt-1.5 max-w-[44ch]">Cohort 9 starts next year. Leave your email and we will write when seats open.</p>
          <NewsletterSignup variant="waitlist" />
        </div>
        {poster && (
          <div className="relative flex-[1_1_520px] min-w-0 h-[220px] sm:h-[320px] rounded-[20px] overflow-hidden bg-[#0b0b0b]">
            <Image src={poster} alt="" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-contain" />
          </div>
        )}
      </section>

      {/* ===== Programs ===== */}
      {programCards.length > 0 && (
        <section id="programs" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 scroll-mt-20" aria-labelledby="prog-h">
          <div className="mb-5 sm:mb-6">
            <h2 id="prog-h" className="nl-h2">More programs to learn from</h2>
            <p className="nl-sub mt-1.5">Free and paid Bitcoin programs across Africa and beyond.</p>
          </div>
          <ProgramGrid programs={programCards} />
        </section>
      )}

      <BitcoinVideos videos={videos} />

      {/* ===== Tools and resources ===== */}
      {(resources || []).length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20" aria-labelledby="res-h">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5 sm:mb-6">
            <div><h2 id="res-h" className="nl-h2">Tools and resources</h2><p className="nl-sub mt-1.5">What learners use after class.</p></div>
            <Link href="/resources" className="nl-btn2 !min-h-11">All resources</Link>
          </div>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]">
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
