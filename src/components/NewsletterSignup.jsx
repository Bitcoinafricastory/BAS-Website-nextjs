'use client';

import { useState } from 'react';
import { loadFirestore } from '@/lib/firebase-browser';

// Subscribers are stored with the lower-cased email as the document ID, so
// the browser never has to read the list to avoid duplicates. Security rules
// allow creating a new document only; re-subscribing an existing address is
// rejected as an update (permission-denied), which we treat as success so the
// form never reveals whether an address was already on the list.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
async function saveSubscriber(email, extra = {}) {
  const { db, doc, setDoc, serverTimestamp } = await loadFirestore();
  try {
    await setDoc(doc(db, 'newsletterSubscribers', email), {
      email,
      ...extra,
      subscribedAt: serverTimestamp(),
    });
  } catch (err) {
    if (err?.code === 'permission-denied') return; // already subscribed
    throw err;
  }
}


export default function NewsletterSignup({ variant = 'full' }) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setNotice('');
    const clean = email.toLowerCase().trim();
    if (!EMAIL_RE.test(clean)) {
      setNotice('Please enter a valid email address.');
      setBusy(false);
      return;
    }
    try {
      await saveSubscriber(clean, { source: variant === 'waitlist' ? 'next-cohort' : 'newsletter-widget' });
      setNotice(variant === 'waitlist' ? "Thanks. We'll email you when seats open." : 'Subscribed! Welcome to the movement.');
      setEmail('');
    } catch (err) {
      console.error('Newsletter error:', err);
      setNotice('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  // New Look waitlist form (Education page): email only, saved with a source
  // so the team can see who asked about the next cohort.
  if (variant === 'waitlist') {
    return (
      <>
        <form onSubmit={handleSubmit} className="flex max-w-[480px] mt-5 p-[5px] rounded-full bg-[var(--nl-card)] border border-[var(--nl-line2)]">
          <label htmlFor="wl-email" className="sr-only">Your email</label>
          <input id="wl-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email"
            className="flex-1 min-w-0 bg-transparent outline-none px-4 text-base" />
          <button type="submit" disabled={busy} className="nl-btn !min-h-11">{busy ? 'Saving' : 'Tell me'}</button>
        </form>
        {notice && <p className="mt-3 text-sm nl-text2" role="status">{notice}</p>}
      </>
    );
  }

  // New Look box on the News page: dark panel, white pill form.
  if (variant === 'panel') {
    return (
      <section id="subscribe" className="nl-hero rounded-[24px] p-6 sm:p-8 self-start" aria-labelledby="sub-h">
        <h2 id="sub-h" className="text-2xl sm:text-[26px] leading-tight">Get new stories by email</h2>
        <p className="nl-sub !text-[15px] mt-2 mb-5">When they publish. Free.</p>
        <form onSubmit={handleSubmit} className="nl-search !h-auto !p-[5px] !max-w-none">
          <label htmlFor="nl-email" className="sr-only">Email</label>
          <input id="nl-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" required className="!px-4" />
          <button type="submit" disabled={busy} className="nl-btn !min-h-11">{busy ? 'Subscribing' : 'Subscribe'}</button>
        </form>
        {notice && <p className="mt-3 text-sm text-[var(--nl-y)]" role="status">{notice}</p>}
      </section>
    );
  }

  if (variant === 'compact') {
    return (
      <div>
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            required
            disabled={busy}
            aria-label="Email address"
            className="min-w-0 flex-1 px-4 py-2.5 bg-surface border border-line rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500"
          />
          <button
            type="submit"
            disabled={busy}
            className="flex-shrink-0 px-5 py-2.5 bg-yellow-500 text-black text-sm font-medium rounded-lg hover:bg-yellow-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {busy ? '…' : 'Subscribe'}
          </button>
        </form>
        {notice && <p className="mt-2 text-xs text-yellow-400">{notice}</p>}
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-yellow-500/10 to-yellow-600/5 border border-yellow-500/30 rounded-2xl p-8 md:p-12 text-center">
      <h2 className="text-2xl md:text-3xl font-semibold mb-3">
        Never Miss a <span className="text-yellow-500">Story</span>
      </h2>
      <p className="text-gray-300 mb-6 max-w-2xl mx-auto text-sm md:text-base">
        Get the best of Bitcoin Africa Story — adoption stories, education, and analysis — delivered to
        your inbox.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          disabled={busy}
          className="flex-1 px-5 py-3 bg-surface border border-line rounded-lg text-white focus:outline-none focus:border-yellow-500"
        />
        <button
          type="submit"
          disabled={busy}
          className="px-8 py-3 bg-yellow-500 text-black font-medium rounded-lg hover:bg-yellow-400 transition-colors hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {busy ? 'Subscribing…' : 'Subscribe'}
        </button>
      </form>
      {notice && <p className="mt-4 text-sm text-yellow-400">{notice}</p>}
    </div>
  );
}
