import Link from 'next/link';
import Image from 'next/image';
import { resolveImageUrl } from '@/lib/schema';

/**
 * Shared pillar-page layout. Purely presentational: receives a pillar config
 * plus already-filtered entities and articles, renders the approved hub
 * design. All pillar pages share this component so they stay consistent —
 * per-pillar identity lives entirely in the config (src/lib/pillars.js).
 */
export default function PillarPage({ pillar, entities = [], articles = [] }) {
  const countries = new Set(entities.map((e) => e.country).filter(Boolean));

  return (
    <div className="nl pt-16 pb-4">
      {/* Hero */}
      <section className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight mb-5 max-w-2xl">
            {pillar.title} <span className="text-[var(--nl-ink)]">{pillar.accent}</span> in Africa
          </h1>
          <p className="nl-mute text-base sm:text-lg leading-relaxed max-w-xl">{pillar.intro}</p>

          <div className="flex gap-8 mt-8">
            <div>
              <div className="font-semibold text-2xl text-[var(--nl-ink)]">{entities.length}</div>
              <div className="text-[11px] uppercase tracking-wider nl-mute mt-0.5">Communities</div>
            </div>
            <div>
              <div className="font-semibold text-2xl text-[var(--nl-ink)]">{articles.length}</div>
              <div className="text-[11px] uppercase tracking-wider nl-mute mt-0.5">Stories</div>
            </div>
            <div>
              <div className="font-semibold text-2xl text-[var(--nl-ink)]">{countries.size}</div>
              <div className="text-[11px] uppercase tracking-wider nl-mute mt-0.5">Countries</div>
            </div>
          </div>
        </div>
      </section>

      {/* Answer box — the citable core */}
      <section className="px-4 sm:px-6">
        <div
          className="max-w-6xl mx-auto nl-soft p-6 sm:p-7"
        >
          <p className="nl-text2 text-[15.5px] leading-relaxed">
            <strong className="">{pillar.answerBox.question}</strong>{' '}
            {pillar.answerBox.answer}
          </p>
        </div>
      </section>

      {/* Entities */}
      {entities.length > 0 && (
        <section className="px-4 sm:px-6 pt-12">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold mt-2 mb-6">{pillar.entitiesHeading.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {entities.map((entity) => {
                const coverUrl = resolveImageUrl(entity.coverImage);
                const logoUrl = resolveImageUrl(entity.logo);
                return (
                  <Link
                    key={entity.slug}
                    href={`/directory/${entity.slug}`}
                    className="group bg-[var(--nl-card)] border border-[var(--nl-line)] rounded-2xl overflow-hidden hover:border-[var(--nl-line2)] transition-colors"
                  >
                    <div className="relative h-[110px] nl-img">
                      {coverUrl && (
                        <Image src={coverUrl} alt="" fill sizes="400px" className="object-cover opacity-80" />
                      )}
                      <div className="absolute -bottom-4 left-4 w-12 h-12 rounded-xl bg-[var(--nl-raise)] border-[3px] border-[var(--nl-card)] overflow-hidden flex items-center justify-center">
                        {logoUrl ? (
                          <Image src={logoUrl} alt={entity.name} fill sizes="48px" className="object-cover" />
                        ) : (
                          <span className="font-semibold text-white/30">{entity.name?.[0] || '?'}</span>
                        )}
                      </div>
                    </div>
                    <div className="pt-7 px-4 pb-4">
                      <div className="font-semibold text-base group-hover:underline transition-colors">
                        {entity.name}
                      </div>
                      <div className="text-xs nl-mute mt-0.5 mb-2">
                        {[entity.city, entity.country].filter(Boolean).join(' · ')}
                      </div>
                      {entity.description && (
                        <p className="text-[13.5px] nl-mute leading-snug line-clamp-2">
                          {entity.description}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Coverage */}
      {articles.length > 0 && (
        <section className="px-4 sm:px-6 pt-12">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-semibold mt-2 mb-4">{pillar.coverageHeading.title}</h2>
            <div>
              {articles.map((post, i) => {
                const thumb = resolveImageUrl(post.image);
                return (
                  <Link
                    key={post.slug || post.id}
                    href={`/news/${post.slug || post.id}`}
                    className={`group flex gap-4 items-center py-3.5 ${
                      i < articles.length - 1 ? 'border-b border-white/[0.08]' : ''
                    }`}
                  >
                    <div className="relative w-[88px] h-[60px] rounded-lg overflow-hidden bg-[var(--nl-card)] flex-shrink-0">
                      {thumb && <Image src={thumb} alt="" fill sizes="88px" className="object-cover" />}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-[15.5px] leading-snug group-hover:underline transition-colors">
                        {post.title}
                      </div>
                      <div className="text-xs nl-mute mt-1">
                        {[post.author, post.category].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-6 py-12">
        <div className="max-w-6xl mx-auto bg-[var(--nl-card)] border border-[var(--nl-line)] rounded-2xl px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="nl-mute text-[14.5px]">{pillar.cta.text}</p>
          <Link
            href={pillar.cta.href}
            className="nl-btn w-fit"
          >
            {pillar.cta.label}
          </Link>
        </div>
      </section>
    </div>
  );
}
