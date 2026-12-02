'use client';

import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { Download, LoaderCircle, Search } from 'lucide-react';
import { ASSESSMENT_COLLECTION, ASSESSMENT_MODULES } from '@/lib/assessment';
import { scoreAssessment } from '@/lib/assessment-key';

export default function AssessmentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, ASSESSMENT_COLLECTION),
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data();
          return { id: d.id, ...data, result: scoreAssessment(data.answers || '') };
        });
        list.sort((a, b) => b.result.total - a.result.total || (a.name || '').localeCompare(b.name || ''));
        setRows(list);
        setLoading(false);
      },
      (err) => { console.error(err); setLoading(false); }
    );
    return () => unsub();
  }, []);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter((r) => (r.name || '').toLowerCase().includes(s) || (r.email || '').toLowerCase().includes(s));
  }, [rows, search]);

  const average = rows.length ? (rows.reduce((t, r) => t + r.result.total, 0) / rows.length).toFixed(1) : '0';

  const exportCsv = () => {
    const header = ['Name', 'Email', 'Cohort', 'Score', 'Out of', ...ASSESSMENT_MODULES.map((m) => `Module ${m.id}`), 'Submitted'];
    const lines = [header];
    rows.forEach((r) => {
      lines.push([
        r.name || '', r.email || '', r.cohort || '', r.result.total, r.result.of,
        ...ASSESSMENT_MODULES.map((m) => `${r.result.perModule[m.id].got}/${r.result.perModule[m.id].of}`),
        r.submittedAt?.toDate?.()?.toISOString() || '',
      ]);
    });
    const csv = lines.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `assessment-results-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Assessment Results</h1>
          <p className="text-gray-400 text-sm mt-1">
            {rows.length} submitted · average {average}/30 · from bitcoinafricastory.com/grade
          </p>
        </div>
        <button onClick={exportCsv} disabled={rows.length === 0}
          className="inline-flex items-center gap-2 px-5 py-3 bg-yellow-500 text-black font-medium rounded-xl hover:bg-yellow-400 transition-colors self-start disabled:opacity-50">
          <Download size={18} /> Export CSV
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…"
          className="w-full pl-10 pr-4 py-2.5 bg-[#0A0A0A] border border-gray-800 rounded-lg text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20"><LoaderCircle className="animate-spin text-yellow-500" size={28} /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-[#0A0A0A] border border-gray-800 rounded-2xl"><p className="text-gray-400">No submissions yet.</p></div>
      ) : (
        <div className="bg-[#0A0A0A] border border-gray-800 rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-800">
                <th className="p-4 font-medium">Student</th>
                <th className="p-4 font-medium">Score</th>
                {ASSESSMENT_MODULES.map((m) => <th key={m.id} className="p-4 font-medium whitespace-nowrap">Module {m.id}</th>)}
                <th className="p-4 font-medium">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-gray-800 last:border-0">
                  <td className="p-4">
                    <p className="text-white">{r.name}</p>
                    <p className="text-xs text-gray-500">{r.email}</p>
                  </td>
                  <td className="p-4 font-semibold text-yellow-500 whitespace-nowrap">{r.result.total}/{r.result.of}</td>
                  {ASSESSMENT_MODULES.map((m) => (
                    <td key={m.id} className="p-4 text-gray-300">{r.result.perModule[m.id].got}/{r.result.perModule[m.id].of}</td>
                  ))}
                  <td className="p-4 text-gray-500 whitespace-nowrap">
                    {r.submittedAt?.toDate?.()?.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) || '—'}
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
