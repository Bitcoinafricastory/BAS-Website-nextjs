import { getEntities } from '@/lib/entities';
import { countByCountry } from '@/lib/entityTypes';
import { SITE_URL, entityListSchema, breadcrumbSchema, jsonLdScript } from '@/lib/schema';
import DirectoryExplorer from './DirectoryExplorer';

export const revalidate = 300;

export const metadata = {
  title: 'The African Bitcoin Directory',
  description:
    'Communities, companies, projects, conferences, developers, and people building Bitcoin across Africa — with real reporting behind every verified badge, not a scraped database.',
  alternates: { canonical: `${SITE_URL}/directory` },
};

// DirectoryExplorer runs in the browser, so everything passed to it is
// embedded in the page. Only the fields the listing and its search use.
function toListing(entity) {
  const { id, slug, name, type, country, description, logo, coverImage, badges } = entity;
  return { id, slug, name, type, country, description, logo, coverImage, badges };
}

export default async function DirectoryPage() {
  const entities = await getEntities();

  const schemas = [
    entityListSchema(entities),
    breadcrumbSchema([
      { name: 'Home', url: SITE_URL },
      { name: 'Directory', url: `${SITE_URL}/directory` },
    ]),
  ].filter(Boolean);

  const countries = countByCountry(entities).length;

  return (
    <div className="nl pt-16">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div>
            <h1 className="nl-h1 !font-normal">The African Bitcoin directory</h1>
            <p className="nl-sub sm:!text-[17px] mt-1.5">
              {entities.length} people, companies and communities building Bitcoin{countries ? ` in ${countries} countries and beyond` : ''}.
            </p>
          </div>
          <a href="#add" className="nl-btn2 !min-h-11 hidden sm:inline-flex">Add your project</a>
        </div>
        <DirectoryExplorer entities={entities.map(toListing)} />
      </div>
    </div>
  );
}
