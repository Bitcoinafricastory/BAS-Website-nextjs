'use client';

import { useState } from 'react';
import { loadFirestore } from '@/lib/firebase-browser';
import { LoaderCircle, Check } from 'lucide-react';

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


const AFRICAN_COUNTRIES = [
  'Nigeria', 'Kenya', 'Ghana', 'South Africa', 'Tanzania', 'Uganda', 'Zambia',
  'Malawi', 'Zimbabwe', 'Ethiopia', 'Rwanda', 'Senegal', 'Cameroon', "Côte d'Ivoire",
  'Morocco', 'Egypt', 'Botswana', 'Namibia', 'Mozambique', 'Other in Africa',
  'Outside Africa',
];

export default function SubscribeForm() {
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [notice, setNotice] = useState('');

  // The address goes into our own Firestore collection, which is the list of
  // record — it's exported to CSV from the dashboard and imported into
  // Substack manually when an issue goes out. There is deliberately no
  // second step for the reader: sending them to Substack to "confirm" would
  // be a dead end, since the sending list isn't populated from here in real
  // time.
  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = email.toLowerCase().trim();
    if (!clean) return;
    if (!EMAIL_RE.test(clean)) {
      setNotice('Please enter a valid email address.');
      return;
    }

    setBusy(true);
    setNotice('');

    try {
      await saveSubscriber(clean, {
        country: country || null,
        source: 'subscribe-page',
      });
      setDone(true);
    } catch (err) {
      // If the write fails the address is genuinely lost, so say so plainly
      // rather than showing a success state that isn't true.
      console.error('Subscribe error:', err);
      setNotice("That didn't save — please try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="nl-card p-6 sm:p-7 text-center" role="status">
        <span className="nl-num now !w-12 !h-12 mx-auto"><Check size={22} /></span>
        <h2 className="text-xl sm:text-2xl mt-4">You&rsquo;re on the list.</h2>
        <p className="nl-text2 text-[15px] mt-2">The next story lands in your inbox. Nothing else to do.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="nl-card p-5 sm:p-7 text-left flex flex-col gap-4">
      <div>
        <label htmlFor="sub-email" className="nl-label">Email</label>
        <input id="sub-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="nl-input" />
      </div>
      <div>
        <label htmlFor="sub-country" className="nl-label">Where are you reading from?</label>
        <select id="sub-country" value={country} onChange={(e) => setCountry(e.target.value)} className="nl-input">
          <option value="">Choose a country (optional)</option>
          {AFRICAN_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {notice && <p className="nl-errbox" role="alert">{notice}</p>}
      <button type="submit" disabled={busy} className="nl-btn w-full">
        {busy && <LoaderCircle size={16} className="animate-spin" />} Subscribe
      </button>
      <span className="nl-meta justify-center">No spam. Unsubscribe any time.</span>
    </form>
  );
}
