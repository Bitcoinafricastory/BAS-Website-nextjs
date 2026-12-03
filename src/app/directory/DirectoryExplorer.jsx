'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, CheckCircle2, X } from 'lucide-react';
import { loadFirestore } from '@/lib/firebase-browser';
import {
  ENTITY_TYPES, ENTITY_COUNTRIES, BADGE_LEVELS, entityTypeLabel, badgeLabel, summarizeBadges,
} from '@/lib/entityTypes';

const UNSPECIFIED_COUNTRY = 'Unspecified / Pan-African';

const STEP = 12;
const initialsOf = (name = '') => {
  const w = name.split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)).toUpperCase();
};

export default function DirectoryExplorer({ entities }) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('All');
  const [type, setType] = useState('All');
  const [badgeFilter, setBadgeFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [shown, setShown] = useState(STEP);

  // Countries and types with how many entries each has, most first.
  const countryCounts = useMemo(() => {
    const m = new Map();
    for (const e of entities) { const c = e.country || UNSPECIFIED_COUNTRY; m.set(c, (m.get(c) || 0) + 1); }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [entities]);
  const typeCounts = useMemo(() => {
    const m = new Map();
    for (const e of entities) if (e.type) m.set(e.type, (m.get(e.type) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [entities]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return entities.filter((e) => {
      const matchesSearch = !s || e.name?.toLowerCase().includes(s) || e.description?.toLowerCase().includes(s) || e.country?.toLowerCase().includes(s);
      const matchesCountry = country === 'All' || (e.country || UNSPECIFIED_COUNTRY) === country;
      const matchesType = type === 'All' || e.type === type;
      const matchesBadge = badgeFilter === 'All' || (e.badges || []).some((b) => b.level === badgeFilter);
      return matchesSearch && matchesCountry && matchesType && matchesBadge;
    });
  }, [entities, search, country, type, badgeFilter]);

  const pick = (setter) => (v) => { setter(v); setShown(STEP); };
  const visible = Math.min(shown, filtered.length);
  const filterBtn = (active) => `w-full min-h-11 px-3 rounded-[10px] flex items-center justify-between gap-3 text-left text-[15px] ${active ? 'bg-[var(--nl-soft)] font-semibold' : 'font-medium hover:bg-[var(--nl-raise)]'}`;

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex items-center gap-2 max-w-[640px] h-[52px] sm:h-14 pl-5 pr-1.5 mt-5 sm:mt-6 rounded-full bg-[var(--nl-card)] border border-[var(--nl-line2)]">
        <Search size={18} className="nl-mute flex-none" aria-hidden="true" />
        <input type="search" value={search} onChange={(e) => pick(setSearch)(e.target.value)} placeholder="Name, city or what they do" aria-label="Search the directory"
          className="flex-1 min-w-0 bg-transparent outline-none text-base" />
      </form>

      {/* Phones: countries as a swipeable row */}
      <div role="group" aria-label="Country" className="nl-scroll !gap-2 mt-3 -mx-4 px-4 lg:hidden">
        {[['All', entities.length], ...countryCounts].map(([c, n]) => (
          <button key={c} type="button" aria-pressed={country === c} onClick={() => pick(setCountry)(c)}
            className={`flex-none min-h-10 px-4 rounded-full border text-sm font-medium ${country === c ? 'bg-[var(--nl-ink)] text-[var(--nl-page)] border-[var(--nl-ink)]' : 'bg-[var(--nl-card)] border-[var(--nl-line2)]'}`}>
            {c === UNSPECIFIED_COUNTRY ? 'Pan-African' : c === 'All' ? 'All' : c} {c !== 'All' && <span className="nl-mute ml-1">{n}</span>}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-8 mt-4 lg:mt-8">
        <aside aria-label="Filters" className="hidden lg:block nl-card flex-[1_1_250px] min-w-0 self-start px-2.5 py-4">
          <p className="text-sm font-semibold px-3 pb-2">Country</p>
          <button type="button" aria-pressed={country === 'All'} onClick={() => pick(setCountry)('All')} className={filterBtn(country === 'All')}>All countries <span className="text-sm nl-mute">{entities.length}</span></button>
          {countryCounts.map(([c, n]) => (
            <button key={c} type="button" aria-pressed={country === c} onClick={() => pick(setCountry)(c)} className={filterBtn(country === c)}>
              {c === UNSPECIFIED_COUNTRY ? 'Pan-African' : c} <span className="text-sm nl-mute">{n}</span>
            </button>
          ))}
          <p className="text-sm font-semibold px-3 pt-5 pb-2 mt-3 border-t border-[var(--nl-line)]">Type</p>
          <button type="button" aria-pressed={type === 'All'} onClick={() => pick(setType)('All')} className={filterBtn(type === 'All')}>All types</button>
          {typeCounts.map(([t, n]) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => pick(setType)(t)} className={filterBtn(type === t)}>
              {entityTypeLabel(t)} <span className="text-sm nl-mute">{n}</span>
            </button>
          ))}
          <p className="text-sm font-semibold px-3 pt-5 pb-2 mt-3 border-t border-[var(--nl-line)]">Verification</p>
          <button type="button" aria-pressed={badgeFilter === 'All'} onClick={() => pick(setBadgeFilter)('All')} className={filterBtn(badgeFilter === 'All')}>Any</button>
          {BADGE_LEVELS.map((b) => (
            <button key={b.value} type="button" aria-pressed={badgeFilter === b.value} onClick={() => pick(setBadgeFilter)(b.value)} className={filterBtn(badgeFilter === b.value)}>{b.label}</button>
          ))}
        </aside>

        <section aria-label="Profiles" className="flex-[999_1_640px] min-w-0">
          {filtered.length === 0 ? (
            <p className="nl-card p-10 text-center nl-mute">Nothing matches. Try another name or country.</p>
          ) : (
            <div className="grid gap-2.5 sm:gap-4 grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]">
              {filtered.map((e, i) => <EntityCard key={e.id} entity={e} hidden={i >= visible} />)}
            </div>
          )}
          {filtered.length > STEP && (
            <div className="flex flex-col items-center gap-2 mt-7">
              {visible < filtered.length && <button type="button" onClick={() => setShown((n) => n + STEP)} className="nl-btn2 w-full sm:w-auto sm:min-w-[240px]">Show more</button>}
              <span className="nl-mute text-sm" aria-live="polite">Showing {visible} of {filtered.length}</span>
            </div>
          )}
        </section>
      </div>

      <SubmitEntitySection open={showForm} onToggle={() => setShowForm((v) => !v)} />
    </div>
  );
}

// Every card is in the HTML, hidden past "Show more", so each profile stays linked.
function EntityCard({ entity, hidden }) {
  const { top } = summarizeBadges(entity.badges);
  const href = `/directory/${entity.slug}`;
  return (
    <Link href={href} className={`nl-card nl-hover p-4 sm:p-5 gap-3 ${hidden ? 'hidden' : 'flex'} flex-row sm:flex-col items-start`}>
      <span className="flex items-center gap-3 flex-none sm:flex-auto">
        <span className="nl-av relative !w-12 !h-12 overflow-hidden">
          {entity.logo ? <Image src={entity.logo} alt="" fill sizes="48px" className="object-contain p-1.5 bg-white" /> : initialsOf(entity.name)}
        </span>
        <span className="hidden sm:block min-w-0">
          <b className="nl-title block text-[17px] leading-tight">{entity.name}</b>
          <small className="nl-mute text-[13px]">{entity.country || 'Pan-African'}</small>
        </span>
      </span>
      <span className="min-w-0 sm:contents">
        <b className="sm:hidden block text-base leading-tight">{entity.name}</b>
        <small className="sm:hidden block nl-mute text-[13px] mt-0.5">{[entityTypeLabel(entity.type), entity.country].filter(Boolean).join(' · ')}</small>
        {entity.description && <span className="block nl-text2 text-sm leading-relaxed mt-1 sm:mt-0 line-clamp-2 sm:line-clamp-3">{entity.description}</span>}
        <span className="hidden sm:flex flex-wrap items-center gap-2">
          <em className="not-italic inline-flex items-center h-[26px] px-2.5 rounded-full bg-[var(--nl-raise)] text-xs font-semibold">{entityTypeLabel(entity.type)}</em>
          {top && <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--nl-ok)]"><CheckCircle2 size={13} /> {badgeLabel(top.level)}</span>}
        </span>
        <span className="hidden sm:block mt-auto text-sm font-semibold">View profile</span>
      </span>
    </Link>
  );
}

function SubmitEntitySection({ open, onToggle }) {
  const [form, setForm] = useState({
    name: '', type: ENTITY_TYPES[0].value, country: '', city: '', website: '', logo: '', description: '', contactEmail: '', blinkUsername: '',
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim()) return;
    setBusy(true);
    setNotice('');
    try {
      const { db, collection, addDoc, serverTimestamp } = await loadFirestore();
      await addDoc(collection(db, 'submittedEntities'), {
        ...form,
        submittedAt: serverTimestamp(),
      });
      setNotice("Thanks! Our team will review this and reach out if we'd like to feature it.");
      setForm({ name: '', type: ENTITY_TYPES[0].value, country: '', city: '', website: '', logo: '', description: '', contactEmail: '', blinkUsername: '' });
    } catch (err) {
      console.error('Entity submission error:', err);
      setNotice('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div id="add" className="nl-card p-6 sm:p-8 mt-12 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="nl-h2 mb-1.5">Add your project</h2>
          <p className="nl-sub !text-[15px] max-w-xl">
            Tell us your story. Every submission joins our coverage queue — badges get added as our
            reporters actually verify, interview, or visit.
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={open ? 'nl-btn2 flex-shrink-0' : 'nl-btn flex-shrink-0'}
        >
          {open ? (<>Close <X size={16} /></>) : 'Tell us about it'}
        </button>
      </div>

      {open && (
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="nl-label">Name *</label>
              <input required value={form.name} onChange={handleChange('name')} placeholder="e.g. Bitcoin Ikorodu" className="nl-input" />
            </div>
            <div>
              <label className="nl-label">Type</label>
              <select value={form.type} onChange={handleChange('type')} className="nl-input">
                {ENTITY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="nl-label">Country</label>
              <select value={form.country} onChange={handleChange('country')} className="nl-input">
                <option value="">Select…</option>
                {ENTITY_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="nl-label">Website / Social Link</label>
              <input type="url" value={form.website} onChange={handleChange('website')} placeholder="https://…" className="nl-input" />
            </div>
          </div>

          <div>
            <label className="nl-label">Logo URL (optional)</label>
            <input type="url" value={form.logo} onChange={handleChange('logo')} placeholder="https://…/logo.png" className="nl-input" />
          </div>

          <div>
            <label className="nl-label">Tell us the story *</label>
            <textarea required rows={4} value={form.description} onChange={handleChange('description')} placeholder="What is it, and what makes it worth our reporters' time?" className="nl-input" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="nl-label">Contact Email (so we can reach out)</label>
              <input type="email" value={form.contactEmail} onChange={handleChange('contactEmail')} placeholder="you@example.com" className="nl-input" />
            </div>
            <div>
              <label className="nl-label">Blink username (optional, so readers can tip you)</label>
              <input value={form.blinkUsername} onChange={handleChange('blinkUsername')} placeholder="e.g. bitcoin_boma" maxLength={60} className="nl-input" />
            </div>
          </div>

          <button type="submit" disabled={busy} className="nl-btn w-full sm:w-auto">
            {busy ? 'Submitting…' : 'Submit'}
          </button>
          {notice && <p className="nl-okbox" role="status">{notice}</p>}
        </form>
      )}
    </div>
  );
}
