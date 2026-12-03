import Link from 'next/link';
import Image from 'next/image';
import { Mic, Play } from 'lucide-react';
import { getPodcastEpisodes } from '@/lib/news';
import { podcastListSchema, podcastSeriesSchema, breadcrumbSchema, jsonLdScript, resolveImageUrl, SITE_URL, podcastVideoSchema } from '@/lib/schema';

export const revalidate = 300;

export const metadata = {
  title: 'The Podcast',
  description:
    'Real conversations with the merchants, builders, and communities putting Bitcoin to work across Africa — the Bitcoin Africa Story podcast.',
  alternates: { canonical: `${SITE_URL}/podcast` },
  openGraph: {
    title: 'The Bitcoin Africa Story Podcast',
    description: 'Conversations with the people building Bitcoin across Africa.',
    url: `${SITE_URL}/podcast`,
    siteName: 'Bitcoin Africa Story',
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

export default async function PodcastPage() {
  const rawEpisodes = await getPodcastEpisodes();
  const episodes = rawEpisodes.map((ep) => ({ ...ep, image: ep.image ? resolveImageUrl(ep.image) : null }));
  const [featured, ...rest] = episodes;

  const breadcrumbs = [
    { name: 'Home', url: SITE_URL },
    { name: 'Podcast', url: `${SITE_URL}/podcast` },
  ];
  const listSchema = podcastListSchema(episodes);
  const videoSchemas = episodes.map((ep) => podcastVideoSchema(ep));
  const schemas = [breadcrumbSchema(breadcrumbs), podcastSeriesSchema(), listSchema, ...videoSchemas].filter(Boolean);

  const YT = 'https://youtube.com/@bitcoinafricastory';
  const epLabel = (ep) => (ep.episodeNumber ? `Episode ${ep.episodeNumber}` : 'Episode');

  return (
    <div className="nl pt-16">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">The Bitcoin Africa Story Podcast</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5 max-w-[60ch]">Long conversations with the people building Bitcoin on the ground across Africa.</p>

        {episodes.length === 0 ? (
          <div className="nl-card p-10 text-center mt-8">
            <span className="nl-ico mx-auto"><Mic size={22} /></span>
            <h2 className="text-xl mt-4">New episodes coming soon</h2>
            <a href={YT} target="_blank" rel="noopener noreferrer" className="nl-btn mt-5">Watch on YouTube</a>
          </div>
        ) : (
          <>
            <section className="nl-hero !rounded-[24px] overflow-hidden flex flex-wrap mt-6 sm:mt-8 !p-0" aria-labelledby="latest-ep">
              <a href={featured.url || YT} target="_blank" rel="noopener noreferrer" aria-label={`Play ${epLabel(featured)} on YouTube`}
                className="relative block flex-[1_1_560px] min-w-0 min-h-[220px] sm:min-h-[360px] bg-black">
                {featured.image && <Image src={featured.image} alt={featured.title} fill priority sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />}
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[76px] h-[76px] rounded-full bg-[var(--nl-y)] text-[#111] flex items-center justify-center"><Play size={30} fill="currentColor" /></span>
              </a>
              <div className="flex-[1_1_420px] min-w-0 p-6 sm:p-9 flex flex-col justify-center gap-3.5">
                <span className="nl-sub !text-sm">Latest · {epLabel(featured)}</span>
                <h2 id="latest-ep" className="text-2xl sm:text-[28px] leading-tight">{featured.title}</h2>
                {featured.description && <p className="nl-sub !text-[15px] leading-relaxed line-clamp-5">{featured.description}</p>}
                <a href={featured.url || YT} target="_blank" rel="noopener noreferrer" className="nl-btn self-start mt-1.5">Watch on YouTube</a>
              </div>
            </section>

            {rest.length > 0 && (
              <section aria-labelledby="all-ep">
                <h2 id="all-ep" className="nl-h2 mt-12 sm:mt-14 mb-4">All episodes</h2>
                <div className="flex flex-col gap-3">
                  {rest.map((ep) => (
                    <a key={ep.id} href={ep.url || YT} target="_blank" rel="noopener noreferrer" className="nl-card nl-hover flex items-center gap-4 sm:gap-5 p-3 sm:p-4">
                      <span className="relative w-28 h-[72px] sm:w-[200px] sm:h-[112px] rounded-xl overflow-hidden flex-none nl-img">
                        {ep.image && <Image src={ep.image} alt="" fill sizes="200px" className="object-cover" />}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="nl-meta">{epLabel(ep)}{ep.date && <span>{new Date(ep.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}</span>
                        <b className="nl-title block text-base sm:text-lg leading-snug mt-0.5">{ep.title}</b>
                        {ep.description && <span className="hidden sm:block nl-text2 text-sm mt-1 line-clamp-2">{ep.description}</span>}
                      </span>
                      <span className="hidden sm:flex w-[52px] h-[52px] rounded-full bg-[var(--nl-y)] text-[#111] items-center justify-center flex-none" aria-hidden="true"><Play size={20} fill="currentColor" /></span>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <section className="flex flex-wrap gap-4 mt-12 sm:mt-14">
          <div className="nl-card flex-[1_1_380px] p-6 sm:p-7">
            <h2 className="text-[22px]">Never miss an episode</h2>
            <p className="nl-sub mt-1.5 mb-5">New episodes go up on our YouTube channel first.</p>
            <a href={YT} target="_blank" rel="noopener noreferrer" className="nl-btn">Subscribe on YouTube</a>
          </div>
          <div className="nl-card flex-[1_1_380px] p-6 sm:p-7">
            <h2 className="text-[22px]">Know someone we should talk to?</h2>
            <p className="nl-sub mt-1.5 mb-5">Suggest a guest building Bitcoin in your community.</p>
            <Link href="/contact" className="nl-btn2">Suggest a guest</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
