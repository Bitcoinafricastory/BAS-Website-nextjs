'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search as SearchIcon } from 'lucide-react';

export default function SearchBox({ initialQuery = '', autoFocus = false }) {
  const [value, setValue] = useState(initialQuery);
  const router = useRouter();

  const submit = (e) => {
    e.preventDefault();
    const q = value.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <form onSubmit={submit} role="search" className="relative">
      <label htmlFor="site-search" className="sr-only">
        Search Bitcoin Africa Story
      </label>
      <SearchIcon
        className="absolute left-4 top-1/2 -translate-y-1/2 nl-mute pointer-events-none"
        size={20}
      />
      <input
        id="site-search"
        type="search"
        name="q"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ask a question or search a topic…"
        className="w-full pl-12 pr-28 py-4 bg-[var(--nl-card)] border border-[var(--nl-line)] rounded-xl nl-text2 placeholder:text-[var(--nl-mute)] focus:outline-none focus:border-[var(--nl-ink)] focus:ring-4 focus:ring-[var(--nl-soft)] transition-all"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-[var(--nl-y)] text-black font-medium text-sm rounded-lg hover:brightness-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--nl-page)]"
      >
        Search
      </button>
    </form>
  );
}
