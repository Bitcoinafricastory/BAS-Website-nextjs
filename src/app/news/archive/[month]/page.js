import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAllNews } from '@/lib/news';
import { SITE_URL } from '@/lib/schema';
import { postsByMonth, monthLabel } from '../months';

export const revalidate = 300;

const VALID = /^\d{4}-(0[1-9]|1[0-2])$/;

export async function generateMetadata({ params }) {
  const { month } = await params;
  if (!VALID.test(month)) return {};
  const label = monthLabel(month);
  return {
    title: `News from ${label}`,
    description: `Bitcoin Africa Story articles published in ${label}.`,
    alternates: { canonical: `${SITE_URL}/news/archive/${month}` },
  };
}

const shortDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default async function ArchiveMonth({ params }) {
  const { month } = await params;
  if (!VALID.test(month)) notFound();
  const months = postsByMonth(await getAllNews());
  const i = months.findIndex((m) => m.key === month);
  if (i === -1) notFound();
  const { posts } = months[i];
  const newer = months[i - 1];
  const older = months[i + 1];

  return (
    <div className="nl pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link href="/news/archive" className="nl-link">← All months</Link>
        <h1 className="nl-h1 mt-2">{monthLabel(month)}</h1>
        <p className="nl-sub mt-2">{posts.length} {posts.length === 1 ? 'story' : 'stories'} published this month.</p>
        <ul className="mt-8 flex flex-col gap-3">
          {posts.map((p) => (
            <li key={p.id}>
              <Link href={`/news/${p.slug || p.id}`} className="nl-card nl-hover flex gap-4 p-3 sm:p-4 items-center">
                <span className="relative w-24 h-[72px] sm:w-32 sm:h-24 rounded-xl overflow-hidden flex-none nl-img">
                  {p.image && <Image src={p.image} alt="" fill sizes="128px" className="object-cover" />}
                </span>
                <span className="min-w-0">
                  <b className="nl-title block text-[15px] sm:text-[17px] leading-snug">{p.title}</b>
                  <span className="nl-meta mt-1">{p.category && <span>{p.category}</span>}<span>{shortDate(p.date)}</span></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <nav className="flex justify-between gap-3 mt-8" aria-label="Other months">
          {older ? <Link href={`/news/archive/${older.key}`} className="nl-btn2">← {monthLabel(older.key)}</Link> : <span />}
          {newer ? <Link href={`/news/archive/${newer.key}`} className="nl-btn2">{monthLabel(newer.key)} →</Link> : <span />}
        </nav>
      </div>
    </div>
  );
}
