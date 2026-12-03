import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Avatar from '@/components/ui/Avatar';
import { getAuthorBySlug, getActiveAuthors } from '@/lib/authors';
import { getArticlesByAuthor } from '@/lib/news';
import { authorProfileSchema, breadcrumbSchema, resolveImageUrl, jsonLdScript, SITE_URL } from '@/lib/schema';
import { ArrowLeft } from 'lucide-react';

export const revalidate = 300;

// Inline brand marks (lucide-react doesn't ship LinkedIn/X).
const XIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const LinkedinIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);
const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 010 20M12 2a15.3 15.3 0 000 20" />
  </svg>
);

export async function generateStaticParams() {
  const authors = await getActiveAuthors();
  return authors.map((a) => ({ slug: a.slug })).filter((p) => p.slug);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return { title: 'Writer not found' };

  const description = author.bio
    || `Articles by ${author.name}${author.role ? `, ${author.role}` : ''} at Bitcoin Africa Story.`;

  return {
    title: author.name,
    description,
    alternates: { canonical: `${SITE_URL}/authors/${author.slug}` },
    openGraph: {
      type: 'profile',
      title: `${author.name} — Bitcoin Africa Story`,
      description,
      images: author.avatar ? [{ url: resolveImageUrl(author.avatar) }] : undefined,
    },
  };
}

export default async function AuthorProfilePage({ params }) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) notFound();

  const articles = await getArticlesByAuthor(author);
  articles.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const crumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Writers', url: `${SITE_URL}/authors` },
    { name: author.name, url: `${SITE_URL}/authors/${author.slug}` },
  ];

  const socials = [
    author.twitter && { href: author.twitter, label: 'X', icon: <XIcon /> },
    author.linkedin && { href: author.linkedin, label: 'LinkedIn', icon: <LinkedinIcon /> },
    author.website && { href: author.website, label: 'Website', icon: <GlobeIcon /> },
  ].filter(Boolean);

  const first = (author.name || '').split(' ')[0];

  return (
    <div className="nl pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(authorProfileSchema(author, articles))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(crumbs))} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-16 sm:pb-20">
        <Link href="/authors" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> Writers</Link>

        <section className="nl-card p-5 sm:p-8 mt-2 sm:mt-3 flex flex-wrap items-center gap-x-8 gap-y-5">
          <span className="block w-24 h-24 sm:w-28 sm:h-28 flex-none">
            <Avatar src={author.avatar} name={author.name} size={112} priority className="nl-av !bg-none !bg-[var(--nl-soft)] rounded-full !w-full !h-full" />
          </span>
          <div className="flex-[1_1_420px] min-w-0">
            <h1 className="text-[28px] sm:text-[40px] leading-[1.1] tracking-[-0.03em]">{author.name}</h1>
            {(author.role || author.location) && <p className="nl-text2 mt-1">{[author.role, author.location].filter(Boolean).join(' · ')}</p>}
            {author.bio && <p className="nl-text2 leading-relaxed mt-3 max-w-[64ch]">{author.bio}</p>}
          </div>
          {socials.length > 0 && (
            <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
              {socials.map((x) => (
                <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" className="nl-btn2 flex-1 sm:flex-none">
                  {x.icon} {x.label === 'Website' ? 'Website' : `Follow on ${x.label}`}
                </a>
              ))}
            </div>
          )}
        </section>

        <div className="flex items-end justify-between gap-4 mt-10 sm:mt-12 mb-5">
          <h2 className="nl-h2">Stories by {first}</h2>
          <span className="nl-mute text-sm">{articles.length} {articles.length === 1 ? 'story' : 'stories'}</span>
        </div>

        {articles.length === 0 ? (
          <p className="nl-card p-8 nl-mute">No published stories yet.</p>
        ) : (
          <div className="grid gap-3 sm:gap-5 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))]">
            {articles.map((post) => {
              const img = resolveImageUrl(post.image);
              return (
                <Link key={post.id} href={`/news/${post.slug || post.id}`} className="nl-card nl-hover overflow-hidden flex sm:flex-col items-center sm:items-stretch">
                  <span className="relative block flex-none nl-img w-24 h-20 m-3 mr-0 rounded-[10px] overflow-hidden sm:m-0 sm:rounded-none sm:w-auto sm:h-[180px]">
                    {img && <Image src={img} alt={post.imageAlt || post.title} fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 96px" className="object-cover" />}
                  </span>
                  <span className="flex flex-col gap-1.5 sm:gap-2 p-3 sm:p-[18px] flex-1 min-w-0">
                    <span className="nl-meta">{post.category && <span>{post.category}</span>}{post.date && <span>{new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}</span>
                    <b className="nl-title text-[15px] sm:text-[17px] leading-snug">{post.title}</b>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
