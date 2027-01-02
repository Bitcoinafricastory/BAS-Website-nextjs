import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, Mic, Search, Users } from 'lucide-react';
import { aboutPageSchema, jsonLdScript } from '@/lib/schema';
import { getActiveAuthors } from '@/lib/authors';
import { getEntities } from '@/lib/entities';
import UiAvatar from '@/components/ui/Avatar';

export const revalidate = 3600;

export const metadata = {
  title: 'About Us',
  description:
    'Learn about our mission to empower Africa through Bitcoin education, community building, and grassroots initiatives.',
  alternates: { canonical: 'https://www.bitcoinafricastory.com/about' },
};

const MILESTONES = [
  ['2024', 'Started teaching Bitcoin in Nigeria, reached our first 100 students, and took classes to Ghana, Kenya and South Africa.'],
  ['2025', 'Grew to 300+ community members, ran four online Bitcoin Diploma cohorts, hosted 10+ events, and launched Bitcoin Ikorodu.'],
  ['2026', 'Published 100 stories, mapped 100+ builders in the directory, launched the podcast, and ran Cohort 8.'],
  ['2026', 'Opened our stories and podcast to everyone under CC BY-SA 4.0.'],
];

export default async function AboutPage() {
  const [authors, entities] = await Promise.all([getActiveAuthors(), getEntities()]);
  const team = authors.slice(0, 6);
  const work = [
    { title: 'Reporting', text: 'The builders, communities and merchants making Bitcoin work in Africa.', Icon: Mic, href: '/news' },
    { title: 'Education', text: 'Eight free Bitcoin Diploma cohorts with My First Bitcoin.', Icon: BookOpen, href: '/education' },
    { title: 'Community', text: 'Bitcoin Ikorodu, where 6+ merchants accept Bitcoin, plus meetups and school sessions.', Icon: Users, href: '/events' },
    { title: 'Research', text: `A directory of ${entities.length} builders, checked by our reporters.`, Icon: Search, href: '/directory' },
  ];

  return (
    <div className="nl pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(aboutPageSchema())} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        <div className="nl-hero !rounded-[24px] sm:!rounded-[28px] p-5 sm:p-10 lg:p-14 flex flex-wrap items-center gap-8 lg:gap-14">
          <div className="flex-[1_1_480px] min-w-0">
            <h1 className="text-[30px] sm:text-[42px] lg:text-[52px] leading-[1.06] tracking-[-0.03em]">
              Independent reporting and free Bitcoin education, <span className="text-[var(--nl-y)]">from Lagos since 2024.</span>
            </h1>
            <p className="nl-sub !text-base sm:!text-lg mt-4 max-w-[48ch]">We are not affiliated with any exchange or company. Our work is funded by readers and community donations.</p>
            <div className="mt-7 grid grid-cols-1 sm:flex sm:flex-wrap gap-3">
              <Link href="/donate" className="nl-btn">Support the work</Link>
              <Link href="/contact" className="nl-btn2">Contact us</Link>
            </div>
          </div>
          <Image src="/assets/dontebg.webp" alt="The Bitcoin Africa Story community holding the banner at a meetup" width={1200} height={900} priority sizes="(min-width: 1024px) 520px, 100vw"
            className="flex-[1_1_420px] min-w-0 w-full h-[220px] sm:h-[380px] object-cover rounded-[18px] sm:rounded-[22px]" />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px] flex flex-wrap gap-x-16 gap-y-6">
        <div className="flex-[1_1_380px] min-w-0">
          <p className="text-[22px] sm:text-[26px] leading-[1.35] font-semibold tracking-[-0.01em]">&ldquo;Why are so many Africans still excluded from financial opportunities when Bitcoin exists?&rdquo;</p>
          <p className="nl-meta mt-2.5">The question that started it, 2024</p>
        </div>
        <div className="flex-[1_1_480px] min-w-0 nl-text2 text-[17px] leading-[1.7] space-y-4">
          <p>That question started small meetups in Nigeria. They grew into a network of learners, merchants, educators and creators across the continent.</p>
          <p>Today we report on the people building Bitcoin in Africa, teach the Bitcoin Diploma for free, and help communities like Bitcoin Ikorodu use Bitcoin day to day.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px]" aria-labelledby="do-h">
        <h2 id="do-h" className="nl-h2 mb-5">What we do</h2>
        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))]">
          {work.map(({ title, text, Icon, href }) => (
            <Link key={title} href={href} className="nl-card nl-hover p-5 sm:p-6 flex flex-col gap-2.5">
              <span className="nl-ico" aria-hidden="true"><Icon size={20} /></span>
              <b className="nl-title text-lg">{title}</b>
              <p className="nl-text2 text-[15px]">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px] flex flex-wrap gap-x-16 gap-y-6" aria-labelledby="ms-h">
        <div className="flex-[1_1_300px]"><h2 id="ms-h" className="nl-h2">Milestones</h2><p className="nl-sub mt-1.5">From one question to a continental network.</p></div>
        <ol className="flex-[999_1_640px] min-w-0">
          {MILESTONES.map(([year, text], i) => (
            <li key={i} className="grid grid-cols-[72px_minmax(0,1fr)] sm:grid-cols-[110px_minmax(0,1fr)] gap-5 py-[18px] border-t border-[var(--nl-line)]">
              <b className="text-base">{year}</b><span className="nl-text2 text-[15px]">{text}</span>
            </li>
          ))}
        </ol>
      </section>

      {team.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px]" aria-labelledby="team-h">
          <div className="flex items-end justify-between gap-4 mb-5">
            <h2 id="team-h" className="nl-h2">The team</h2>
            <Link href="/authors" className="nl-btn2 !min-h-[42px]">All writers</Link>
          </div>
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))]">
            {team.map((a) => (
              <Link key={a.id || a.slug} href={`/authors/${a.slug}`} className="nl-card nl-hover flex gap-4 items-center p-5">
                <span className="block w-16 h-16 flex-none"><UiAvatar src={a.avatar} name={a.name} size={64} className="nl-av !bg-none !bg-[var(--nl-soft)] rounded-full !w-full !h-full" /></span>
                <span className="min-w-0"><b className="nl-title block text-lg">{a.name}</b>{a.role && <span className="nl-text2 text-sm">{a.role}</span>}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 sm:pt-[72px] pb-16 sm:pb-20">
        <div className="bg-[var(--nl-y)] text-[#111] rounded-[24px] p-6 sm:p-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <div className="max-w-[620px]">
            <h2 className="text-2xl sm:text-[28px] leading-tight">Every sat is published</h2>
            <p className="text-base mt-2">See where donations went, line by line.</p>
          </div>
          <Link href="/donate#ledger" className="nl-btn !bg-[#111] !text-white w-full sm:w-auto">See the ledger</Link>
        </div>
      </section>
    </div>
  );
}
