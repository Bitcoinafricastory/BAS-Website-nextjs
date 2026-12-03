import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Calendar, MapPin, Users } from 'lucide-react';
import { getEventById } from '@/lib/events';
import { getAllNews } from '@/lib/news';
import { eventSchema, breadcrumbSchema, jsonLdScript, SITE_URL } from '@/lib/schema';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return {};

  return {
    title: event.eventName,
    description: event.description || `${event.eventName} — a Bitcoin event hosted by Bitcoin Africa Story.`,
    alternates: { canonical: `https://www.bitcoinafricastory.com/events/${id}` },
  };
}

export default async function EventDetailsPage({ params }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const crumbs = [
    { name: 'Home', url: `${SITE_URL}/` },
    { name: 'Events', url: `${SITE_URL}/events` },
    { name: event.eventName, url: `${SITE_URL}/events/${id}` },
  ];

  const when = new Date(event.date);
  const validDate = !Number.isNaN(when.getTime());
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const past = validDate && when < startOfToday;
  const dateLabel = validDate ? when.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : event.date;
  const place = event.venue || event.location || (event.format === 'virtual' ? 'Online' : '');
  const about = event.description || event.details || '';

  // Our stories that mention the event by name (without the year).
  const key = (event.eventName || '').replace(/\b(19|20)\d{2}\b/g, '').trim().toLowerCase();
  const coverage = key.length > 5
    ? (await getAllNews()).filter((p) => `${p.title} ${p.excerpt || ''}`.toLowerCase().includes(key)).slice(0, 4)
    : [];

  // "Add to calendar" for Google Calendar, as an all-day entry.
  const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
  const calHref = validDate
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.eventName)}&dates=${ymd(when)}/${ymd(new Date(when.getTime() + 86400000))}&location=${encodeURIComponent([place, event.city].filter(Boolean).join(', '))}&details=${encodeURIComponent(`${SITE_URL}/events/${id}`)}`
    : null;

  return (
    <div className="nl pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(eventSchema({ ...event, id }))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(crumbs))} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-16 sm:pb-20">
        <Link href="/events" className="nl-link !text-sm !font-semibold"><ArrowLeft size={16} /> Events</Link>

        <div className="flex flex-wrap gap-x-14 gap-y-8 mt-2 sm:mt-3">
          <div className="flex-[999_1_640px] min-w-0">
            <span className={`nl-tag ${past ? '!bg-[var(--nl-raise)]' : '!bg-[#111] !text-[#fad604]'}`}>{past ? 'Past event' : 'Upcoming'}</span>
            <h1 className="text-[28px] sm:text-[44px] leading-[1.1] tracking-[-0.03em] mt-3">{event.eventName}</h1>
            <p className="nl-meta !text-[15px] mt-2">
              <span>{dateLabel}</span>
              {event.city && <span>{event.city}</span>}
              <span>{event.format === 'virtual' ? 'Online' : 'In person'}</span>
            </p>
            {event.banner && (
              <div className="relative w-full h-[220px] sm:h-[420px] rounded-[20px] overflow-hidden mt-6 nl-img">
                <Image src={event.banner} alt={event.eventName} fill priority sizes="(min-width: 1280px) 760px, 100vw" className="object-cover" />
              </div>
            )}
            {about && (
              <>
                <h2 className="text-[22px] sm:text-[28px] mt-9">About the event</h2>
                <p className="nl-text2 text-[17px] leading-[1.7] mt-3 max-w-[70ch] whitespace-pre-wrap">{about}</p>
              </>
            )}
            {coverage.length > 0 && (
              <section className="mt-10" aria-labelledby="cov-h">
                <h2 id="cov-h" className="text-[22px] sm:text-[28px]">Our coverage</h2>
                <div className="flex flex-col gap-3 mt-4">
                  {coverage.map((p) => (
                    <Link key={p.id} href={`/news/${p.slug || p.id}`} className="nl-card nl-hover flex gap-3.5 p-3 sm:p-3.5 items-center">
                      <span className="relative w-24 h-[72px] sm:w-[120px] sm:h-[90px] rounded-xl overflow-hidden flex-none nl-img">
                        {p.image && <Image src={p.image} alt="" fill sizes="120px" className="object-cover" />}
                      </span>
                      <span className="min-w-0">
                        <b className="nl-title block text-[15px] sm:text-base leading-snug">{p.title}</b>
                        <span className="nl-meta mt-1"><span>{new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>{p.readTime && <span>{p.readTime}</span>}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="flex-[1_1_340px] min-w-0 lg:sticky lg:top-24 self-start w-full">
            <div className="nl-card p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex gap-3.5 items-center"><span className="nl-ico"><Calendar size={20} /></span><span><b className="block">{dateLabel}</b>{event.time && <span className="nl-meta">{event.time}</span>}</span></div>
              {(place || event.city) && <div className="flex gap-3.5 items-center"><span className="nl-ico"><MapPin size={20} /></span><span><b className="block">{place || event.city}</b>{place && event.city && place !== event.city && <span className="nl-meta">{event.city}</span>}</span></div>}
              <div className="flex gap-3.5 items-center"><span className="nl-ico"><Users size={20} /></span><span><b className="block">Organised by {event.organiser || 'the organisers'}</b><span className="nl-meta">Registration is run by the organisers</span></span></div>
              {event.registrationUrl && !past && <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="nl-btn w-full">Register</a>}
              {calHref && !past && <a href={calHref} target="_blank" rel="noopener noreferrer" className="nl-btn2 w-full">Add to calendar</a>}
            </div>
            <p className="nl-meta mt-3">We list events but do not run them, unless we say so.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
