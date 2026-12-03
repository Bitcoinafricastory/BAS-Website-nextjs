'use client';

// "Latest stories" on the homepage: four cards, with topic buttons that swap
// which four show. The server sends only the card fields for each topic.
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function LatestStories({ topics }) {
  const names = Object.keys(topics);
  const [topic, setTopic] = useState(names[0]);
  const posts = topics[topic] || [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-[72px] hidden md:block" aria-labelledby="latest-h">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h2 id="latest-h" className="nl-h2">Latest stories</h2>
          <p className="nl-sub mt-1.5">From the ground, across the continent.</p>
        </div>
        <div role="group" aria-label="Topic" className="flex flex-wrap gap-2">
          {names.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={topic === name}
              onClick={() => setTopic(name)}
              className={`${topic === name ? 'nl-btn' : 'nl-btn2'} !min-h-10 !px-4 !text-sm`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-5 grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]">
        {posts.map((p) => (
          <Link key={p.id} href={p.href} className="nl-card nl-hover overflow-hidden">
            <span className="relative block h-[170px] nl-img">
              {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 1280px) 300px, 50vw" className="object-cover" />}
              {p.category && <span className="nl-tag absolute left-3 top-3">{p.category}</span>}
            </span>
            <span className="block p-[18px] pb-5">
              <b className="nl-title block text-[17px] leading-snug mb-2.5">{p.title}</b>
              <span className="nl-meta"><span>{p.date}</span>{p.readTime && <span>{p.readTime}</span>}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
