'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, RotateCw } from 'lucide-react';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Surface the error for logging/monitoring without exposing details to users.
    console.error('App error boundary caught:', error);
  }, [error]);

  return (
    <div className="nl pt-16 flex items-center">
      <div className="max-w-2xl mx-auto px-6 py-24 w-full">
        <span className="font-semibold text-[11px] tracking-[0.18em] uppercase text-[var(--nl-ink)]">
          Something went wrong
        </span>
        <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.05] tracking-tight mt-4 mb-6">
          We hit an <span className="text-[var(--nl-ink)]">unexpected error.</span>
        </h1>
        <p className="nl-mute text-base sm:text-lg leading-relaxed max-w-md mb-10">
          Sorry about that. Trying again often clears it. If it keeps happening, head back home
          and we&rsquo;ll get you moving.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 bg-[var(--nl-y)] text-black font-medium text-sm sm:text-base px-5 py-3 sm:px-6 sm:py-4 hover:brightness-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--nl-page)]"
          >
            <RotateCw size={16} />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border border-[var(--nl-line)] nl-text2 font-medium text-sm sm:text-base px-5 py-3 sm:px-6 sm:py-4 hover:border-[var(--nl-line2)] hover:underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--nl-page)]"
          >
            Back to Home
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
