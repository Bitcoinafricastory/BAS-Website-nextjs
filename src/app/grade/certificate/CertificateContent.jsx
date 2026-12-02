'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Award, BadgeCheck, Download, LoaderCircle } from 'lucide-react';
import { GRADUATION } from '@/lib/grading';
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
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-12">
      <Link href="/grade" className="nl-link"><ArrowLeft size={18} /> All steps</Link>
      <h1 className="nl-h1 mt-2">Your certificate</h1>
      <p className="nl-sub mt-3 sm:text-lg">Certificates are released at graduation. Enter the email you used for the quiz.</p>

      <form onSubmit={find} className="nl-card p-5 sm:p-8 mt-6">
        <label htmlFor="cert-email" className="nl-label">Email you used for the quiz</label>
        <input id="cert-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className="nl-input" />
        {error && <p className="nl-errbox mt-4" role="alert">{error}</p>}
        {!cert && (
          <button type="submit" disabled={busy} className="nl-btn mt-6 w-full sm:w-auto">
            {busy && <LoaderCircle size={18} className="animate-spin" />}
            Find my certificate
          </button>
        )}
        {notFound && (
          <p className="nl-soft p-4 mt-5 text-[15px]" role="status">
            No certificate for this email yet. They&apos;re released at graduation, {GRADUATION}. If graduation has happened and you think this is a mistake, contact us on WhatsApp.
          </p>
        )}
        {cert && (
          <div className="nl-soft p-5 sm:p-6 mt-6" role="status">
            <span className="nl-num now !w-12 !h-12"><Award size={24} /></span>
            <h2 className="text-2xl mt-4">Congratulations, {cert.name.split(' ')[0]}!</h2>
            <p className="nl-text2 mt-2">Your Bitcoin Diploma certificate, number <b>{cert.number}</b>, issued {issuedLabel(cert)}.</p>
            <button type="button" onClick={save} disabled={saving} className="nl-btn mt-5 w-full sm:w-auto">
              {saving ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />}
              Download certificate
            </button>
            <p className="nl-mute text-sm mt-3">A PDF. Share it on X or LinkedIn and tag @btcafricastory.</p>
          </div>
        )}
      </form>

      <form onSubmit={verify} className="mt-10 pt-8 border-t border-[var(--nl-line)]">
        <h2 className="text-lg">Check a certificate</h2>
        <p className="nl-mute text-[15px] mt-1">For employers and schools. Enter the number printed on it, like BAS-000075.</p>
        <label htmlFor="cert-number" className="sr-only">Certificate number</label>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <input id="cert-number" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="BAS-000075" className="nl-input sm:flex-1 uppercase" />
          <button type="submit" disabled={checking} className="nl-btn2">
            {checking && <LoaderCircle size={18} className="animate-spin" />}
            Check
          </button>
        </div>
        {check && (
          check.found ? (
            <p className="nl-okbox mt-4 flex gap-2 items-start" role="status">
              <BadgeCheck size={20} className="flex-none mt-0.5" />
              <span>{check.number} is a real Bitcoin Diploma certificate, awarded to {check.cert.name} on {issuedLabel(check.cert)}.</span>
            </p>
          ) : (
            <p className="nl-errbox mt-4" role="alert">
              {check.invalid ? 'That doesn’t look like a certificate number. It should look like BAS-000075.' : check.failed ? "We couldn't check right now. Try again." : `We have no certificate numbered ${check.number}.`}
            </p>
          )
        )}
      </form>
    </section>
  );
}
