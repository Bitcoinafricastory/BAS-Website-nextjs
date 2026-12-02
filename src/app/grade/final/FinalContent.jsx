'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, LoaderCircle } from 'lucide-react';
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
  const [busy, setBusy] = useState(false);

  const begin = (e) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim().toLowerCase();
    if (n.length < 2) return setStartError('Please enter your full name.');
    if (!EMAIL_RE.test(em)) return setStartError('Please enter the email you used for the assessment.');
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

  const submit = async () => {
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
    if (!window.confirm("Send your answers? You can't change them after this.")) return;
    setBusy(true);
    setSubmitError('');
    try {
      await saveResponse({ name, email, answers: answers.map((a) => a.trim()), consent });
      try { localStorage.setItem(finalDoneKey(email), '1'); } catch { /* private mode */ }
      setStep('done');
      window.scrollTo(0, 0);
    } catch (err) {
      if (err?.code === 'permission-denied') {
        setSubmitError(
          `We couldn't accept this for ${email}. This part opens ${FINAL_WAIT_HOURS} hours after you submit the assessment, using the same email, and each student sends it once. If you've done both, contact us on WhatsApp.`,
        );
      } else {
        console.error('Final survey submit error:', err);
        setSubmitError("We couldn't confirm your answers were saved. Check your connection and tap Send again. Your answers are still here.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-16 bg-black text-white min-h-screen">
      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
        <Link href="/grade" className="text-sm text-gray-400 hover:text-white">← All steps</Link>
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mt-4 mb-3">Bitcoin Diploma · Cohort 8 · Step 3 · 10 points</p>
        <h1 className="text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-tight">
          Your <span className="text-yellow-500">story</span>
        </h1>
        <p className="text-gray-400 text-base sm:text-lg mt-4">
          Ten questions about your time on the course. Answer all ten for 10 points. There are no right or wrong answers: write in your own words.
        </p>

        {step === 'start' && (
          <form onSubmit={begin} className="mt-10 bg-surface border border-line rounded-3xl p-6 sm:p-8">
            <ul className="space-y-2 text-gray-300 list-disc pl-5">
              <li>This part opens {FINAL_WAIT_HOURS} hours after you submit the assessment.</li>
              <li>Use the same email you used for the assessment.</li>
              <li>Answer every question, then send once.</li>
            </ul>
            <label htmlFor="final-name" className="block text-sm font-medium mt-8 mb-2">Full name</label>
            <input id="final-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Ada Okafor"
              className="w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
            <label htmlFor="final-email" className="block text-sm font-medium mt-5 mb-2">Email you used for the assessment</label>
            <input id="final-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"
              className="w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
            {startError && <p className="text-red-400 text-sm mt-3">{startError}</p>}
            {notYet && (
              <p className="flex gap-2 items-start text-yellow-500 text-sm mt-4">
                <Clock size={18} className="flex-none mt-0.5" />
                <span>Not yet. This part opens for you at {timeLabel(notYet)}. Take a break and come back then.</span>
              </p>
            )}
            <button type="submit" className="mt-6 inline-flex items-center px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors">
              Start
            </button>
          </form>
        )}

        {step === 'form' && (
          <div className="mt-8">
            {SURVEY_QUESTIONS.map((q, i) => (
              <div key={i} className={`mt-4 bg-surface border rounded-2xl p-5 ${missing.includes(i) ? 'border-red-500' : 'border-line'}`}>
                <label htmlFor={`a${i}`} className="flex gap-3 font-medium text-lg leading-snug">
                  <span className="flex-none w-8 h-8 rounded-full bg-yellow-500 text-black text-sm font-bold flex items-center justify-center">{i + 1}</span>
                  <span>{q}</span>
                </label>
                <textarea id={`a${i}`} value={answers[i]} onChange={(e) => write(i, e.target.value)} rows={4}
                  className="mt-4 w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500 resize-y" />
              </div>
            ))}

            <fieldset className="mt-8 bg-surface border border-line rounded-2xl p-5">
              <legend className="sr-only">How we may use your answers</legend>
              <p className="font-medium text-lg">May we share your answers?</p>
              <p className="text-gray-400 text-sm mt-1">We&apos;d love to use some of them on our website and social media, to show what students learned.</p>
              <div className="mt-4 grid gap-2">
                {SURVEY_CONSENT.map((c) => (
                  <label key={c.value}
                    className={`flex gap-3 items-center p-3 rounded-xl border cursor-pointer transition-colors ${consent === c.value ? 'border-yellow-500 bg-yellow-500/10' : 'border-line hover:border-gray-500'}`}>
                    <input type="radio" name="consent" value={c.value} checked={consent === c.value} onChange={() => setConsent(c.value)} className="accent-yellow-500 w-4 h-4" />
                    <span className="text-gray-200">{c.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-10">
              {submitError && <p className="text-red-400 text-sm mb-4">{submitError}</p>}
              <button onClick={submit} disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors disabled:opacity-60">
                {busy && <LoaderCircle size={18} className="animate-spin" />}
                Send my answers
              </button>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="mt-10 bg-surface border border-line rounded-3xl p-8 sm:p-10 text-center">
            <CheckCircle2 className="mx-auto text-yellow-500" size={48} />
            <h2 className="text-2xl font-semibold mt-4">Thank you, {name.split(' ')[0]}!</h2>
            <p className="text-gray-400 mt-3">That&apos;s the Bitcoin Diploma done. Results will be shared at graduation.</p>
            <Link href="/grade" className="mt-6 inline-flex items-center px-5 py-3 border border-line text-white font-semibold rounded-xl hover:border-yellow-500 transition-colors">Back to the steps</Link>
          </div>
        )}
      </section>
    </div>
  );
}
