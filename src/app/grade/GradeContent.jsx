'use client';

// /grade: the Bitcoin Diploma graduation steps in one place.
//   start page: how points work, then 1 Study, 2 Quiz, 3 Your story, 4 Certificate
//   quiz: your details, one module per page (Back / Next), review, submit
// Quiz answers are kept on the device while the student works, so a refresh
// or a dropped connection doesn't lose them.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Clock, Download, ExternalLink, LoaderCircle } from 'lucide-react';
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
// Remembered so part 2 can fill in the name and email for the student.
const LAST_NAME_KEY = 'bas-grade-name';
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
    store.set(LAST_NAME_KEY, n);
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
  const storyOpen = Boolean(storyOpens && storyOpens <= new Date());
  // The one step the student is on: 2 quiz, 3 story, 4 certificate.
  const current = !progress.quizAt ? 2 : !progress.storyDone ? 3 : 4;

  const steps = [
    {
      n: 1,
      title: 'Study the course guide',
      done: Boolean(progress.quizAt),
      text: 'The quiz comes from the Bitcoin Diploma student guide by My First Bitcoin.',
    },
    {
      n: 2,
      title: 'Take the final quiz',
      done: Boolean(progress.quizAt),
      text: progress.quizAt ? 'Submitted.' : '30 questions in 4 short parts. About 30 minutes. One try.',
    },
    {
      n: 3,
      title: 'Tell us your story',
      done: progress.storyDone,
      text: progress.storyDone
        ? 'Sent.'
        : storyOpens && !storyOpen
          ? `Opens ${timeLabel(storyOpens)}.`
          : `Ten questions about your time on the course. Opens ${FINAL_WAIT_HOURS} hours after the quiz.`,
    },
    {
      n: 4,
      title: 'Get your certificate',
      done: false,
      text: `Released at graduation, ${GRADUATION}, to students who passed.`,
    },
  ];

  let heroAction = null;
  if (current === 2) {
    heroAction = (
      <button type="button" onClick={() => go('details')} className="nl-btn w-full sm:w-auto">
        {progress.draft ? 'Continue the quiz' : 'Start the quiz'} <ArrowRight size={18} />
      </button>
    );
  } else if (current === 3 && storyOpen) {
    heroAction = <Link href="/grade/final" className="nl-btn w-full sm:w-auto">Tell us your story <ArrowRight size={18} /></Link>;
  } else if (current === 3) {
    heroAction = (
      <p className="flex items-center gap-2 font-medium"><Clock size={18} className="text-[var(--nl-y)]" /> Your story opens {timeLabel(storyOpens)}</p>
    );
  } else {
    heroAction = <Link href="/grade/certificate" className="nl-btn w-full sm:w-auto">Find your certificate <ArrowRight size={18} /></Link>;
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-12">
      {view === 'start' && (
        <>
          <div className="nl-hero p-6 sm:p-10">
            <h1 className="nl-h1">Graduation</h1>
            <p className="nl-sub mt-3 sm:text-lg max-w-xl">Bitcoin Diploma, Cohort 8. Four steps to your certificate, ready on {GRADUATION}.</p>
            <div className="mt-7">{heroAction}</div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-start">
            <ol className="nl-card nl-divide px-5 sm:px-7" aria-label="Steps">
              {steps.map((s) => (
                <li key={s.n} className="flex gap-4 py-5">
                  <span className={`nl-num ${s.done ? 'done' : s.n === current ? 'now' : ''}`} aria-hidden="true">
                    {s.done ? <Check size={16} /> : s.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[17px] leading-snug">
                      {s.title}
                      {s.done && <span className="sr-only"> (done)</span>}
                    </h2>
                    <p className="nl-mute text-[15px] mt-1">{s.text}</p>
                    {s.n === 1 && (
                      <>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <a href={STUDY_GUIDE.read} target="_blank" rel="noopener noreferrer" className="nl-btn2 nl-sm"><BookOpen size={16} /> Read online</a>
                          <a href={STUDY_GUIDE.pdf} target="_blank" rel="noopener noreferrer" className="nl-btn2 nl-sm"><Download size={16} /> PDF</a>
                        </div>
                        <details className="nl-more mt-2 text-sm">
                          <summary className="nl-link cursor-pointer list-none [&::-webkit-details-marker]:hidden"><ChevronDown size={16} className="nl-chev" /> Each module and the EPUB</summary>
                          <div className="mt-1 grid sm:grid-cols-2 gap-2">
                            {ASSESSMENT_MODULES.map((m, i) => (
                              <a key={m.id} href={STUDY_GUIDE.modules[i]} target="_blank" rel="noopener noreferrer"
                                className="nl-opt items-center justify-between !py-3">
                                <span>Module {m.id}: {m.title}</span><ExternalLink size={14} className="flex-none nl-mute" />
                              </a>
                            ))}
                            <a href={STUDY_GUIDE.epub} target="_blank" rel="noopener noreferrer" className="nl-opt items-center justify-between !py-3">
                              <span>EPUB (e-reader)</span><Download size={14} className="flex-none nl-mute" />
                            </a>
                          </div>
                          <p className="nl-mute mt-3">Bitcoin Diploma by <a href="https://myfirstbitcoin.org" target="_blank" rel="noopener noreferrer" className="underline">My First Bitcoin</a>, licensed under <a href={STUDY_GUIDE.license} target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a>.</p>
                        </details>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="nl-card p-5 sm:p-7">
              <h2 className="text-[17px]">How points work</h2>
              <ul className="nl-divide mt-2">
                {POINTS.map((p) => (
                  <li key={p.key} className="flex items-center justify-between gap-4 py-3">
                    <span>
                      <span className="block font-medium">{p.label}</span>
                      <span className="block text-sm nl-mute">{p.how}</span>
                    </span>
                    <span className="text-lg font-semibold whitespace-nowrap">{p.points}</span>
                  </li>
                ))}
                <li className="flex items-center justify-between gap-4 py-3">
                  <span className="font-semibold">Total</span>
                  <span className="text-lg font-semibold whitespace-nowrap">{TOTAL_POINTS}</span>
                </li>
              </ul>
              <p className="nl-soft px-4 py-3 mt-2 text-[15px]">You need <b>{PASS_MARK} points</b> to graduate. Results are shared at graduation.</p>
            </div>
          </div>
        </>
      )}

      {view === 'details' && (
        <form onSubmit={begin} className="max-w-xl mx-auto">
          <button type="button" onClick={() => go('start')} className="nl-link"><ArrowLeft size={18} /> All steps</button>
          <div className="nl-card p-5 sm:p-8 mt-2">
            <h1 className="text-2xl sm:text-3xl">Before you start</h1>
            <ul className="mt-4 space-y-2 nl-text2 list-disc pl-5">
              <li>30 questions, 1 point for each correct answer.</li>
              <li>4 parts, one per module. You can go back and change answers.</li>
              <li>Submit once. You can&apos;t retake it.</li>
            </ul>
            <label htmlFor="grade-name" className="nl-label mt-7">Full name</label>
            <input id="grade-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="e.g. Ada Okafor" className="nl-input" />
            <label htmlFor="grade-email" className="nl-label mt-5">Email you registered with</label>
            <input id="grade-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className="nl-input" />
            <label className="flex items-start gap-3 mt-6 cursor-pointer">
              <input type="checkbox" checked={studied} onChange={(e) => setStudied(e.target.checked)} className="mt-0.5 w-5 h-5 flex-none accent-[var(--nl-y)]" />
              <span className="nl-text2">I have studied the Bitcoin Diploma student guide.</span>
            </label>
            {detailsError && <p className="nl-errbox mt-4" role="alert">{detailsError}</p>}
            <button type="submit" className="nl-btn mt-6 w-full sm:w-auto">{answered ? 'Continue' : 'Start the quiz'} <ArrowRight size={18} /></button>
          </div>
        </form>
      )}

      {view === 'module' && mod && (
        <div className="max-w-3xl mx-auto">
          <div className="nl-sticky sticky top-16 z-10 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3">
            <div className="flex justify-between text-sm font-medium mb-2">
              <span>Part {moduleIndex + 1} of {ASSESSMENT_MODULES.length}</span>
              <span className="nl-mute">{answered} of {ASSESSMENT_QUESTIONS.length} answered</span>
            </div>
            <div className="nl-bar"><i style={{ width: `${(answered / ASSESSMENT_QUESTIONS.length) * 100}%` }} /></div>
          </div>
          <h1 className="text-2xl sm:text-3xl mt-6">Module {mod.id}: {mod.title}</h1>

          {moduleQuestions.map((item) => (
            <fieldset key={item.i} id={`q${item.i}`} className={`nl-card p-5 sm:p-6 mt-4 ${missing.includes(item.i) ? 'nl-bad-ring' : ''}`}>
              <legend className="sr-only">Question {item.i + 1}</legend>
              <p className="flex gap-3 font-semibold text-[17px] leading-snug">
                <span className="flex-none nl-mute">{item.i + 1}.</span>
                <span>{item.q}</span>
              </p>
              {missing.includes(item.i) && <p className="nl-err text-sm mt-2">Choose an answer.</p>}
              <div className="mt-4 grid gap-2">
                {orders[item.i].map((oi, pos) => {
                  const selected = answers[item.i] === oi;
                  return (
                    <label key={oi} className={`nl-opt ${selected ? 'on' : ''}`}>
                      <input type="radio" name={`q${item.i}`} value={oi} checked={selected} onChange={() => pick(item.i, oi)} className="sr-only" />
                      <span className="nl-dot" aria-hidden="true">{LETTERS[pos]}</span>
                      <span className="pt-0.5">{item.o[oi]}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

          {submitError && <p className="nl-errbox mt-6" role="alert">{submitError}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => (moduleIndex ? go('module', moduleIndex - 1) : go('details'))} className="nl-btn2"><ArrowLeft size={18} /> Back</button>
            <button type="button" onClick={next} className="nl-btn flex-1 sm:flex-none">
              {moduleIndex < ASSESSMENT_MODULES.length - 1 ? 'Next' : 'Review answers'} <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {view === 'review' && (
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl sm:text-3xl">Review your answers</h1>
          <p className="nl-sub mt-2">Check them, then submit. You can&apos;t change them after.</p>
          {ASSESSMENT_MODULES.map((m, mi) => (
            <div key={m.id} className="nl-card p-5 sm:p-6 mt-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[17px]">Module {m.id}: {m.title}</h2>
                <button type="button" onClick={() => go('module', mi)} className="nl-btn2 nl-sm">Change</button>
              </div>
              <ol className="nl-divide mt-3">
                {ASSESSMENT_QUESTIONS.map((q, i) => q.m !== m.id ? null : (
                  <li key={i} className="py-3 text-[15px]">
                    <p className="nl-mute">{i + 1}. {q.q}</p>
                    <p className="font-medium mt-0.5">{answers[i] === null ? <span className="nl-err">Not answered</span> : q.o[answers[i]]}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
          {submitError && <p className="nl-errbox mt-6" role="alert">{submitError}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => go('module', ASSESSMENT_MODULES.length - 1)} className="nl-btn2"><ArrowLeft size={18} /> Back</button>
            <button type="button" onClick={submit} disabled={busy} className="nl-btn flex-1 sm:flex-none">
              {busy && <LoaderCircle size={18} className="animate-spin" />} Submit quiz
            </button>
          </div>
        </div>
      )}

      {view === 'done' && (
        <div className="max-w-xl mx-auto nl-card p-6 sm:p-8">
          <span className="nl-num now !w-12 !h-12"><Check size={24} /></span>
          <h1 className="text-2xl sm:text-3xl mt-5">Quiz submitted. Well done, {name.split(' ')[0]}!</h1>
          <p className="nl-sub mt-2">Your results are shared at graduation.</p>
          <div className="nl-soft p-5 mt-6">
            <h2 className="text-[17px]">Next: tell us your story</h2>
            <p className="nl-text2 mt-1">
              Take a {FINAL_WAIT_HOURS}-hour break. It opens at <b>{storyOpens ? timeLabel(storyOpens) : `${FINAL_WAIT_HOURS} hours from now`}</b>. Use the same email ({email}).
            </p>
          </div>
          <button type="button" onClick={() => go('start')} className="nl-btn2 mt-6 w-full sm:w-auto">Back to the steps</button>
        </div>
      )}
    </section>
  );
}
