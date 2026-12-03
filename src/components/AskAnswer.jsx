'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, Newspaper, Globe, Calendar } from 'lucide-react';

// The AI answer at the top of the search page. It loads after the regular
// results (which are server-rendered and instant), so search never waits on
// the AI. Citations like [2] link to the source they came from.

const ICON = { article: Newspaper, directory: Globe, event: Calendar };

function withCitations(text, sources) {
  const parts = String(text).split(/(\[\d+\])/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[(\d+)\]$/);
    const src = m && sources.find((s) => s.n === Number(m[1]));
    if (!src) return <span key={i}>{part}</span>;
    return (
      <Link key={i} href={src.url} title={src.title} className="inline-flex items-center justify-center min-w-[1.35rem] h-[1.35rem] px-1 mx-0.5 -translate-y-px rounded-md bg-yellow-500/15 text-[var(--nl-ink)] text-[11px] font-semibold align-middle hover:bg-[var(--nl-y)] hover:text-black transition-colors">
        {src.n}
      </Link>
    );
  });
}

export default function AskAnswer({ question }) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: question }),
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (ok && data.answer) setState({ status: 'done', ...data });
        else setState({ status: 'empty', error: data?.error });
      })
      .catch(() => { if (!cancelled) setState({ status: 'empty' }); });
    return () => { cancelled = true; };
  }, [question]);

  if (state.status === 'empty') {
    return state.error ? <p className="mt-8 text-xs nl-mute">{state.error}</p> : null;
  }

  return (
    <section aria-live="polite" className="mt-8 rounded-2xl border border-[var(--nl-softb)] p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles size={16} className="text-[var(--nl-ink)]" />
        <h2 className="text-sm font-semibold">From our reporting</h2>
        <span className="ml-auto text-[10px] font-semibold uppercase tracking-widest nl-mute">AI</span>
      </div>

      {state.status === 'loading' ? (
        <div className="space-y-2.5" aria-label="Reading our stories">
          <div className="h-3.5 rounded bg-white/10 animate-pulse w-11/12" />
          <div className="h-3.5 rounded bg-white/10 animate-pulse w-10/12" />
          <div className="h-3.5 rounded bg-white/10 animate-pulse w-7/12" />
          <p className="pt-1 text-xs nl-mute">Reading our stories…</p>
        </div>
      ) : (
        <>
          <div className="space-y-3 text-[15px] leading-relaxed nl-text2">
            {state.answer.split(/\n\s*\n/).map((para, i) => <p key={i}>{withCitations(para.trim(), state.sources)}</p>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {state.sources.filter((s) => state.answer.includes(`[${s.n}]`)).map((s) => {
              const Icon = ICON[s.type] || Newspaper;
              return (
                <Link key={s.n} href={s.url} className="inline-flex items-center gap-1.5 max-w-full px-3 py-1.5 rounded-full bg-[var(--nl-card)] border border-[var(--nl-line)] text-xs nl-text2 hover:border-[var(--nl-line2)] hover:underline transition-colors">
                  <span className="font-semibold text-[var(--nl-ink)]">{s.n}</span>
                  <Icon size={12} className="shrink-0" />
                  <span className="truncate">{s.title}</span>
                </Link>
              );
            })}
          </div>
          <p className="mt-4 text-[11px] nl-mute">Written by AI from Bitcoin Africa Story articles and directory. Check the linked sources; not financial advice.</p>
        </>
      )}
    </section>
  );
}
