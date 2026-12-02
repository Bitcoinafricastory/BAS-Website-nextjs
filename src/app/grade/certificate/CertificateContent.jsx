'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Award, BadgeCheck, Download, LoaderCircle } from 'lucide-react';
import { loadFirestore } from '@/lib/firebase-browser';
import { ASSESSMENT_COHORT } from '@/lib/assessment';
import { CERT_LOOKUP, CERTIFICATES, downloadCertificate, formatIssued } from '@/lib/certificates';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NUMBER_RE = /^BAS-\d{6}$/;

async function getRecord(collectionName, id) {
  const { db, doc, getDoc } = await loadFirestore();
  const snap = await getDoc(doc(db, collectionName, id));
  return snap.exists() ? snap.data() : null;
}

const issuedLabel = (cert) => formatIssued(cert.issuedAt?.toDate?.() || new Date());

export default function CertificateContent() {
  const [email, setEmail] = useState('');
  const [cert, setCert] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  const [number, setNumber] = useState('');
  const [check, setCheck] = useState(null); // null | { found, cert }
  const [checking, setChecking] = useState(false);

  const find = async (e) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!EMAIL_RE.test(em)) return setError('Please enter the email you used for the assessment.');
    setError('');
    setBusy(true);
    setCert(null);
    setNotFound(false);
    try {
      const found = await getRecord(CERT_LOOKUP, `${ASSESSMENT_COHORT}__${em}`);
      if (found) setCert(found);
      else setNotFound(true);
    } catch (err) {
      console.error(err);
      setError("We couldn't check right now. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await downloadCertificate({ name: cert.name, number: cert.number, issued: issuedLabel(cert) });
    } catch (err) {
      console.error(err);
      setError("We couldn't make your certificate file. Try again, or use a different browser.");
    } finally {
      setSaving(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    const n = number.trim().toUpperCase();
    if (!NUMBER_RE.test(n)) return setCheck({ found: false, invalid: true });
    setChecking(true);
    try {
      const found = await getRecord(CERTIFICATES, n);
      setCheck({ found: Boolean(found), cert: found, number: n });
    } catch (err) {
      console.error(err);
      setCheck({ found: false, failed: true });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="pt-16 bg-black text-white min-h-screen">
      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
        <Link href="/grade" className="text-sm text-gray-400 hover:text-white">← All steps</Link>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mt-4 mb-3">Bitcoin Diploma · Cohort 8 · Step 4</p>
        <h1 className="text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-tight">
          Your <span className="text-yellow-500">certificate</span>
        </h1>
        <p className="text-gray-400 text-base sm:text-lg mt-4">Certificates are released at graduation. Enter the email you used for the assessment.</p>

        <form onSubmit={find} className="mt-10 bg-surface border border-line rounded-3xl p-6 sm:p-8">
          <label htmlFor="cert-email" className="block text-sm font-medium mb-2">Email you used for the assessment</label>
          <input id="cert-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"
            className="w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
          {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          <button type="submit" disabled={busy}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors disabled:opacity-60">
            {busy && <LoaderCircle size={18} className="animate-spin" />}
            Find my certificate
          </button>

          {notFound && (
            <p className="mt-6 text-gray-300">
              There&apos;s no certificate for this email yet. Certificates are released at graduation. If graduation has happened and you think this is a mistake, contact us on WhatsApp.
            </p>
          )}

          {cert && (
            <div className="mt-8 border-t border-line pt-6">
              <p className="flex items-center gap-2 text-yellow-500 font-semibold"><Award size={20} /> Congratulations, {cert.name.split(' ')[0]}!</p>
              <p className="text-gray-300 mt-2">Your Bitcoin Diploma certificate, number <span className="text-white font-medium">{cert.number}</span>, issued {issuedLabel(cert)}.</p>
              <button type="button" onClick={save} disabled={saving}
                className="mt-5 inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors disabled:opacity-60">
                {saving ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />}
                Download certificate
              </button>
              <p className="text-gray-500 text-sm mt-3">A PDF. Share it on X or LinkedIn and tag @btcafricastory.</p>
            </div>
          )}
        </form>

        <form onSubmit={verify} className="mt-6 bg-surface border border-line rounded-3xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Check a certificate</h2>
          <p className="text-gray-400 mt-2">Enter the number printed on a certificate, e.g. BAS-000075.</p>
          <label htmlFor="cert-number" className="sr-only">Certificate number</label>
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <input id="cert-number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="BAS-000075"
              className="flex-1 px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 uppercase" />
            <button type="submit" disabled={checking}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-line text-white font-semibold rounded-xl hover:border-yellow-500 transition-colors disabled:opacity-60">
              {checking && <LoaderCircle size={18} className="animate-spin" />}
              Check
            </button>
          </div>
          {check && (
            check.found ? (
              <p className="mt-4 flex gap-2 items-start text-green-400">
                <BadgeCheck size={20} className="flex-none mt-0.5" />
                <span>{check.number} is a real Bitcoin Diploma certificate, awarded to {check.cert.name} on {issuedLabel(check.cert)}.</span>
              </p>
            ) : (
              <p className="mt-4 text-red-400">
                {check.invalid ? 'That doesn’t look like a certificate number. It should look like BAS-000075.' : check.failed ? "We couldn't check right now. Try again." : `We have no certificate numbered ${check.number}.`}
              </p>
            )
          )}
        </form>
      </section>
    </div>
  );
}
