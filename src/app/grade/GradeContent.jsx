'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Clock, Download, ExternalLink, LoaderCircle } from 'lucide-react';
import { loadFirestore } from '@/lib/firebase-browser';
import {
  ASSESSMENT_COHORT,
  ASSESSMENT_COLLECTION,
  ASSESSMENT_MODULES,
  ASSESSMENT_QUESTIONS,
  STUDY_GUIDE,
} from '@/lib/assessment';
import { FINAL_WAIT_HOURS, submittedKey } from '@/lib/final-survey';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const LETTERS = 'ABCD';

function shuffled(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// One submission per email per cohort. The document ID is cohort + email and
// the security rules allow create only, so a second attempt from the same
// email is an update and is refused (permission-denied).
async function saveResult({ name, email, answers }) {
  const { db, doc, setDoc, serverTimestamp } = await loadFirestore();
  const write = setDoc(doc(db, ASSESSMENT_COLLECTION, `${ASSESSMENT_COHORT}__${email}`), {
    cohort: ASSESSMENT_COHORT,
    name,
    email,
    answers,
    submittedAt: serverTimestamp(),
  });
  // On a poor connection Firestore keeps waiting rather than failing, so give
  // up after 25 seconds and let the student try again.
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

export default function GradeContent() {
  const [step, setStep] = useState('start'); // start | quiz | done
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [startError, setStartError] = useState('');
  const [studied, setStudied] = useState(false);
  const [answers, setAnswers] = useState(() => Array(ASSESSMENT_QUESTIONS.length).fill(null));
  const [missing, setMissing] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const [partTwoAt, setPartTwoAt] = useState(null);

  // Shuffle each question's options once per visit, so neighbours see a
  // different order. The stored answer is always the original option index.
  const orders = useMemo(() => ASSESSMENT_QUESTIONS.map((q) => shuffled(q.o.length)), []);
  const answered = answers.filter((a) => a !== null).length;

  const begin = (e) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim().toLowerCase();
    if (n.length < 2) return setStartError('Please enter your full name.');
    if (!EMAIL_RE.test(em)) return setStartError('Please enter a valid email address.');
    if (!studied) return setStartError('Please confirm you have studied the course guide.');
    setName(n);
    setEmail(em);
    setStartError('');
    setStep('quiz');
    window.scrollTo(0, 0);
  };

  const pick = (qi, oi) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[qi] = oi;
      return next;
    });
    setMissing((prev) => prev.filter((i) => i !== qi));
  };

  const submit = async () => {
    const gaps = answers.map((a, i) => (a === null ? i : null)).filter((i) => i !== null);
    if (gaps.length) {
      setMissing(gaps);
      setSubmitError(`You still have ${gaps.length} unanswered question${gaps.length > 1 ? 's' : ''}. They're marked in red.`);
      document.getElementById(`q${gaps[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!window.confirm("Submit your answers? You can't change them after this.")) return;
    setBusy(true);
    setSubmitError('');
    try {
      await saveResult({ name, email, answers: answers.join('') });
      // Remembered on this device so /grade/final can say when it opens.
      const now = Date.now();
      try { localStorage.setItem(submittedKey(email), String(now)); } catch { /* private mode */ }
      setPartTwoAt(new Date(now + FINAL_WAIT_HOURS * 3600 * 1000));
      setStep('done');
      window.scrollTo(0, 0);
    } catch (err) {
      if (err?.code === 'permission-denied') {
        setSubmitError(`An assessment has already been submitted with ${email}. Each student can submit once. If this is a mistake, contact us on WhatsApp.`);
      } else {
        console.error('Assessment submit error:', err);
        setSubmitError('We could not confirm your answers were saved. Check your connection and tap Submit again. Your answers are still here. If it then says you already submitted, it went through.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-16 bg-black text-white min-h-screen">
      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-3">Bitcoin Diploma · Cohort 8</p>
        <h1 className="text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-tight">
          Final <span className="text-yellow-500">assessment</span>
        </h1>
        <p className="text-gray-400 text-base sm:text-lg mt-4">30 questions covering all four modules of the Bitcoin Diploma.</p>

        {step === 'start' && (
          <section className="mt-10 bg-surface border border-line rounded-3xl p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500">Step 1</p>
            <h2 className="text-xl sm:text-2xl font-semibold mt-1">Study the course guide</h2>
            <p className="text-gray-400 mt-3">
              Every question comes from the Bitcoin Diploma student guide by My First Bitcoin. Read it or download it before you start.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={STUDY_GUIDE.read} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors">
                <BookOpen size={18} /> Read online
              </a>
              <a href={STUDY_GUIDE.pdf} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-line text-white font-semibold rounded-xl hover:border-yellow-500 transition-colors">
                <Download size={18} /> Download PDF
              </a>
              <a href={STUDY_GUIDE.epub} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 border border-line text-white font-semibold rounded-xl hover:border-yellow-500 transition-colors">
                <Download size={18} /> EPUB
              </a>
            </div>
            <div className="mt-6 grid sm:grid-cols-2 gap-3">
              {ASSESSMENT_MODULES.map((m, i) => (
                <a key={m.id} href={STUDY_GUIDE.modules[i]} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 p-4 rounded-2xl border border-line hover:border-yellow-500 transition-colors">
                  <span>
                    <span className="block text-xs font-semibold tracking-[0.15em] uppercase text-gray-500">Module {m.id}</span>
                    <span className="block font-medium text-white mt-0.5">{m.title}</span>
                  </span>
                  <ExternalLink size={16} className="flex-none text-gray-500 group-hover:text-yellow-500" />
                </a>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-5">
              Bitcoin Diploma by <a href="https://myfirstbitcoin.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-500">My First Bitcoin</a>,
              {' '}licensed under <a href={STUDY_GUIDE.license} target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-500">CC BY-SA 4.0</a>.
            </p>
          </section>
        )}

        {step === 'start' && (
          <form onSubmit={begin} className="mt-6 bg-surface border border-line rounded-3xl p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500">Step 2</p>
            <h2 className="text-xl sm:text-2xl font-semibold mt-1">Take the assessment</h2>
            <ul className="mt-4 space-y-2 text-gray-300 list-disc pl-5">
              <li>30 multiple-choice questions, one correct answer each.</li>
              <li>Answer every question, then submit once. You can&apos;t retake it.</li>
              <li>Use the same name and email you registered with, so we can match your result.</li>
              <li>Results are shared at graduation.</li>
            </ul>
            <label htmlFor="grade-name" className="block text-sm font-medium mt-8 mb-2">Full name</label>
            <input id="grade-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Ada Okafor"
              className="w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
            <label htmlFor="grade-email" className="block text-sm font-medium mt-5 mb-2">Email you registered with</label>
            <input id="grade-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com"
              className="w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
            <label className="flex items-start gap-3 mt-6 cursor-pointer">
              <input type="checkbox" checked={studied} onChange={(e) => setStudied(e.target.checked)}
                className="mt-1 w-4 h-4 accent-yellow-500" />
              <span className="text-gray-300">I have studied the Bitcoin Diploma student guide and I&apos;m ready to begin.</span>
            </label>
            {startError && <p className="text-red-400 text-sm mt-3">{startError}</p>}
            <button type="submit" className="mt-6 inline-flex items-center px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors">
              Start the assessment
            </button>
          </form>
        )}

        {step === 'quiz' && (
          <div className="mt-8">
            <div className="sticky top-16 z-10 bg-black/95 backdrop-blur py-3 border-b border-line">
              <div className="flex justify-between text-sm font-medium mb-2">
                <span className="truncate pr-4">{name}</span>
                <span className="text-gray-400 whitespace-nowrap">{answered} of {ASSESSMENT_QUESTIONS.length} answered</span>
              </div>
              <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 transition-all" style={{ width: `${(answered / ASSESSMENT_QUESTIONS.length) * 100}%` }} />
              </div>
            </div>

            {ASSESSMENT_MODULES.map((mod) => (
              <div key={mod.id} className="mt-10">
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500">Module {mod.id}</p>
                <h2 className="text-2xl font-semibold mt-1">{mod.title}</h2>
                {ASSESSMENT_QUESTIONS.map((item, qi) => item.m !== mod.id ? null : (
                  <fieldset key={qi} id={`q${qi}`}
                    className={`mt-4 bg-surface border rounded-2xl p-5 ${missing.includes(qi) ? 'border-red-500' : 'border-line'}`}>
                    <legend className="sr-only">Question {qi + 1}</legend>
                    <p className="flex gap-3 font-medium text-lg leading-snug">
                      <span className="flex-none w-8 h-8 rounded-full bg-yellow-500 text-black text-sm font-bold flex items-center justify-center">{qi + 1}</span>
                      <span>{item.q}</span>
                    </p>
                    <div className="mt-4 grid gap-2">
                      {orders[qi].map((oi, pos) => {
                        const selected = answers[qi] === oi;
                        return (
                          <label key={oi}
                            className={`flex gap-3 items-start p-3 rounded-xl border cursor-pointer transition-colors ${selected ? 'border-yellow-500 bg-yellow-500/10' : 'border-line hover:border-gray-500'}`}>
                            <input type="radio" name={`q${qi}`} value={oi} checked={selected} onChange={() => pick(qi, oi)} className="sr-only peer" />
                            <span className={`flex-none w-6 h-6 rounded-full border text-xs font-bold flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-yellow-500 ${selected ? 'bg-yellow-500 border-yellow-500 text-black' : 'border-gray-600 text-gray-400'}`}>
                              {LETTERS[pos]}
                            </span>
                            <span className="text-gray-200">{item.o[oi]}</span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            ))}

            <div className="mt-10">
              {submitError && <p className="text-red-400 text-sm mb-4">{submitError}</p>}
              <button onClick={submit} disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors disabled:opacity-60">
                {busy && <LoaderCircle size={18} className="animate-spin" />}
                Submit my answers
              </button>
              <p className="text-gray-500 text-sm mt-3">Check your answers before submitting. You only get one try.</p>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="mt-10 bg-surface border border-line rounded-3xl p-8 sm:p-10 text-center">
            <CheckCircle2 className="mx-auto text-yellow-500" size={48} />
            <h2 className="text-2xl font-semibold mt-4">Submitted. Well done, {name.split(' ')[0]}!</h2>
            <p className="text-gray-400 mt-3">We&apos;ve received your answers for {email}. Results will be shared at graduation.</p>
            <div className="mt-8 text-left bg-black/40 border border-line rounded-2xl p-5">
              <p className="flex items-center gap-2 text-yellow-500 font-semibold"><Clock size={18} /> One more part: your story</p>
              <p className="text-gray-300 mt-2">
                Take a {FINAL_WAIT_HOURS}-hour break, then answer ten short questions about your time on the course.
                {partTwoAt ? <> It opens at <span className="text-white font-medium">{partTwoAt.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>.</> : null}
              </p>
              <Link href="/grade/final" className="mt-4 inline-flex items-center px-5 py-3 border border-line text-white font-semibold rounded-xl hover:border-yellow-500 transition-colors">
                Go to part 2
              </Link>
              <p className="text-gray-500 text-sm mt-3">Use the same email: {email}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
