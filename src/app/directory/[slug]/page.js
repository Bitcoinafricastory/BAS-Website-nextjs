import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getEntities, getEntityBySlug, getEntityCoverage, normalizeWebsiteUrl, isThinProfile } from '@/lib/entities';
import { directoryEntitySchema, breadcrumbSchema, jsonLdScript, SITE_URL, resolveImageUrl } from '@/lib/schema';
import { entityTypeLabel, summarizeBadges, badgeLabel } from '@/lib/entityTypes';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import BlinkDonateButton from '@/components/BlinkDonateButton';
import { normalizeBlinkUsername, isValidBlinkUsername } from '@/lib/blink';

export const revalidate = 300;

export async function generateStaticParams() {
  try {
    const entities = await getEntities();
    return entities.filter((e) => e.slug).map((e) => ({ slug: e.slug }));
  } catch (err) {
    console.warn('generateStaticParams (directory): could not fetch', err);
    return [];
  }
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const entity = await getEntityBySlug(slug);
  if (!entity) return {};

  const pageUrl = `${SITE_URL}/directory/${entity.slug}`;
  const imageUrl = resolveImageUrl(entity.coverImage || entity.logo);
  const coverage = await getEntityCoverage(entity.slug, entity.name);
  // Almost-empty profiles stay visible to readers but out of Google until
  // they're filled in; links on them are still followed.
  const thin = isThinProfile(entity, coverage.length);

  return {
    ...(thin ? { robots: { index: false, follow: true } } : {}),
    title: `${entity.name} — ${entityTypeLabel(entity.type)}`,
    description: entity.description || `${entity.name} in the African Bitcoin Directory.`,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: 'profile',
      url: pageUrl,
      title: entity.name,
      description: entity.description,
      images: imageUrl ? [imageUrl] : undefined,
      siteName: 'Bitcoin Africa Story',
    },
  };
}

export default async function DirectoryProfilePage({ params }) {
  const { slug } = await params;
  const entity = await getEntityBySlug(slug);
  if (!entity) notFound();

  const allEntities = await getEntities();
  const relatedEntities = (entity.relatedEntityIds || [])
    .map((s) => allEntities.find((e) => e.slug === s))
    .filter(Boolean);

  const autoCoverage = await getEntityCoverage(entity.slug, entity.name);
  const manualCoverage = (entity.externalCoverage || []).map((c) => ({ ...c, external: true }));
  const coverage = [...autoCoverage, ...manualCoverage].sort(
    (a, b) => new Date(b.date || 0) - new Date(a.date || 0)
  );

  // Sort by weight, highest first — reuse summarizeBadges' ordering logic directly.
  const { top: topBadge, rest: restBadges } = summarizeBadges(entity.badges);
  const sortedBadges = topBadge ? [topBadge, ...restBadges] : [];

  const breadcrumbs = [
    { name: 'Home', url: SITE_URL },
    { name: 'Directory', url: `${SITE_URL}/directory` },
    { name: entity.name, url: `${SITE_URL}/directory/${entity.slug}` },
  ];

  const schemas = [directoryEntitySchema(entity), breadcrumbSchema(breadcrumbs)];

  const blink = normalizeBlinkUsername(entity.blinkUsername);
  const tipUsername = isValidBlinkUsername(blink) ? blink : '';

  const site = normalizeWebsiteUrl(entity.website);
  const siteLabel = entity.website ? entity.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '';
  const initials = (entity.name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const place = [entity.city, entity.country].filter(Boolean).join(', ') || 'Pan-African';
  const nearby = allEntities
    .filter((e) => e.slug !== entity.slug && entity.country && e.country === entity.country && !relatedEntities.some((r) => r.slug === e.slug))
    .slice(0, 4);
  const facts = [
    ['Type', entityTypeLabel(entity.type)],
    ['Country', entity.country],
    ['City', entity.city],
    ['Founded', entity.yearFounded],
    ['Focus', entity.bitcoinFocus],
    ['Founder', entity.founder],
  ].filter(([, v]) => v);

  return (
    <div className="nl pt-16">
      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(schema)} />
      ))}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-16 sm:pb-20">
        <Link href="/directory" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> Directory</Link>

        <section className="nl-card p-5 sm:p-8 mt-2 sm:mt-3 flex flex-wrap items-center gap-x-8 gap-y-5">
          <span className="nl-av relative !w-20 !h-20 sm:!w-24 sm:!h-24 !text-[26px] sm:!text-[30px] overflow-hidden">
            {entity.logo ? <Image src={entity.logo} alt={entity.name} fill sizes="96px" className="object-contain p-2.5 bg-white" /> : initials}
          </span>
          <div className="flex-[1_1_380px] min-w-0">
            <span className="nl-tag !bg-[var(--nl-raise)]">{entityTypeLabel(entity.type)}</span>
            <h1 className="text-[28px] sm:text-[40px] leading-[1.1] tracking-[-0.03em] mt-2.5">{entity.name}</h1>
            <p className="nl-meta !text-[15px] mt-1.5"><span>{place}</span>{entity.founder && <span>Founded by {entity.founder}</span>}</p>
          </div>
          {(site || entity.socialLinks?.twitter) && (
            <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
              {site && <a href={site} target="_blank" rel="noopener noreferrer" className="nl-btn flex-1 sm:flex-none">Visit {siteLabel.length > 24 ? 'website' : siteLabel}</a>}
              {entity.socialLinks?.twitter && <a href={entity.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="nl-btn2 flex-1 sm:flex-none">Follow on X</a>}
            </div>
          )}
        </section>

        <div className="flex flex-wrap gap-x-12 gap-y-8 mt-8">
          <div className="flex-[999_1_640px] min-w-0">
            {entity.description && (
              <>
                <h2 className="text-[22px] sm:text-[28px]">About</h2>
                <p className="nl-text2 text-[17px] leading-[1.7] mt-3 max-w-[70ch] whitespace-pre-line">{entity.description}</p>
              </>
            )}

            {sortedBadges.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-6">
                {sortedBadges.map((b, i) => (
                  <span key={i} className="inline-flex items-center gap-2 nl-card !rounded-full px-4 py-2 text-[13px] font-semibold">
                    <CheckCircle2 size={14} className="text-[var(--nl-ok)]" />
                    {badgeLabel(b.level)}
                    {(b.dateEarned || b.evidence) && <span className="nl-mute font-medium">{[b.dateEarned, b.evidence].filter(Boolean).join(' · ')}</span>}
                  </span>
                ))}
              </div>
            )}

            {coverage.length > 0 && (
              <section className="mt-10" aria-labelledby="cov-h">
                <h2 id="cov-h" className="text-[22px] sm:text-[28px]">In our reporting</h2>
                <div className="flex flex-col gap-3 mt-4">
                  {coverage.map((c, i) => {
                    const inner = (
                      <>
                        <span className="relative w-24 h-[72px] sm:w-[120px] sm:h-[90px] rounded-xl overflow-hidden flex-none nl-img">
                          {c.image && <Image src={c.image} alt="" fill sizes="120px" className="object-cover" />}
                        </span>
                        <span className="min-w-0">
                          <span className="nl-meta"><span className="capitalize">{c.type}</span>{c.date && <span>{c.date}</span>}</span>
                          <b className="nl-title block text-[15px] sm:text-base leading-snug mt-0.5">{c.title}</b>
                        </span>
                      </>
                    );
                    const cls = 'nl-card nl-hover flex gap-3.5 p-3 sm:p-3.5 items-center';
                    return c.external
                      ? <a key={i} href={c.url} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
                      : <Link key={i} href={c.url} className={cls}>{inner}</Link>;
                  })}
                </div>
              </section>
            )}

            {tipUsername && (
              <section className="nl-hero !rounded-[20px] p-5 sm:p-7 mt-10" aria-labelledby="tip-h">
                <h2 id="tip-h" className="text-lg">Send sats to {entity.name}</h2>
                <p className="nl-sub !text-sm mt-1 mb-5 max-w-xl">Tips go straight to {entity.name}&rsquo;s Blink wallet over Lightning. Bitcoin Africa Story doesn&rsquo;t take a cut.</p>
                <BlinkDonateButton username={tipUsername} defaultAmount={1000} />
              </section>
            )}

            {relatedEntities.length > 0 && (
              <section className="mt-10" aria-labelledby="rel-h">
                <h2 id="rel-h" className="text-[22px] sm:text-[28px]">Related</h2>
                <div className="grid gap-3 sm:grid-cols-2 mt-4 max-w-[760px]">
                  {relatedEntities.map((r) => (
                    <Link key={r.slug} href={`/directory/${r.slug}`} className="nl-card nl-hover flex items-center gap-3.5 px-[18px] py-4">
                      <span className="nl-av relative overflow-hidden">
                        {r.logo ? <Image src={r.logo} alt="" fill sizes="48px" className="object-contain p-1.5 bg-white" /> : (r.name || '?').slice(0, 2).toUpperCase()}
                      </span>
                      <span className="min-w-0"><b className="nl-title block">{r.name}</b><span className="nl-meta">{entityTypeLabel(r.type)}</span></span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="flex-[1_1_320px] min-w-0 flex flex-col gap-4">
            <div className="nl-card nl-divide px-5 py-2">
              {facts.map(([k, v]) => (
                <div key={k} className="py-3"><span className="block text-[15px] font-semibold">{k}</span><span className="block nl-mute text-[13px] mt-0.5">{v}</span></div>
              ))}
              {site && <div className="py-3"><span className="block text-[15px] font-semibold">Website</span><a href={site} target="_blank" rel="noopener noreferrer" className="block nl-mute text-[13px] mt-0.5 underline break-all">{siteLabel}</a></div>}
              {(entity.socialLinks?.linkedin || entity.socialLinks?.telegram || entity.contactEmail) && (
                <div className="py-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-semibold">
                  {entity.socialLinks?.linkedin && <a href={entity.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="underline">LinkedIn</a>}
                  {entity.socialLinks?.telegram && <a href={entity.socialLinks.telegram} target="_blank" rel="noopener noreferrer" className="underline">Telegram</a>}
                  {entity.contactEmail && <a href={`mailto:${entity.contactEmail}`} className="underline break-all">{entity.contactEmail}</a>}
                </div>
              )}
            </div>
            {nearby.length > 0 && (
              <div className="nl-card px-5 pt-5 pb-2">
                <b className="block text-[15px] mb-1">More in {entity.country}</b>
                <div className="nl-divide">
                  {nearby.map((n) => (
                    <Link key={n.slug} href={`/directory/${n.slug}`} className="block py-3 text-[15px] font-semibold leading-snug hover:underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">
                      {n.name}<small className="block nl-mute text-[13px] font-medium mt-0.5">{entityTypeLabel(n.type)}</small>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            <p className="nl-meta">Something wrong or out of date? <Link href="/contact" className="font-semibold underline text-[var(--nl-ink)]">Suggest an edit</Link></p>
          </aside>
        </div>
      </div>
    </div>
  );
}
