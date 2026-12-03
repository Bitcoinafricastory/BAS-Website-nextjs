import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { getAllOtherPrograms, getOtherProgramById } from '@/lib/education';
import { courseSchema, breadcrumbSchema, jsonLdScript, SITE_URL } from '@/lib/schema';
import { normalizeNonBreakingSpaces, sanitizeArticleHtml } from '@/lib/article-content';

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const programs = await getAllOtherPrograms();
    return programs.map((p) => ({ id: p.id }));
  } catch (err) {
    console.warn('generateStaticParams (program): could not fetch', err);
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const program = await getOtherProgramById(id);
  if (!program) return {};

  return {
    title: program.title,
    description: program.desc || `${program.title} — a Bitcoin education program.`,
    alternates: { canonical: `${SITE_URL}/education/programs/${id}` },
  };
}

export default async function ProgramDetailsPage({ params }) {
  const { id } = await params;
  const program = await getOtherProgramById(id);
  if (!program) notFound();

  const crumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Education', url: `${SITE_URL}/education` },
    { name: program.title, url: `${SITE_URL}/education/programs/${id}` },
  ];

  return (
    <div className="nl pt-16 pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(courseSchema({ ...program, description: program.desc }))}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(crumbs))}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8">
        <Link href="/education" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> Education</Link>
        {program.image && (
          <div className="relative w-full aspect-[16/9] rounded-[20px] overflow-hidden mt-2 mb-5 nl-img">
            <Image src={program.image} alt={program.title} fill priority sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
          </div>
        )}
        <div className="nl-card p-5 sm:p-8 md:p-10">
          <div className="flex flex-wrap gap-2 mb-4">
            {program.level && (
              <span className="px-3 py-1 bg-[var(--nl-soft)] text-[var(--nl-ink)] text-xs font-semibold uppercase tracking-wider rounded-full">
                {program.level}
              </span>
            )}
            {program.price && (
              <span className="px-3 py-1 bg-[var(--nl-raise)] border border-[var(--nl-line)] nl-text2 text-xs font-semibold uppercase tracking-wider rounded-full">
                {program.price}
              </span>
            )}
          </div>

          <h1 className="text-[28px] sm:text-[40px] leading-[1.1] tracking-[-0.03em] mb-5">{program.title}</h1>

          {program.content ? (
            <div className="article-body mx-auto mb-8" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(normalizeNonBreakingSpaces(program.content)) }} />
          ) : program.desc ? (
            <div className="article-body !max-w-none mb-8">
              <p className="whitespace-pre-wrap leading-relaxed">{program.desc}</p>
            </div>
          ) : null}

          {program.link && (
            <a
              href={program.link}
              target="_blank"
              rel="noopener noreferrer"
              className="nl-btn w-full sm:w-auto"
            >
              Visit program
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
