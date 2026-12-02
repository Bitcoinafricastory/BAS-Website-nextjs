'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, LoaderCircle } from 'lucide-react';
import { loadFirestore } from '@/lib/firebase-browser';
import { ASSESSMENT_COHORT } from '@/lib/assessment';
import {
  FINAL_WAIT_HOURS,
  SURVEY_COLLECTION,
  SURVEY_CONSENT,
  SURVEY_MAX_CHARS,
  SURVEY_QUESTIONS,
  finalDoneKey,
  submittedKey,
} from '@/lib/final-survey';
import Link from 'next/link';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** When part 2 opens for this email on this device, or null if we don't know. */
function opensAt(email) {
  try {
    const at = Number(localStorage.getItem(submittedKey(email)));
    return at ? new Date(at + FINAL_WAIT_HOURS * 3600 * 1000) : null;
  } catch {
    return null;
  }
}

const timeLabel = (d) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

async function saveResponse({ name, email, answers, consent }) {
  const { db, doc, setDoc, serverTimestamp } = await loadFirestore();
  const write = setDoc(doc(db, SURVEY_COLLECTION, `${ASSESSMENT_COHORT}__${email}`), {
    cohort: ASSESSMENT_COHORT,
    name,
    email,
    answers,
    consent,
    submittedAt: serverTimestamp(),
  });
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'timeout' })), 25000);
  });
  try {
    await Promise.race([write, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export default function FinalContent() {
  const [step, setStep] = useState('start'); // start | form | done
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [startError, setStartError] = useState('');
  const [notYet, setNotYet] = useState(null);
  const [answers, setAnswers] = useState(() => SURVEY_QUESTIONS.map(() => ''));
  const [consent, setConsent] = useState('');
  const [missing, setMissing] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  // Fill in what this device already knows from the quiz, and say up front
  // if part 2 isn't open yet for that email.
  useEffect(() => {
    const t = setTimeout(() => {
      let em = '';
      let n = '';
      try {
        em = localStorage.getItem('bas-grade-email') || '';
        n = localStorage.getItem('bas-grade-name') || '';
      } catch { /* private mode */ }
      if (em) setEmail(em);
      if (n) setName(n);
      const opens = em ? opensAt(em) : null;
      if (opens && opens > new Date()) setNotYet(opens);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const begin = (e) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim().toLowerCase();
    if (n.length < 2) return setStartError('Please enter your full name.');
    if (!EMAIL_RE.test(em)) return setStartError('Please enter the email you used for the quiz.');
    setName(n);
    setEmail(em);
    setStartError('');
    const opens = opensAt(em);
    if (opens && opens > new Date()) {
      setNotYet(opens);
      return;
    }
    setNotYet(null);
    setStep('form');
    window.scrollTo(0, 0);
  };

  const write = (i, value) => {
    setAnswers((prev) => prev.map((a, j) => (j === i ? value.slice(0, SURVEY_MAX_CHARS) : a)));
    setMissing((prev) => prev.filter((j) => j !== i));
  };

  // First tap checks everything is filled in and asks to confirm; the second sends.
  const check = () => {
    const gaps = answers.map((a, i) => (a.trim().length < 2 ? i : null)).filter((i) => i !== null);
    if (gaps.length || !consent) {
      setMissing(gaps);
      setSubmitError(
        gaps.length
          ? `Please answer every question. ${gaps.length} ${gaps.length > 1 ? 'are' : 'is'} still empty, marked in red.`
          : 'Please choose how we may use your answers.',
      );
      if (gaps.length) document.getElementById(`a${gaps[0]}`)?.focus();
      return;
    }
    setSubmitError('');
    setConfirming(true);
  };

  const submit = async () => {
    setBusy(true);
    setSubmitError('');
    try {
      await saveResponse({ name, email, answers: answers.map((a) => a.trim()), consent });
      try { localStorage.setItem(finalDoneKey(email), '1'); } catch { /* private mode */ }
      setStep('done');
      window.scrollTo(0, 0);
    } catch (err) {
      setConfirming(false);
      if (err?.code === 'permission-denied') {
        setSubmitError(
          `We couldn't accept this for ${email}. This part opens ${FINAL_WAIT_HOURS} hours after you submit the quiz, using the same email, and each student sends it once. If you've done both, contact us on WhatsApp.`,
        );
      } else {
        console.error('Final survey submit error:', err);
        setSubmitError("We couldn't confirm your answers were saved. Check your connection and tap Send again. Your answers are still here.");
      }
    } finally {
      setBusy(false);
    }
  };

  const filled = answers.filter((a) => a.trim().length >= 2).length;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-6 sm:py-12">
      <Link href="/grade" className="nl-link"><ArrowLeft size={18} /> All steps</Link>
      <h1 className="nl-h1 mt-2">Your story</h1>
      <p className="nl-sub mt-3 sm:text-lg">
        Ten questions about your time on the course, worth 10 points. There are no right or wrong answers: write in your own words.
      </p>

      {step === 'start' && (
        <form onSubmit={begin} className="nl-card p-5 sm:p-8 mt-6">
          {notYet && (
            <p className="nl-soft flex gap-3 items-start p-4 mb-6" role="status">
              <Clock size={20} className="flex-none mt-0.5" />
              <span>Not open yet. It opens for you at <b>{timeLabel(notYet)}</b>, {FINAL_WAIT_HOURS} hours after your quiz. Take a break and come back then.</span>
            </p>
          )}
          <label htmlFor="final-name" className="nl-label">Full name</label>
          <input id="final-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Ada Okafor" className="nl-input" />
          <label htmlFor="final-email" className="nl-label mt-5">Email you used for the quiz</label>
          <input id="final-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setNotYet(null); }} autoComplete="email" placeholder="you@example.com" className="nl-input" />
          {startError && <p className="nl-errbox mt-4" role="alert">{startError}</p>}
          <button type="submit" className="nl-btn mt-6 w-full sm:w-auto">Start <ArrowRight size={18} /></button>
        </form>
      )}

      {step === 'form' && (
        <div className="mt-6">
          <div className="nl-sticky sticky top-16 z-10 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3">
            <div className="flex justify-between text-sm font-medium mb-2">
              <span>{name.split(' ')[0]}&apos;s story</span>
              <span className="nl-mute">{filled} of {SURVEY_QUESTIONS.length} answered</span>
            </div>
            <div className="nl-bar"><i style={{ width: `${(filled / SURVEY_QUESTIONS.length) * 100}%` }} /></div>
          </div>
          {SURVEY_QUESTIONS.map((q, i) => (
            <div key={i} className={`nl-card p-5 sm:p-6 mt-4 ${missing.includes(i) ? 'nl-bad-ring' : ''}`}>
              <label htmlFor={`a${i}`} className="flex gap-3 font-semibold text-[17px] leading-snug">
                <span className="flex-none nl-mute">{i + 1}.</span>
                <span>{q}</span>
              </label>
              <textarea id={`a${i}`} value={answers[i]} onChange={(e) => write(i, e.target.value)} rows={4} className="nl-input mt-4" />
            </div>
          ))}
          <fieldset className="nl-card p-5 sm:p-6 mt-4">
            <legend className="sr-only">How we may use your answers</legend>
            <p className="font-semibold text-[17px]">May we share your answers?</p>
            <p className="nl-mute text-[15px] mt-1">We&apos;d love to use some on our website and social media, to show what students learned.</p>
            <div className="mt-4 grid gap-2">
              {SURVEY_CONSENT.map((c) => (
                <label key={c.value} className={`nl-opt items-center ${consent === c.value ? 'on' : ''}`}>
                  <input type="radio" name="consent" value={c.value} checked={consent === c.value} onChange={() => { setConsent(c.value); setConfirming(false); }} className="sr-only" />
                  <span className="nl-dot" aria-hidden="true">{consent === c.value ? <Check size={14} /> : null}</span>
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {submitError && <p className="nl-errbox mt-6" role="alert">{submitError}</p>}
          {confirming ? (
            <div className="nl-soft p-5 mt-6" role="status">
              <p className="font-semibold">Send your answers?</p>
              <p className="nl-text2 mt-1">You can&apos;t change them after this.</p>
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => setConfirming(false)} className="nl-btn2">Keep editing</button>
                <button type="button" onClick={submit} disabled={busy} className="nl-btn flex-1 sm:flex-none">
                  {busy && <LoaderCircle size={18} className="animate-spin" />} Send
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={check} className="nl-btn mt-6 w-full sm:w-auto">Send my answers</button>
          )}
        </div>
      )}

      {step === 'done' && (
        <div className="nl-card p-6 sm:p-8 mt-6">
          <span className="nl-num now !w-12 !h-12"><Check size={24} /></span>
          <h2 className="text-2xl sm:text-3xl mt-5">Thank you, {name.split(' ')[0]}!</h2>
          <p className="nl-sub mt-2">That&apos;s the Bitcoin Diploma done. Results are shared at graduation.</p>
          <Link href="/grade" className="nl-btn2 mt-6 w-full sm:w-auto">Back to the steps</Link>
        </div>
      )}
    </section>
  );
}
