import Link from 'next/link';
import { GraduationCap, Wrench, Wallet, Mic, Users, ShoppingBag, ArrowRight } from 'lucide-react';
import { RESOURCE_CATEGORIES } from '@/lib/resources-data';

const ICONS = { GraduationCap, Wrench, Wallet, Mic, Users, ShoppingBag };
const PREVIEW = 6;

// Resources hub in the BAS New Look: each category with its first few
// resources, then a link to the category page. Categories that are pages of
// their own (Podcast, Events) or not ready yet are listed at the end.
export default function ResourcesContent() {
  const withItems = RESOURCE_CATEGORIES.filter((c) => Array.isArray(c.items) && c.items.length && !c.soon);
  const others = RESOURCE_CATEGORIES.filter((c) => !withItems.includes(c));

  return (
    <div className="nl pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1">Bitcoin resources</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">The tools, reading and wallets our learners use, sorted by what you need.</p>

        {withItems.map((c) => {
          const Icon = ICONS[c.icon] || GraduationCap;
          return (
            <section key={c.slug} className="mt-9 sm:mt-10" aria-labelledby={`r-${c.slug}`}>
              <div className="flex items-end justify-between gap-4 mb-4">
                <h2 id={`r-${c.slug}`} className="text-2xl sm:text-[28px]">{c.title}</h2>
                <Link href={`/resources/${c.slug}`} className="text-sm font-semibold whitespace-nowrap underline decoration-[var(--nl-y)] decoration-2 underline-offset-4">
                  All {c.items.length}
                </Link>
              </div>
              <div className="grid gap-3 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]">
                {c.items.slice(0, PREVIEW).map((item) => (
                  <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="nl-card nl-hover flex gap-3.5 items-center p-4 sm:p-[18px]">
                    <span className="nl-ico" aria-hidden="true"><Icon size={18} /></span>
                    <span className="min-w-0"><b className="nl-title block">{item.name}</b><span className="nl-meta line-clamp-1">{item.description}</span></span>
                  </a>
                ))}
              </div>
            </section>
          );
        })}

        {others.length > 0 && (
          <section className="mt-10" aria-label="More">
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]">
              {others.map((c) => {
                const Icon = ICONS[c.icon] || GraduationCap;
                const inner = (
                  <>
                    <span className="nl-ico" aria-hidden="true"><Icon size={18} /></span>
                    <span className="min-w-0 flex-1"><b className="nl-title block">{c.title}</b><span className="nl-meta">{c.soon ? 'Coming soon' : c.blurb}</span></span>
                    {!c.soon && <ArrowRight size={16} className="nl-mute flex-none" />}
                  </>
                );
                return c.soon
                  ? <div key={c.slug} className="nl-card flex gap-3.5 items-center p-4 sm:p-[18px] opacity-60">{inner}</div>
                  : <Link key={c.slug} href={c.href || `/resources/${c.slug}`} className="nl-card nl-hover flex gap-3.5 items-center p-4 sm:p-[18px]">{inner}</Link>;
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
