import Link from 'next/link';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { getAllNews, getPodcastEpisodes } from '@/lib/news';
import { getAllEvents } from '@/lib/events';
import { getFeatured, getCategoryCounts } from '@/lib/editorial';
import NewsletterSignup from '@/components/NewsletterSignup';
import NewsLatest from './NewsLatest';
import ShareStory from './ShareStory';
import { SITE_URL, podcastListSchema, jsonLdScript } from '@/lib/schema';
import { postsByMonth, monthLabel } from './archive/months';

export const revalidate = 300;

// Sections in the order of the design, with the line under each heading.
const SECTIONS = [
  ['Adoption', 'people and businesses using Bitcoin'],
  ['Community', 'meetups, campuses and the people behind them'],
  ['Education', 'classes, cohorts and learning resources'],
  ['Technology', 'tools and builders'],
  ['Economy', 'circular economies and markets'],
  ['Security', 'keeping your bitcoin safe'],
  ['Regulations', 'laws and policy'],
];

// A banner for a story package while it's running. Update or remove when the
// event is over; it hides itself after `until`.
const COVERAGE = {
  title: 'Africa Bitcoin Conference 2026, Blantyre, 2 to 5 December',
  until: '2026-12-12',
  match: /ABC2026|Africa Bitcoin (Conference|Policy Forum)|AfroBit/i,
  href: '/search?q=Africa%20Bitcoin%20Conference',
};

const href = (p) => `/news/${p.slug || p.id}`;
const shortDate = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
const author = (p) => p.author || p.authorName || '';
const trim = (t = '', n = 180) => (t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, '')}…` : t);
// Only the fields a card needs go to the browser.
const card = (p) => ({
  id: p.id, href: href(p), title: p.title, image: p.image || '', category: p.category || '',
  location: p.location || '', excerpt: trim(p.excerpt || ''), date: shortDate(p.date), readTime: p.readTime || '',
});

function PostCard({ post }) {
  return (
    <Link href={href(post)} className="nl-card nl-hover overflow-hidden flex flex-col">
      <span className="relative block aspect-[16/9] nl-img">
        {post.image && <Image src={post.image} alt="" fill sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" className="object-cover" />}
      </span>
      <span className="flex flex-col gap-2.5 px-[22px] pt-5 pb-[22px] flex-1">
        <b className="nl-title text-[19px] leading-[1.3]">{post.title}</b>
        {post.excerpt && <span className="nl-text2 text-sm leading-relaxed line-clamp-2">{post.excerpt}</span>}
        <span className="nl-meta mt-auto pt-1"><span>{shortDate(post.date)}</span>{post.readTime && <span>{post.readTime}</span>}</span>
      </span>
    </Link>
  );
}

function SectionHead({ id, title, sub, short, link, linkText, shortLink = 'More' }) {
  return (
    <div className="flex items-end justify-between gap-x-6 gap-y-3 mb-4 sm:mb-5">
      <div>
        <h2 id={id} className="text-2xl sm:text-[28px] leading-tight">{title}</h2>
        {sub && (
          <p className="nl-mute text-sm sm:text-[15px] mt-1">
            {short ? <><span className="sm:hidden">{short}</span><span className="hidden sm:inline">{sub}</span></> : sub}
          </p>
        )}
      </div>
      {link && (
        <>
          <Link href={link} className="sm:hidden text-sm font-semibold whitespace-nowrap pb-0.5">{shortLink}</Link>
          <Link href={link} className="nl-btn2 !min-h-[42px] hidden sm:inline-flex">{linkText}</Link>
        </>
      )}
    </div>
  );
}

// Phone layout for a section: a row with a small photo, title and date.
function RowCard({ post }) {
  return (
    <Link href={href(post)} className="nl-card nl-hover flex items-center gap-3.5 p-3">
      <span className="relative w-[88px] h-[72px] rounded-[10px] overflow-hidden flex-none nl-img">
        {post.image && <Image src={post.image} alt="" fill sizes="88px" className="object-cover" />}
      </span>
      <span className="min-w-0">
        <b className="nl-title block text-[15px] leading-snug">{post.title}</b>
        <span className="nl-meta mt-1"><span>{shortDate(post.date)}</span></span>
      </span>
    </Link>
  );
}

export default async function NewsPage() {
  const [posts, podcastEpisodes, events] = await Promise.all([getAllNews(), getPodcastEpisodes(), getAllEvents()]);

  const top = getFeatured(posts);
  const rest = posts.filter((p) => p.id !== top?.id);
  const counts = Object.fromEntries(getCategoryCounts(posts).map((c) => [c.name, c.count]));
  const months = postsByMonth(posts);

  const coverageStories = posts.filter((p) => COVERAGE.match.test(`${p.title} ${(p.tags || []).join(' ')}`));
  const showCoverage = coverageStories.length > 0 && new Date() <= new Date(`${COVERAGE.until}T23:59:59Z`);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcoming = events
    .filter((e) => e.date && new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3);

  const podcastSchema = podcastListSchema(podcastEpisodes);

  return (
    <div className="nl pt-16">
      {podcastSchema && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(podcastSchema)} />}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-16 sm:pb-20">
        <h1 className="nl-h1 !font-normal">News and stories</h1>
        <p className="nl-sub sm:!text-[17px] mt-1.5">{posts.length} stories about Bitcoin in Africa, from the people living it.</p>

        {showCoverage && (
          <Link href={COVERAGE.href} className="nl-soft flex flex-wrap items-center gap-x-5 gap-y-2 mt-6 px-[18px] py-3.5 !rounded-2xl">
            <span className="nl-tag !bg-[#111] !text-[#fad604]">Special coverage</span>
            <b className="text-[15px]">{COVERAGE.title}</b>
            <span className="nl-text2 text-sm">{coverageStories.length} {coverageStories.length === 1 ? 'story' : 'stories'} so far</span>
            <span className="sm:ml-auto text-sm font-semibold">Follow the coverage →</span>
          </Link>
        )}

        {/* ===== Top pick ===== */}
        {top && (
          <Link href={href(top)} className="nl-card nl-hover flex flex-wrap overflow-hidden mt-8">
            <span className="relative block flex-[999_1_560px] min-w-0 min-h-[220px] sm:min-h-[360px] nl-img">
              {top.image && <Image src={top.image} alt={top.title} fill priority sizes="(min-width: 1280px) 760px, 100vw" className="object-cover" />}
              <span className="absolute left-4 top-4 flex gap-1.5">
                <span className="nl-tag new">Top pick</span>
                {top.category && <span className="nl-tag">{top.category}</span>}
              </span>
            </span>
            <span className="flex-[1_1_400px] min-w-0 flex flex-col justify-center gap-3.5 p-6 sm:px-9 sm:pt-9 sm:pb-8">
              <b className="nl-title text-2xl sm:text-[32px] leading-[1.15] tracking-[-0.02em]">{top.title}</b>
              {top.excerpt && <span className="nl-text2 text-base line-clamp-4">{top.excerpt}</span>}
              <span className="nl-meta">
                {author(top) && <span>{author(top)}</span>}
                <span>{shortDate(top.date)}</span>
                {top.readTime && <span>{top.readTime}</span>}
                {top.location && <span>{top.location}</span>}
              </span>
              <span className="nl-btn self-start mt-1.5">Read the story</span>
            </span>
          </Link>
        )}

        {/* ===== Latest ===== */}
        <h2 className="sr-only">Latest stories</h2>
        <NewsLatest posts={rest.map(card)} total={posts.length} />

        {/* ===== Every category ===== */}
        {SECTIONS.map(([name, about]) => {
          const all = posts.filter((p) => p.category === name);
          if (!all.length) return null;
          const list = all.slice(0, 3);
          const n = counts[name] || all.length;
          // On phones the two biggest sections lead with a large story and
          // list three more by title; the rest show two compact rows.
          const lead = name === 'Adoption' || name === 'Community';
          return (
            <section key={name} id={name.toLowerCase()} className="pt-12 sm:pt-[64px] first-of-type:sm:pt-[72px]" aria-labelledby={`${name}-h`}>
              <SectionHead id={`${name}-h`} title={name} sub={`${n} ${n === 1 ? 'story' : 'stories'} on ${about}.`} short={`${n} ${n === 1 ? 'story' : 'stories'}`} link={`/news/category/${name.toLowerCase()}`} linkText={`More in ${name}`} />
              <div className="hidden sm:grid gap-5 lg:gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
              <div className="sm:hidden flex flex-col gap-3">
                {lead ? (
                  <>
                    <Link href={href(all[0])} className="nl-card nl-hover overflow-hidden">
                      <span className="relative block h-[150px] nl-img">
                        {all[0].image && <Image src={all[0].image} alt="" fill sizes="100vw" className="object-cover" />}
                      </span>
                      <span className="block p-4">
                        <b className="nl-title block text-lg leading-snug">{all[0].title}</b>
                        <span className="nl-meta mt-2"><span>{shortDate(all[0].date)}</span></span>
                      </span>
                    </Link>
                    {all.length > 1 && (
                      <div className="nl-card nl-divide px-4">
                        {all.slice(1, 4).map((p) => (
                          <Link key={p.id} href={href(p)} className="block py-3.5">
                            <b className="nl-title block text-[15px] leading-snug">{p.title}</b>
                            <span className="nl-meta mt-1"><span>{shortDate(p.date)}</span></span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  all.slice(0, 2).map((p) => <RowCard key={p.id} post={p} />)
                )}
              </div>
            </section>
          );
        })}

        {/* ===== Podcast ===== */}
        {podcastEpisodes.length > 0 && (
          <section id="podcast" className="pt-16 sm:pt-[72px]" aria-labelledby="pod-h">
            <SectionHead id="pod-h" title="Podcast" sub="Long conversations with people building Bitcoin in Africa." short={`${podcastEpisodes.length} episodes`} link="/podcast" linkText="All episodes" shortLink="All" />
            {(() => {
              const ep = podcastEpisodes[0];
              return (
                <a href={ep.url || '/podcast'} target={ep.url ? '_blank' : undefined} rel="noopener noreferrer" className="sm:hidden nl-card nl-hover flex items-center gap-3.5 p-3">
                  <span className="relative w-[88px] h-[88px] rounded-[10px] overflow-hidden flex-none nl-img">
                    {ep.image && <Image src={ep.image} alt="" fill sizes="88px" className="object-cover" />}
                  </span>
                  <span className="min-w-0">
                    {ep.episodeNumber && <span className="nl-meta">Episode {ep.episodeNumber}</span>}
                    <b className="nl-title block text-base leading-snug mt-0.5">{ep.title}</b>
                  </span>
                </a>
              );
            })()}
            <div className="hidden sm:grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))]">
              {podcastEpisodes.slice(0, 4).map((ep) => (
                <a key={ep.id} href={ep.url || '/podcast'} target={ep.url ? '_blank' : undefined} rel="noopener noreferrer" className="nl-card nl-hover overflow-hidden flex flex-col">
                  <span className="relative block h-40 nl-img">
                    {ep.image && <Image src={ep.image} alt="" fill sizes="(min-width: 1280px) 300px, 50vw" className="object-cover" />}
                    <span className="absolute left-3 bottom-3 w-11 h-11 rounded-full bg-[var(--nl-y)] text-[#111] flex items-center justify-center"><Play size={18} fill="currentColor" aria-hidden="true" /></span>
                  </span>
                  <span className="flex flex-col gap-1.5 px-4 pt-3.5 pb-4">
                    {ep.episodeNumber && <span className="nl-meta">Episode {ep.episodeNumber}</span>}
                    <b className="nl-title text-base leading-snug">{ep.title}</b>
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ===== Coming up + newsletter ===== */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] pt-14 sm:pt-[72px]">
          <section id="events" aria-labelledby="ev-h">
            <SectionHead id="ev-h" title="Coming up" sub="Events we are covering." short=" " link="/events" linkText="All events" shortLink="All events" />
            {upcoming.length ? (
              <div className="sm:hidden nl-card nl-divide px-4">
                {upcoming.map((e) => (
                  <Link key={e.id} href={`/events/${e.id}`} className="block py-3.5">
                    <b className="nl-title block text-[15px]">{e.eventName}</b>
                    <span className="nl-meta mt-0.5">
                      <span>{new Date(e.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                      {(e.city || e.location) && <span>{e.city || e.location}</span>}
                    </span>
                  </Link>
                ))}
              </div>
            ) : null}
            {upcoming.length ? (
              <div className="hidden sm:flex flex-col gap-3">
                {upcoming.map((e) => {
                  const d = new Date(e.date);
                  return (
                    <Link key={e.id} href={`/events/${e.id}`} className="nl-card nl-hover flex items-center gap-4 px-[18px] py-3.5">
                      <span className="w-14 h-14 rounded-xl bg-[var(--nl-soft)] flex flex-col items-center justify-center flex-none">
                        <b className="text-lg leading-none">{d.getDate()}</b>
                        <span className="text-[11px] font-semibold uppercase">{d.toLocaleDateString('en-GB', { month: 'short' })}</span>
                      </span>
                      <span className="min-w-0">
                        <b className="nl-title block text-base">{e.eventName}</b>
                        <span className="nl-meta">{(e.city || e.location) && <span>{e.city || e.location}</span>}{e.time && <span>{e.time}</span>}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="nl-card p-6 nl-mute">No events coming up yet. See past events on the Events page.</p>
            )}
          </section>
          <NewsletterSignup variant="panel" />
        </div>

        {/* ===== Archive ===== */}
        {months.length > 0 && (
          <section className="pt-14" aria-label="Archive">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3 sm:px-5 sm:py-[18px] sm:bg-[var(--nl-card)] sm:border sm:border-[var(--nl-line)] sm:rounded-2xl">
              <b className="text-2xl sm:text-[15px] sm:mr-1.5 max-sm:font-semibold">Archive</b>
              <a href="/rss.xml" className="ml-auto sm:hidden text-sm font-semibold">RSS</a>
              <div className="nl-scroll !gap-2.5 w-full sm:w-auto sm:flex-wrap sm:overflow-visible -mx-4 px-4 sm:mx-0 sm:px-0">
              {months.slice(0, 5).map((m) => (
                <Link key={m.key} href={`/news/archive/${m.key}`} className="nl-btn2 !min-h-10 !px-4 !text-sm !font-medium">{monthLabel(m.key)}</Link>
              ))}
              <Link href="/news/archive" className="nl-btn2 !min-h-10 !px-4 !text-sm !font-medium">All months</Link>
              </div>
              <a href="/rss.xml" className="hidden sm:inline sm:ml-auto text-sm font-semibold">RSS feed</a>
            </div>
          </section>
        )}

        {/* ===== Share your story ===== */}
        <div className="pt-14">
          <ShareStory />
        </div>
      </div>
    </div>
  );
}
