import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllNews } from '@/lib/news';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { breadcrumbSchema, jsonLdScript, SITE_URL } from '@/lib/schema';

export const revalidate = 300;

const KNOWN_CATEGORIES = ['Adoption', 'Regulations', 'Education', 'Technology', 'Economy', 'Security', 'Community'];

export async function generateStaticParams() {
  return KNOWN_CATEGORIES.map((category) => ({ category: category.toLowerCase() }));
}

function titleCase(slug) {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const name = titleCase(category);
  return {
    title: `${name} News & Stories`,
    description: `The latest ${name.toLowerCase()} news, analysis, and Bitcoin adoption stories from across Africa — curated by Bitcoin Africa Story.`,
    alternates: { canonical: `${SITE_URL}/news/category/${category}` },
  };
}

export default async function CategoryPage({ params }) {
  const { category } = await params;
  const name = titleCase(category);

  const allNews = await getAllNews();
  const posts = allNews.filter((p) => (p.category || '').toLowerCase() === category.toLowerCase());

  if (posts.length === 0 && !KNOWN_CATEGORIES.map((c) => c.toLowerCase()).includes(category.toLowerCase())) {
    notFound();
  }

  const breadcrumbs = [
    { name: 'Home', url: SITE_URL },
    { name: 'News', url: `${SITE_URL}/news` },
    { name, url: `${SITE_URL}/news/category/${category}` },
  ];

  const shortDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

  return (
    <div className="nl pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(breadcrumbs))} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-16 sm:pb-20">
        <nav aria-label="Breadcrumb"><Link href="/news" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> News</Link></nav>
        <h1 className="nl-h1 mt-1">{name}</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">
          {posts.length} {posts.length === 1 ? 'story' : 'stories'}: the latest {name.toLowerCase()} news and Bitcoin adoption stories from across Africa.
        </p>

        {posts.length === 0 ? (
          <p className="nl-card p-8 nl-mute mt-8">No stories in this category yet. Check back soon.</p>
        ) : (
          <div className="grid gap-3 sm:gap-5 lg:gap-7 mt-6 sm:mt-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link key={p.id} href={`/news/${p.slug || p.id}`} className="nl-card nl-hover overflow-hidden flex sm:flex-col items-center sm:items-stretch">
                <span className="relative block flex-none nl-img w-24 h-20 m-3 mr-0 rounded-[10px] overflow-hidden sm:m-0 sm:rounded-none sm:w-auto sm:h-auto sm:aspect-[16/9]">
                  {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 96px" className="object-cover" />}
                </span>
                <span className="flex flex-col gap-1.5 sm:gap-2.5 p-3 sm:px-[22px] sm:pt-5 sm:pb-[22px] flex-1 min-w-0">
                  <b className="nl-title text-[15px] sm:text-[19px] leading-snug">{p.title}</b>
                  {p.excerpt && <span className="hidden sm:[display:-webkit-box] nl-text2 text-sm line-clamp-2">{p.excerpt}</span>}
                  <span className="nl-meta sm:mt-auto"><span>{shortDate(p.date)}</span>{p.readTime && <span>{p.readTime}</span>}</span>
                </span>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 pt-8 border-t border-[var(--nl-line)]">
          <h2 className="text-base mb-3">Other topics</h2>
          <div className="flex flex-wrap gap-2.5">
            {KNOWN_CATEGORIES.filter((c) => c.toLowerCase() !== category.toLowerCase()).map((c) => (
              <Link key={c} href={`/news/category/${c.toLowerCase()}`} className="nl-btn2 !min-h-10 !px-4 !text-sm">{c}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
