import Link from 'next/link';
import Image from 'next/image';
import { getAllNews, getTestimonials } from '@/lib/news';
import { getEntities, selectFeaturedEntities } from '@/lib/entities';
import Hero from '@/components/Hero';
import Mission from '@/components/Mission';
import MagazinePostsGrid from '@/components/MagazinePostsGrid';
import TestimonialCarousel from '@/components/TestimonialCarousel';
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

export default async function HomePage() {
  const [posts, entities, testimonials] = await Promise.all([
    getAllNews(),
    getEntities(),
    getTestimonials(),
  ]);
  const featuredEntities = selectFeaturedEntities(entities, 6);

  // getAllNews() already returns newest-first (orderBy date desc). Do NOT
  // reverse here: each category below takes .slice(0, 6), so reversing would
  // surface the OLDEST articles per category and newly published pieces
  // would never appear on the homepage at all.
  const groupedPosts = posts.reduce((acc, post) => {
    const cat = post.category || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(post);
    return acc;
  }, {});
  const categoriesToShow = Object.keys(groupedPosts);

  return (
    <div className="nl pt-16">

      {/* Real article count so the stat can't go stale. */}
      <Hero storyCount={posts.length} />

      <Mission />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="nl-h2">From our news and stories</h2>
            <p className="nl-sub mt-2">Latest insights on the Bitcoin movement and adoption in Africa</p>
          </div>
          <Link href="/news" className="nl-btn2 hidden md:inline-flex">View all posts</Link>
        </div>

        {categoriesToShow.map((cat) => {
          const catPosts = (groupedPosts[cat] || []).slice(0, 5); // 1 lead + up to 4 side stories
          if (catPosts.length === 0) return null;
          return (
            <div key={cat} className="mb-12 sm:mb-14">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="text-xl sm:text-2xl">{cat}</h3>
                {cat !== 'Uncategorized' && (
                  <Link href={`/news/category/${cat.toLowerCase()}`} className="nl-link !min-h-0 text-sm">More in {cat}</Link>
                )}
              </div>
              <MagazinePostsGrid posts={catPosts} />
            </div>
          );
        })}

        <Link href="/news" className="nl-btn2 w-full md:hidden">View all posts</Link>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="mb-8">
          <h2 className="nl-h2">Success stories</h2>
          <p className="nl-sub mt-2">Hear from learners who transformed their financial futures with Bitcoin</p>
        </div>
        <TestimonialCarousel testimonials={testimonials} />
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="nl-h2">Featured in the directory</h2>
            <p className="nl-sub mt-2 max-w-xl">
              Communities, companies, projects, and people building Bitcoin across Africa, verified
              by our reporters, not scraped from a database.
            </p>
          </div>
          <Link href="/directory" className="nl-btn2 hidden md:inline-flex">View full directory</Link>
        </div>

        {featuredEntities.length === 0 ? (
          <p className="nl-card p-10 text-center nl-mute">No entities available yet.</p>
        ) : (
          <>
            {/* Phones: a swipeable row so every featured entry is reachable. */}
            <div className="flex sm:hidden gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-4 px-4 -mx-4 pb-2 mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {featuredEntities.map((entity) => (
                <Link key={entity.id} href={`/directory/${entity.slug}`} title={entity.name} className="snap-start shrink-0 w-28 flex flex-col items-center gap-2">
                  <span className="nl-card nl-hover relative w-full aspect-square overflow-hidden">
                    {entity.logo && <Image src={entity.logo} alt={entity.name} fill sizes="112px" className="object-contain p-4" />}
                  </span>
                  <span className="text-sm text-center truncate w-full">{entity.name}</span>
                </Link>
              ))}
            </div>

            <div className="hidden sm:grid sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {featuredEntities.map((entity) => (
                <Link key={entity.id} href={`/directory/${entity.slug}`} title={entity.name} className="flex flex-col items-center gap-3">
                  <span className="nl-card nl-hover relative w-full aspect-square overflow-hidden">
                    {entity.logo && <Image src={entity.logo} alt={entity.name} fill sizes="(min-width: 1024px) 200px, 25vw" className="object-contain p-5" />}
                  </span>
                  <span className="text-sm font-medium text-center truncate w-full">{entity.name}</span>
                </Link>
              ))}
            </div>
          </>
        )}

        <Link href="/directory" className="nl-btn2 w-full md:hidden">View full directory</Link>
      </section>
    </div>
  );
}
