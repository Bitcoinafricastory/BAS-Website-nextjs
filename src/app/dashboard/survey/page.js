'use client';

// Answers to part 2 of the Bitcoin Diploma (/grade/final). Each response shows
// how the student allowed us to use it; only "name" and "anonymous" may be
// published, and "anonymous" without the name.

import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Copy, Download, LoaderCircle, Search } from 'lucide-react';
import { SURVEY_COLLECTION, SURVEY_CONSENT, SURVEY_QUESTIONS } from '@/lib/final-survey';

const CONSENT_LABEL = Object.fromEntries(SURVEY_CONSENT.map((c) => [c.value, c.label]));
const CONSENT_STYLE = {
  name: 'bg-green-500/15 text-green-400',
  anonymous: 'bg-yellow-500/15 text-yellow-400',
  private: 'bg-gray-500/15 text-gray-400',
};
const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'shareable', label: 'Can share' },
  { value: 'private', label: "Don't share" },
];
// Question 8 is the one written to be a testimonial.
const TESTIMONIAL_QUESTION = 7;

export default function SurveyPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, SURVEY_COLLECTION),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.submittedAt?.toMillis?.() || 0) - (a.submittedAt?.toMillis?.() || 0));
        setRows(list);
        setLoading(false);
      },
      (err) => { console.error(err); setLoading(false); }
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === 'shareable' && !['name', 'anonymous'].includes(r.consent)) return false;
      if (filter === 'private' && r.consent !== 'private') return false;
      if (!s) return true;
      return [r.name, r.email, ...(r.answers || [])].some((v) => String(v || '').toLowerCase().includes(s));
    });
  }, [rows, search, filter]);

  const copyQuote = async (r) => {
    const quote = (r.answers || [])[TESTIMONIAL_QUESTION] || '';
    const credit = r.consent === 'name' ? `${r.name}, Bitcoin Diploma Cohort 8` : 'Bitcoin Diploma student, Cohort 8';
    try {
      await navigator.clipboard.writeText(`"${quote}"\n— ${credit}`);
      setCopied(r.id);
      setTimeout(() => setCopied(''), 2000);
    } catch { /* clipboard blocked */ }
  };

  const exportCsv = () => {
    const header = ['Name', 'Email', 'May we share', ...SURVEY_QUESTIONS, 'Submitted'];
    const lines = [header, ...rows.map((r) => [
      r.name || '', r.email || '', CONSENT_LABEL[r.consent] || '', ...SURVEY_QUESTIONS.map((_, i) => (r.answers || [])[i] || ''),
      r.submittedAt?.toDate?.()?.toISOString() || '',
    ])];
    const csv = lines.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `survey-responses-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Survey Responses</h1>
          <p className="text-gray-400 text-sm mt-1">
            {rows.length} received · {rows.filter((r) => r.consent !== 'private').length} can be shared · from bitcoinafricastory.com/grade/final
          </p>
        </div>
        <button onClick={exportCsv} disabled={rows.length === 0}
          className="inline-flex items-center gap-2 px-5 py-3 bg-yellow-500 text-black font-medium rounded-xl hover:bg-yellow-400 transition-colors self-start disabled:opacity-50">
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search names, emails or answers…"
            className="w-full pl-10 pr-4 py-2.5 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
        </div>
        <div className="flex gap-2">
          {FILTERS.map((f) => (
            <button key={f.value} onClick={() => setFilter(f.value)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium border ${filter === f.value ? 'bg-yellow-500 text-black border-yellow-500' : 'border-gray-800 text-gray-300 hover:border-gray-600'}`}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><LoaderCircle className="animate-spin text-yellow-500" size={28} /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-[#0A0A0A] border border-gray-800 rounded-2xl"><p className="text-gray-400">No responses yet.</p></div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <details key={r.id} className="bg-[#0A0A0A] border border-gray-800 rounded-2xl p-5 group">
              <summary className="cursor-pointer list-none flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span>
                  <span className="block text-white font-medium">{r.name}</span>
                  <span className="block text-xs text-gray-500">{r.email} · {r.submittedAt?.toDate?.()?.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) || '—'}</span>
                </span>
                <span className={`self-start sm:self-auto text-xs font-medium px-2.5 py-1 rounded-full ${CONSENT_STYLE[r.consent] || CONSENT_STYLE.private}`}>
                  {CONSENT_LABEL[r.consent] || 'Unknown'}
                </span>
              </summary>
              <p className="mt-4 text-gray-200 italic">&ldquo;{(r.answers || [])[TESTIMONIAL_QUESTION]}&rdquo;</p>
              {r.consent !== 'private' && (
                <button onClick={() => copyQuote(r)}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 border border-gray-700 rounded-lg text-sm text-gray-200 hover:border-yellow-500">
                  <Copy size={16} /> {copied === r.id ? 'Copied' : r.consent === 'name' ? 'Copy as testimonial with name' : 'Copy as testimonial without name'}
                </button>
              )}
              <dl className="mt-5 space-y-4 border-t border-gray-800 pt-5">
                {SURVEY_QUESTIONS.map((q, i) => (
                  <div key={i}>
                    <dt className="text-sm text-gray-500">{i + 1}. {q}</dt>
                    <dd className="text-gray-200 mt-1 whitespace-pre-line break-words">{(r.answers || [])[i] || '—'}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
