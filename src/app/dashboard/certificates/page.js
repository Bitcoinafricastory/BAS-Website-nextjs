'use client';

// Bitcoin Diploma certificates. The owner enters attendance and registration,
// the page adds up the points (src/lib/grading.js), the owner approves, then
// Issue. The total only helps: approving is the owner's call. Nothing is
// downloadable until Issue.

import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore';
import { Award, CheckCircle2, Download, LoaderCircle, Search } from 'lucide-react';
import { ASSESSMENT_COHORT, ASSESSMENT_COLLECTION } from '@/lib/assessment';
import { scoreAssessment } from '@/lib/assessment-key';
import { SURVEY_COLLECTION } from '@/lib/final-survey';
import { PASS_MARK, TOTAL_POINTS, gradeStudent } from '@/lib/grading';
import {
  CERT_APPROVALS,
  CERT_LOOKUP,
  CERT_SETTINGS,
  CERTIFICATES,
  DEFAULT_NEXT_NUMBER,
  PROGRAMME,
  downloadCertificate,
  formatIssued,
  formatNumber,
} from '@/lib/certificates';

const useCollection = (name) => {
  const [docs, setDocs] = useState(null);
  useEffect(() => onSnapshot(
    collection(db, name),
    (snap) => setDocs(Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]))),
    (err) => { console.error(name, err); setDocs({}); },
  ), [name]);
  return docs;
};

export default function CertificatesPage() {
  const results = useCollection(ASSESSMENT_COLLECTION);
  const surveys = useCollection(SURVEY_COLLECTION);
  const approvals = useCollection(CERT_APPROVALS);
  const issued = useCollection(CERT_LOOKUP);
  const [settings, setSettings] = useState(null);
  const [search, setSearch] = useState('');
  const [names, setNames] = useState({});
  const [nextInput, setNextInput] = useState('');
  const [classesInput, setClassesInput] = useState('');
  const [attendedInput, setAttendedInput] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => onSnapshot(
    doc(db, CERT_SETTINGS, ASSESSMENT_COHORT),
    (snap) => setSettings(snap.exists() ? snap.data() : {}),
    (err) => { console.error(err); setSettings({}); },
  ), []);

  const loading = !results || !surveys || !approvals || !issued || !settings;
  const nextNumber = Number(settings?.nextNumber) || DEFAULT_NEXT_NUMBER;
  const classesHeld = Number(settings?.classesHeld) || 0;

  const rows = useMemo(() => {
    if (loading) return [];
    return Object.entries(results)
      .filter(([, r]) => r.cohort === ASSESSMENT_COHORT)
      .map(([id, r]) => {
        const a = approvals[id] || {};
        const score = scoreAssessment(r.answers || '');
        const registered = a.registered !== false; // everyone who took the quiz, unless you untick it
        const attended = Number(a.attended) || 0;
        const partTwo = Boolean(surveys[id]);
        return {
          id,
          email: r.email,
          studentName: r.name,
          score,
          partTwo,
          registered,
          attended,
          grade: gradeStudent({ attended, classesHeld, quizCorrect: score.total, quizOf: score.of, registered, storyDone: partTwo }),
          approved: a.approved === true,
          printedName: a.name || r.name,
          issued: issued[id] || null,
        };
      })
      .sort((a, b) => b.grade.total - a.grade.total || a.studentName.localeCompare(b.studentName));
  }, [loading, results, surveys, approvals, issued, classesHeld]);

  const shown = useMemo(() => {
    const s = search.trim().toLowerCase();
    return s ? rows.filter((r) => `${r.studentName} ${r.email}`.toLowerCase().includes(s)) : rows;
  }, [rows, search]);

  const waiting = rows.filter((r) => r.approved && !r.issued);

  const setApproval = (row, patch) =>
    setDoc(doc(db, CERT_APPROVALS, row.id), {
      approved: row.approved,
      name: row.printedName,
      registered: row.registered,
      attended: row.attended,
      updatedAt: serverTimestamp(),
      ...patch,
    }, { merge: true }).catch((err) => { console.error(err); setMessage("Couldn't save that change. Try again."); });

  const saveName = (row) => {
    const name = (names[row.id] ?? row.printedName).trim();
    if (name.length >= 2 && name !== row.printedName) setApproval(row, { name });
  };

  const saveAttended = (row) => {
    const raw = attendedInput[row.id];
    if (raw === undefined) return;
    const n = Math.max(0, Math.min(Number(raw) || 0, classesHeld || 99));
    setAttendedInput((p) => { const next = { ...p }; delete next[row.id]; return next; });
    if (n !== row.attended) setApproval(row, { attended: n });
  };

  const saveClassesHeld = async () => {
    const n = Number(classesInput);
    if (!Number.isInteger(n) || n < 1) return setMessage('Classes held must be a whole number, e.g. 8.');
    await setDoc(doc(db, CERT_SETTINGS, ASSESSMENT_COHORT), { classesHeld: n }, { merge: true });
    setClassesInput('');
    setMessage(`Attendance is now out of ${n} classes.`);
  };

  const passedNotApproved = rows.filter((r) => r.grade.passed && !r.approved && !r.issued);
  const approvePassed = async () => {
    if (!passedNotApproved.length) return;
    if (!window.confirm(`Approve the ${passedNotApproved.length} student${passedNotApproved.length > 1 ? 's' : ''} with ${PASS_MARK} points or more? You can untick anyone afterwards.`)) return;
    await Promise.all(passedNotApproved.map((r) => setApproval(r, { approved: true })));
    setMessage(`Approved ${passedNotApproved.length}. Nothing is issued until you press Issue certificates.`);
  };

  const saveNextNumber = async () => {
    const n = Number(nextInput);
    if (!Number.isInteger(n) || n < 1) return setMessage('The next number must be a whole number, e.g. 75.');
    await setDoc(doc(db, CERT_SETTINGS, ASSESSMENT_COHORT), { nextNumber: n }, { merge: true });
    setNextInput('');
    setMessage(`Next certificate will be ${formatNumber(n)}.`);
  };

  // Gives every approved student who doesn't have one yet the next number, in
  // one transaction, so numbers are never used twice.
  const issue = async () => {
    if (!waiting.length) return;
    const first = formatNumber(nextNumber);
    const last = formatNumber(nextNumber + waiting.length - 1);
    if (!window.confirm(`Issue ${waiting.length} certificate${waiting.length > 1 ? 's' : ''} (${first}${waiting.length > 1 ? ` to ${last}` : ''})? Students can download them straight away, and the names can't be changed after this.`)) return;
    setBusy(true);
    setMessage('');
    try {
      const count = await runTransaction(db, async (tx) => {
        const settingsRef = doc(db, CERT_SETTINGS, ASSESSMENT_COHORT);
        const snap = await tx.get(settingsRef);
        const lookups = await Promise.all(waiting.map((r) => tx.get(doc(db, CERT_LOOKUP, r.id))));
        let n = Number(snap.data()?.nextNumber) || DEFAULT_NEXT_NUMBER;
        let made = 0;
        waiting.forEach((r, i) => {
          if (lookups[i].exists()) return; // issued meanwhile
          const number = formatNumber(n);
          const record = { number, name: r.printedName, cohort: ASSESSMENT_COHORT, programme: PROGRAMME, issuedAt: serverTimestamp() };
          tx.set(doc(db, CERTIFICATES, number), record);
          tx.set(doc(db, CERT_LOOKUP, r.id), record);
          n += 1;
          made += 1;
        });
        tx.set(settingsRef, { nextNumber: n }, { merge: true });
        return made;
      });
      setMessage(`Issued ${count} certificate${count === 1 ? '' : 's'}. Students can download them at bitcoinafricastory.com/grade/certificate.`);
    } catch (err) {
      console.error(err);
      setMessage("Couldn't issue the certificates. Nothing was changed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const preview = (row) => downloadCertificate({
    name: row.issued?.name || row.printedName,
    number: row.issued?.number || 'BAS-PREVIEW',
    issued: formatIssued(row.issued?.issuedAt?.toDate?.() || new Date()),
  }).catch((err) => { console.error(err); setMessage("Couldn't make the certificate file."); });

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Certificates</h1>
          <p className="text-gray-400 text-sm mt-1">
            {rows.length} took the assessment · {rows.filter((r) => r.approved).length} approved · {rows.filter((r) => r.issued).length} issued
          </p>
        </div>
        <button onClick={issue} disabled={busy || waiting.length === 0}
          className="inline-flex items-center gap-2 px-5 py-3 bg-yellow-500 text-black font-medium rounded-xl hover:bg-yellow-400 transition-colors self-start disabled:opacity-50">
          {busy ? <LoaderCircle size={18} className="animate-spin" /> : <Award size={18} />}
          Issue certificates{waiting.length ? ` (${waiting.length})` : ''}
        </button>
      </div>

      <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-4 mb-6 text-sm text-gray-300 space-y-3">
        <p>
          Points: attendance 50, quiz 30, registration 10, your story 10. Pass mark {PASS_MARK} of {TOTAL_POINTS}.
          Enter each student&apos;s classes attended, approve who earned a certificate, then press <span className="text-white font-medium">Issue certificates</span>.
          Until then, nobody can download one.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span>Classes held: <span className={`font-semibold ${classesHeld ? 'text-white' : 'text-red-400'}`}>{classesHeld || 'not set'}</span></span>
          <input value={classesInput} onChange={(e) => setClassesInput(e.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="e.g. 8"
            className="w-24 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
          <button onClick={saveClassesHeld} disabled={!classesInput} className="px-3 py-1.5 border border-gray-700 rounded-lg hover:border-yellow-500 disabled:opacity-50">Save</button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span>Next number: <span className="text-white font-semibold">{formatNumber(nextNumber)}</span></span>
          <input value={nextInput} onChange={(e) => setNextInput(e.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="Change, e.g. 75"
            className="w-36 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
          <button onClick={saveNextNumber} disabled={!nextInput} className="px-3 py-1.5 border border-gray-700 rounded-lg hover:border-yellow-500 disabled:opacity-50">Save</button>
        </div>
      </div>

      {message && <p className="text-yellow-500 text-sm mb-4">{message}</p>}

      {passedNotApproved.length > 0 && (
        <button onClick={approvePassed} className="mb-4 inline-flex items-center gap-2 px-4 py-2 border border-gray-700 rounded-lg text-sm hover:border-yellow-500">
          <CheckCircle2 size={16} /> Approve everyone who passed ({passedNotApproved.length})
        </button>
      )}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…"
          className="w-full pl-10 pr-4 py-2.5 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><LoaderCircle className="animate-spin text-yellow-500" size={28} /></div>
      ) : shown.length === 0 ? (
        <div className="text-center py-20 bg-[#0A0A0A] border border-gray-800 rounded-2xl"><p className="text-gray-400">No students yet.</p></div>
      ) : (
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-800">
                <th className="p-4 font-medium">Approve</th>
                <th className="p-4 font-medium">Name on certificate</th>
                <th className="p-4 font-medium whitespace-nowrap">Attended</th>
                <th className="p-4 font-medium whitespace-nowrap">Registered</th>
                <th className="p-4 font-medium whitespace-nowrap">Quiz /30</th>
                <th className="p-4 font-medium whitespace-nowrap">Story /10</th>
                <th className="p-4 font-medium whitespace-nowrap">Total /{TOTAL_POINTS}</th>
                <th className="p-4 font-medium">Certificate</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-b border-gray-800 last:border-0 align-top">
                  <td className="p-4">
                    <input type="checkbox" checked={r.approved} disabled={Boolean(r.issued)} aria-label={`Approve ${r.studentName}`}
                      onChange={(e) => setApproval(r, { approved: e.target.checked })} className="w-5 h-5 accent-yellow-500" />
                  </td>
                  <td className="p-4 min-w-[220px]">
                    {r.issued ? (
                      <p className="text-white">{r.issued.name}</p>
                    ) : (
                      <input value={names[r.id] ?? r.printedName} onChange={(e) => setNames((p) => ({ ...p, [r.id]: e.target.value.slice(0, 80) }))}
                        onBlur={() => saveName(r)} aria-label={`Name on ${r.studentName}'s certificate`}
                        className="w-full px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-white focus:outline-none focus:border-yellow-500" />
                    )}
                    <p className="text-xs text-gray-500 mt-1">{r.email}</p>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <input value={attendedInput[r.id] ?? String(r.attended)} disabled={Boolean(r.issued)} inputMode="numeric"
                      onChange={(e) => setAttendedInput((p) => ({ ...p, [r.id]: e.target.value.replace(/\D/g, '').slice(0, 2) }))}
                      onBlur={() => saveAttended(r)} aria-label={`Classes ${r.studentName} attended`}
                      className="w-14 px-2 py-1.5 bg-black border border-gray-800 rounded-lg text-white text-center focus:outline-none focus:border-yellow-500" />
                    <span className="text-gray-500"> / {classesHeld || '?'}</span>
                    <span className="block text-xs text-gray-500 mt-1">{r.grade.parts.attendance} pts</span>
                  </td>
                  <td className="p-4">
                    <input type="checkbox" checked={r.registered} disabled={Boolean(r.issued)} aria-label={`${r.studentName} registered`}
                      onChange={(e) => setApproval(r, { registered: e.target.checked })} className="w-5 h-5 accent-yellow-500" />
                  </td>
                  <td className="p-4 text-gray-200">{r.grade.parts.quiz}</td>
                  <td className="p-4 text-gray-200">{r.grade.parts.story}</td>
                  <td className="p-4 whitespace-nowrap">
                    <span className={`font-semibold ${r.grade.passed ? 'text-green-400' : 'text-yellow-500'}`}>{r.grade.total}</span>
                    <span className="block text-xs text-gray-500 mt-1">{r.grade.passed ? 'Passed' : `Needs ${PASS_MARK}`}</span>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {r.issued ? <span className="text-green-400 font-medium">{r.issued.number}</span> : <span className="text-gray-500">{r.approved ? 'Ready to issue' : '—'}</span>}
                    <button onClick={() => preview(r)} className="ml-3 inline-flex items-center gap-1 text-gray-300 hover:text-yellow-500" title="Download to check">
                      <Download size={16} /> {r.issued ? 'PDF' : 'Preview'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
