import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GraduationCap, Wrench, Wallet, ArrowUpRight, ArrowLeft } from 'lucide-react';
import { getResourceCategory, listableCategorySlugs } from '@/lib/resources-data';
import { breadcrumbSchema, jsonLdScript } from '@/lib/schema';

const ICONS = { GraduationCap, Wrench, Wallet };
const SITE_URL = 'https://www.bitcoinafricastory.com';

export function generateStaticParams() {
  return listableCategorySlugs().map((category) => ({ category }));
}

export async function generateMetadata({ params }) {
  const { category: slug } = await params;
  const category = getResourceCategory(slug);
  if (!category) return {};
  return {
    title: `${category.title} — Bitcoin Resources`,
    description: category.blurb,
    alternates: { canonical: `${SITE_URL}/resources/${category.slug}` },
    openGraph: {
      title: `${category.title} — Bitcoin Resources`,
      description: category.blurb,
      url: `${SITE_URL}/resources/${category.slug}`,
      type: 'website',
      // Required: a page-level openGraph object replaces the layout's entirely,
      // so the site-wide image has to be repeated here or the page ships without one.
      images: [
        {
          url: `${SITE_URL}/assets/og-image.jpg`,
          width: 1200,
          height: 630,
          alt: 'Bitcoin Africa Story — Documenting Bitcoin adoption across Africa',
        },
      ],
    },
  };
}

export default async function ResourceCategoryPage({ params }) {
  const { category: slug } = await params;
  const category = getResourceCategory(slug);
  if (!category) notFound();

  const Icon = ICONS[category.icon] || GraduationCap;

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Resources', url: '/resources' },
    { name: category.title },
  ];

  // ItemList schema — helps this category page surface for searches like
  // "bitcoin learning resources" and gives AI answer engines a clean list.
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${category.title} — Bitcoin Resources`,
    description: category.blurb,
    itemListElement: category.items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      description: item.description,
      url: item.url,
    })),
  };

  const schemas = [breadcrumbSchema(breadcrumbs), itemListSchema].filter(Boolean);

  return (
    <div className="nl pt-16">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-16 sm:pb-20">
        <Link href="/resources" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> All resources</Link>
        <div className="flex items-center gap-4 mt-3">
          <span className="nl-ico" aria-hidden="true"><Icon size={20} /></span>
          <h1 className="nl-h1">{category.title}</h1>
        </div>
        <p className="nl-sub sm:!text-[17px] mt-3 max-w-2xl">{category.blurb}</p>

        <div className="flex flex-col gap-3 mt-7">
          {category.items.map((item) => (
            <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="nl-card nl-hover flex items-start justify-between gap-5 p-4 sm:p-5">
              <span>
                <b className="nl-title block text-base">{item.name}</b>
                <span className="block nl-text2 text-sm leading-relaxed mt-1 max-w-xl">{item.description}</span>
              </span>
              <ArrowUpRight size={18} className="nl-mute flex-none mt-0.5" />
            </a>
          ))}
        </div>

        {category.disclaimer && (
          <p className="nl-soft p-5 mt-6 text-sm leading-relaxed">
            <b>Not an endorsement:</b> {category.disclaimer.replace(/^Not an endorsement:\s*/, '')}
          </p>
        )}
      </section>
    </div>
  );
}
