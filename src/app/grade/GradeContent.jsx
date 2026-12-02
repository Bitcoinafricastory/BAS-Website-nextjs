'use client';

// /grade: the Bitcoin Diploma graduation steps in one place.
//   start page: how points work, then 1 Study, 2 Quiz, 3 Your story, 4 Certificate
//   quiz: your details, one module per page (Back / Next), review, submit
// Quiz answers are kept on the device while the student works, so a refresh
// or a dropped connection doesn't lose them.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Clock, Download, ExternalLink, LoaderCircle } from 'lucide-react';
import { loadFirestore } from '@/lib/firebase-browser';
import {
  ASSESSMENT_COHORT,
  ASSESSMENT_COLLECTION,
  ASSESSMENT_MODULES,
  ASSESSMENT_QUESTIONS,
  STUDY_GUIDE,
} from '@/lib/assessment';
import { FINAL_WAIT_HOURS, finalDoneKey, submittedKey } from '@/lib/final-survey';
import { GRADUATION, PASS_MARK, POINTS, TOTAL_POINTS } from '@/lib/grading';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const LETTERS = 'ABCD';
const DRAFT_KEY = 'bas-grade-draft';
const LAST_EMAIL_KEY = 'bas-grade-email';
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* private mode */ } },
};
const timeLabel = (d) => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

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

const card = 'bg-surface border border-line rounded-3xl p-6 sm:p-8';
const primaryBtn = 'inline-flex items-center justify-center gap-2 px-6 py-3 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition-colors disabled:opacity-60';
const secondaryBtn = 'inline-flex items-center justify-center gap-2 px-6 py-3 border border-line text-white font-semibold rounded-xl hover:border-yellow-500 transition-colors';
const input = 'w-full px-4 py-3 bg-black border border-line rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500';

function Step({ n, title, status, children }) {
  return (
    <li className={card}>
      <div className="flex items-start gap-4">
        <span className={`flex-none w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${status === 'done' ? 'bg-green-500 text-black' : 'bg-yellow-500 text-black'}`}>
          {status === 'done' ? <Check size={18} /> : n}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold">{title}</h2>
          {children}
        </div>
      </div>
    </li>
  );
}

export default function GradeContent() {
  // start | details | module | review | done
  const [view, setView] = useState('start');
  const [moduleIndex, setModuleIndex] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [detailsError, setDetailsError] = useState('');
  const [studied, setStudied] = useState(false);
  const [answers, setAnswers] = useState(() => Array(ASSESSMENT_QUESTIONS.length).fill(null));
  const [missing, setMissing] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState({ quizAt: null, storyDone: false, draft: false });

  // Shuffle each question's options once per visit, so neighbours see a
  // different order. The stored answer is always the original option index.
  const orders = useMemo(() => ASSESSMENT_QUESTIONS.map((q) => shuffled(q.o.length)), []);
  const answered = answers.filter((a) => a !== null).length;
  const mod = ASSESSMENT_MODULES[moduleIndex];
  const moduleQuestions = ASSESSMENT_QUESTIONS.map((q, i) => ({ ...q, i })).filter((q) => q.m === mod?.id);

  // What this device already knows: a quiz in progress, or steps already done.
  useEffect(() => {
    const t = setTimeout(() => {
      let draft = null;
      try { draft = JSON.parse(store.get(DRAFT_KEY) || 'null'); } catch { draft = null; }
      const last = store.get(LAST_EMAIL_KEY) || '';
      if (draft?.email) {
        setName(draft.name || '');
        setEmail(draft.email);
        if (Array.isArray(draft.answers) && draft.answers.length === ASSESSMENT_QUESTIONS.length) setAnswers(draft.answers);
      } else if (last) {
        setEmail(last);
      }
      const who = draft?.email || last;
      setProgress({
        quizAt: who ? Number(store.get(submittedKey(who))) || null : null,
        storyDone: who ? store.get(finalDoneKey(who)) === '1' : false,
        draft: Boolean(draft?.email),
      });
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // Keep the quiz on this device while it's in progress.
  useEffect(() => {
    if (view === 'module' || view === 'review') store.set(DRAFT_KEY, JSON.stringify({ name, email, answers }));
  }, [view, name, email, answers]);

  const go = (next, index = moduleIndex) => {
    setModuleIndex(index);
    setView(next);
    setMissing([]);
    setSubmitError('');
    window.scrollTo(0, 0);
  };

  const begin = (e) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim().toLowerCase();
    if (n.length < 2) return setDetailsError('Please enter your full name.');
    if (!EMAIL_RE.test(em)) return setDetailsError('Please enter a valid email address.');
    if (!studied) return setDetailsError('Please confirm you have studied the course guide.');
    setName(n);
    setEmail(em);
    setDetailsError('');
    store.set(LAST_EMAIL_KEY, em);
    go('module', 0);
  };

  const pick = (qi, oi) => {
    setAnswers((prev) => prev.map((a, j) => (j === qi ? oi : a)));
    setMissing((prev) => prev.filter((i) => i !== qi));
  };

  const next = () => {
    const gaps = moduleQuestions.filter((q) => answers[q.i] === null).map((q) => q.i);
    if (gaps.length) {
      setMissing(gaps);
      setSubmitError(`Answer ${gaps.length === 1 ? 'the question' : `all ${gaps.length} questions`} marked in red to continue.`);
      document.getElementById(`q${gaps[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (moduleIndex < ASSESSMENT_MODULES.length - 1) go('module', moduleIndex + 1);
    else go('review');
  };

  const submit = async () => {
    if (answers.some((a) => a === null)) return setSubmitError('Some questions are unanswered. Go back and answer them first.');
    setBusy(true);
    setSubmitError('');
    try {
      await saveResult({ name, email, answers: answers.join('') });
      const now = Date.now();
      store.set(submittedKey(email), String(now));
      store.remove(DRAFT_KEY);
      setProgress((p) => ({ ...p, quizAt: now, draft: false }));
      go('done');
    } catch (err) {
      if (err?.code === 'permission-denied') {
        setSubmitError(`A quiz has already been submitted with ${email}. Each student can submit once. If this is a mistake, contact us on WhatsApp.`);
      } else {
        console.error('Assessment submit error:', err);
        setSubmitError("We couldn't confirm your answers were saved. Check your connection and tap Submit again. Your answers are kept on this phone.");
      }
    } finally {
      setBusy(false);
    }
  };

  const storyOpens = progress.quizAt ? new Date(progress.quizAt + FINAL_WAIT_HOURS * 3600 * 1000) : null;

  return (
    <div className="pt-16 bg-black text-white min-h-screen">
      <section className="max-w-3xl mx-auto px-5 sm:px-6 py-10 sm:py-16">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-yellow-500 mb-3">Bitcoin Diploma · Cohort 8</p>

        {view === 'start' && (
          <>
            <h1 className="text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-tight">Graduation</h1>
            <p className="text-gray-400 text-base sm:text-lg mt-4">Four steps to your Bitcoin Diploma certificate.</p>

            <div className={`${card} mt-8`}>
              <h2 className="text-xl font-semibold">How points work</h2>
              <ul className="mt-4 divide-y divide-line">
                {POINTS.map((p) => (
                  <li key={p.key} className="flex items-center justify-between gap-4 py-3">
                    <span>
                      <span className="block font-medium">{p.label}</span>
                      <span className="block text-sm text-gray-400">{p.how}</span>
                    </span>
                    <span className="text-lg font-semibold text-yellow-500 whitespace-nowrap">{p.points}</span>
                  </li>
                ))}
                <li className="flex items-center justify-between gap-4 pt-3">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-semibold whitespace-nowrap">{TOTAL_POINTS}</span>
                </li>
              </ul>
              <p className="text-gray-300 mt-4">You need <span className="text-white font-semibold">{PASS_MARK} points</span> to graduate. Results are shared at graduation.</p>
            </div>

            <ol className="mt-6 space-y-4">
              <Step n={1} title="Study the course guide" status={progress.quizAt ? 'done' : ''}>
                <p className="text-gray-400 mt-1">The quiz comes from the Bitcoin Diploma student guide by My First Bitcoin.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={STUDY_GUIDE.read} target="_blank" rel="noopener noreferrer" className={secondaryBtn}><BookOpen size={18} /> Read online</a>
                  <a href={STUDY_GUIDE.pdf} target="_blank" rel="noopener noreferrer" className={secondaryBtn}><Download size={18} /> PDF</a>
                </div>
                <details className="mt-4 text-sm text-gray-400">
                  <summary className="cursor-pointer hover:text-white">Each module, and other formats</summary>
                  <div className="mt-3 grid sm:grid-cols-2 gap-2">
                    {ASSESSMENT_MODULES.map((m, i) => (
                      <a key={m.id} href={STUDY_GUIDE.modules[i]} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 p-3 rounded-xl border border-line hover:border-yellow-500">
                        <span>Module {m.id}: {m.title}</span><ExternalLink size={14} className="flex-none" />
                      </a>
                    ))}
                    <a href={STUDY_GUIDE.epub} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 p-3 rounded-xl border border-line hover:border-yellow-500">
                      <span>EPUB (e-reader)</span><Download size={14} className="flex-none" />
                    </a>
                  </div>
                  <p className="mt-3">Bitcoin Diploma by <a href="https://myfirstbitcoin.org" target="_blank" rel="noopener noreferrer" className="underline">My First Bitcoin</a>, licensed under <a href={STUDY_GUIDE.license} target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a>.</p>
                </details>
              </Step>

              <Step n={2} title="Take the final quiz" status={progress.quizAt ? 'done' : ''}>
                {progress.quizAt ? (
                  <p className="text-gray-400 mt-1">Submitted. Thank you!</p>
                ) : (
                  <>
                    <p className="text-gray-400 mt-1">30 questions in 4 short parts, one per module. About 30 minutes. One try.</p>
                    <button type="button" onClick={() => go('details')} className={`${primaryBtn} mt-4`}>
                      {progress.draft ? 'Continue the quiz' : 'Start the quiz'} <ArrowRight size={18} />
                    </button>
                  </>
                )}
              </Step>

              <Step n={3} title="Tell us your story" status={progress.storyDone ? 'done' : ''}>
                {progress.storyDone ? (
                  <p className="text-gray-400 mt-1">Sent. Thank you!</p>
                ) : (
                  <>
                    <p className="text-gray-400 mt-1">
                      Ten questions about your time on the course. Opens {FINAL_WAIT_HOURS} hours after you submit the quiz
                      {storyOpens ? <>: <span className="text-white">{timeLabel(storyOpens)}</span></> : null}.
                    </p>
                    <Link href="/grade/final" className={`${secondaryBtn} mt-4`}>Go to your story</Link>
                  </>
                )}
              </Step>

              <Step n={4} title="Get your certificate">
                <p className="text-gray-400 mt-1">Released at graduation, {GRADUATION}, to students who passed.</p>
                <Link href="/grade/certificate" className={`${secondaryBtn} mt-4`}>Certificate page</Link>
              </Step>
            </ol>
          </>
        )}

        {view === 'details' && (
          <form onSubmit={begin} className={`${card} mt-2`}>
            <button type="button" onClick={() => go('start')} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-white"><ArrowLeft size={16} /> Back</button>
            <h1 className="text-2xl sm:text-3xl font-semibold mt-4">Before you start</h1>
            <ul className="mt-4 space-y-2 text-gray-300 list-disc pl-5">
              <li>30 questions, one correct answer each. 1 point per correct answer.</li>
              <li>4 parts, one per module. You can go back and change answers before you submit.</li>
              <li>Submit once. You can&apos;t retake it.</li>
            </ul>
            <label htmlFor="grade-name" className="block text-sm font-medium mt-6 mb-2">Full name</label>
            <input id="grade-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Ada Okafor" className={input} />
            <label htmlFor="grade-email" className="block text-sm font-medium mt-5 mb-2">Email you registered with</label>
            <input id="grade-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className={input} />
            <label className="flex items-start gap-3 mt-6 cursor-pointer">
              <input type="checkbox" checked={studied} onChange={(e) => setStudied(e.target.checked)} className="mt-1 w-4 h-4 accent-yellow-500" />
              <span className="text-gray-300">I have studied the Bitcoin Diploma student guide.</span>
            </label>
            {detailsError && <p className="text-red-400 text-sm mt-3">{detailsError}</p>}
            <button type="submit" className={`${primaryBtn} mt-6 w-full sm:w-auto`}>{answered ? 'Continue' : 'Start'} <ArrowRight size={18} /></button>
          </form>
        )}

        {view === 'module' && mod && (
          <div>
            <div className="sticky top-16 z-10 -mx-5 sm:mx-0 px-5 sm:px-0 bg-black/95 backdrop-blur py-3 border-b border-line">
              <div className="flex justify-between text-sm font-medium mb-2">
                <span>Part {moduleIndex + 1} of {ASSESSMENT_MODULES.length}</span>
                <span className="text-gray-400">{answered} of {ASSESSMENT_QUESTIONS.length} answered</span>
              </div>
              <div className="h-2 bg-surface-2 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 transition-all" style={{ width: `${(answered / ASSESSMENT_QUESTIONS.length) * 100}%` }} />
              </div>
            </div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gray-500 mt-8">Module {mod.id}</p>
            <h1 className="text-2xl sm:text-3xl font-semibold mt-1">{mod.title}</h1>

            {moduleQuestions.map((item) => (
              <fieldset key={item.i} id={`q${item.i}`} className={`mt-4 bg-surface border rounded-2xl p-5 ${missing.includes(item.i) ? 'border-red-500' : 'border-line'}`}>
                <legend className="sr-only">Question {item.i + 1}</legend>
                <p className="flex gap-3 font-medium text-lg leading-snug">
                  <span className="flex-none text-yellow-500">{item.i + 1}.</span>
                  <span>{item.q}</span>
                </p>
                <div className="mt-4 grid gap-2">
                  {orders[item.i].map((oi, pos) => {
                    const selected = answers[item.i] === oi;
                    return (
                      <label key={oi} className={`flex gap-3 items-start p-3 rounded-xl border cursor-pointer transition-colors ${selected ? 'border-yellow-500 bg-yellow-500/10' : 'border-line hover:border-gray-500'}`}>
                        <input type="radio" name={`q${item.i}`} value={oi} checked={selected} onChange={() => pick(item.i, oi)} className="sr-only peer" />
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

            {submitError && <p className="text-red-400 text-sm mt-6">{submitError}</p>}
            <div className="mt-8 flex gap-3">
              <button type="button" onClick={() => (moduleIndex ? go('module', moduleIndex - 1) : go('details'))} className={secondaryBtn}><ArrowLeft size={18} /> Back</button>
              <button type="button" onClick={next} className={`${primaryBtn} flex-1 sm:flex-none`}>
                {moduleIndex < ASSESSMENT_MODULES.length - 1 ? 'Next' : 'Review answers'} <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {view === 'review' && (
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold">Review your answers</h1>
            <p className="text-gray-400 mt-2">Check them, then submit. You can&apos;t change them after.</p>
            {ASSESSMENT_MODULES.map((m, mi) => (
              <div key={m.id} className={`${card} mt-6`}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold">Module {m.id}: {m.title}</h2>
                  <button type="button" onClick={() => go('module', mi)} className="text-sm text-yellow-500 hover:underline whitespace-nowrap">Change</button>
                </div>
                <ol className="mt-3 space-y-3">
                  {ASSESSMENT_QUESTIONS.map((q, i) => q.m !== m.id ? null : (
                    <li key={i} className="text-sm">
                      <p className="text-gray-400">{i + 1}. {q.q}</p>
                      <p className="text-white mt-0.5">{answers[i] === null ? <span className="text-red-400">Not answered</span> : q.o[answers[i]]}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
            {submitError && <p className="text-red-400 text-sm mt-6">{submitError}</p>}
            <div className="mt-8 flex gap-3">
              <button type="button" onClick={() => go('module', ASSESSMENT_MODULES.length - 1)} className={secondaryBtn}><ArrowLeft size={18} /> Back</button>
              <button type="button" onClick={submit} disabled={busy} className={`${primaryBtn} flex-1 sm:flex-none`}>
                {busy && <LoaderCircle size={18} className="animate-spin" />} Submit quiz
              </button>
            </div>
          </div>
        )}

        {view === 'done' && (
          <div className={`${card} text-center`}>
            <CheckCircle2 className="mx-auto text-yellow-500" size={48} />
            <h1 className="text-2xl font-semibold mt-4">Quiz submitted. Well done, {name.split(' ')[0]}!</h1>
            <p className="text-gray-400 mt-3">Your results are shared at graduation.</p>
            <div className="mt-8 text-left bg-black/40 border border-line rounded-2xl p-5">
              <p className="flex items-center gap-2 text-yellow-500 font-semibold"><Clock size={18} /> Next: tell us your story</p>
              <p className="text-gray-300 mt-2">
                Take a {FINAL_WAIT_HOURS}-hour break. It opens at <span className="text-white font-medium">{storyOpens ? timeLabel(storyOpens) : `${FINAL_WAIT_HOURS} hours from now`}</span>, using the same email ({email}).
              </p>
              <button type="button" onClick={() => go('start')} className={`${secondaryBtn} mt-4`}>Back to the steps</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
