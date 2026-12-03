'use client';

// The latest-stories grid on /news: six cards, then "Show more stories" adds
// six at a time. Every card is in the HTML from the start (hidden ones too),
// so search engines can still follow each story's link.
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const STEP = 6;

export default function NewsLatest({ posts, total }) {
  const [shown, setShown] = useState(STEP);
  const visible = Math.min(shown, posts.length);

  return (
    <>
      <div className="grid gap-3 sm:gap-5 mt-5 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))]">
        {posts.map((p, i) => (
          <Link key={p.id} href={p.href} className={`nl-card nl-hover overflow-hidden flex-row sm:flex-col items-center sm:items-stretch ${i < visible ? 'flex' : 'hidden'}`}>
            <span className="relative block flex-none nl-img w-[72px] h-[72px] m-3 mr-0 rounded-[10px] overflow-hidden sm:m-0 sm:rounded-none sm:w-auto sm:h-[190px]">
              {p.image && <Image src={p.image} alt="" fill sizes="(min-width: 1280px) 400px, (min-width: 640px) 50vw, 72px" className="object-cover" />}
            </span>
            <span className="flex flex-col gap-1 sm:gap-2 p-3 sm:p-[18px] sm:pb-5 flex-1 min-w-0">
              {(p.category || p.location) && (
                <span className="nl-meta hidden sm:flex">{p.category && <span>{p.category}</span>}{p.location && <span>{p.location}</span>}</span>
              )}
              <b className="nl-title text-[15px] sm:text-lg leading-snug">{p.title}</b>
              {p.excerpt && <span className="nl-text2 text-sm line-clamp-2 hidden sm:[display:-webkit-box]">{p.excerpt}</span>}
              <span className="nl-meta sm:mt-auto sm:pt-1">
                <span>{p.date}</span>
                {p.location && <span className="sm:hidden">{p.location}</span>}
                {p.readTime && <span className="hidden sm:inline">{p.readTime}</span>}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {posts.length > STEP && (
        <div className="flex flex-col items-center gap-2.5 mt-9">
          {visible < posts.length && (
            <button type="button" onClick={() => setShown((n) => n + STEP)} className="nl-btn2 w-full sm:w-auto sm:min-w-[240px]">Show more stories</button>
          )}
          <span className="nl-mute text-sm" aria-live="polite">Showing {visible + 1} of {total}</span>
        </div>
      )}
    </>
  );
}
