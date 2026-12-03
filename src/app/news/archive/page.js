import Link from 'next/link';
import { getAllNews } from '@/lib/news';
import { SITE_URL } from '@/lib/schema';
import { postsByMonth, monthLabel } from './months';

export const revalidate = 300;

export const metadata = {
  title: 'News archive',
  description: 'Every Bitcoin Africa Story article, month by month.',
  alternates: { canonical: `${SITE_URL}/news/archive` },
};

export default async function ArchiveIndex() {
  const months = postsByMonth(await getAllNews());
  return (
    <div className="nl pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link href="/news" className="nl-link">← News</Link>
        <h1 className="nl-h1 mt-2">News archive</h1>
        <p className="nl-sub mt-2">Every story, month by month.</p>
        <ul className="nl-card nl-divide mt-8 px-5 sm:px-6">
          {months.map((m) => (
            <li key={m.key}>
              <Link href={`/news/archive/${m.key}`} className="flex items-center justify-between gap-4 py-4 font-semibold hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">
                <span>{monthLabel(m.key)}</span>
                <span className="nl-mute font-medium text-sm">{m.posts.length} {m.posts.length === 1 ? 'story' : 'stories'}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
