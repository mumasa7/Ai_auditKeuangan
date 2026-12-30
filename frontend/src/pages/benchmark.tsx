import React, { useState } from 'react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

interface BenchRow {
  name: string;
  tp: number;
  fp: number;
  fn: number;
  precision: number;
  recall: number;
  f1: number;
  esr: string;
  time_sec: number;
  cat_recall: Record<string, number>;
}

export default function BenchmarkPanel({ isDark = true }: { isDark?: boolean }) {
  const [rows, setRows] = useState<BenchRow[]>([]);
  const [runs, setRuns] = useState(3);
  const [loading, setLoading] = useState(false);

  async function runBenchmark() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/benchmark/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seed: 42, runs }),
      });
      const data = await res.json();
      setRows(data.results || []);
    } finally {
      setLoading(false);
    }
  }

  function copyTsv() {
    if (rows.length === 0) return;
    const header = 'Metode Pengujian\tTP/FP/FN\tPrecision\tRecall\tF1-Score\tESR\tWaktu (dtk)';
    const lines = rows.map(
      (r) => `${r.name}\t${r.tp}/${r.fp}/${r.fn}\t${r.precision}%\t${r.recall}%\t${r.f1}%\t${r.esr}\t${r.time_sec}`
    );
    navigator.clipboard?.writeText([header, ...lines].join('\n'));
  }

  function exportJson() {
    if (rows.length === 0) return;
    const blob = new Blob([JSON.stringify({ seed: 42, runs, results: rows }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `benchmark_tabel2_seed42.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const catChartData =
    rows.length === 3
      ? ['A1', 'A2', 'A3', 'A4'].map((c) => ({
          category: c,
          RuleBased: rows[0].cat_recall[c] || 0,
          SinglePromptLLM: rows[1].cat_recall[c] || 0,
          MultiAgent: rows[2].cat_recall[c] || 0,
        }))
      : [];

  const barColors = isDark
    ? { c1: '#52525b', c2: '#a1a1aa', c3: '#f4f4f5', axis: '#71717a', bg: '#18181b', border: '#3f3f46' }
    : { c1: '#a1a1aa', c2: '#52525b', c3: '#18181b', axis: '#52525b', bg: '#ffffff', border: '#d4d4d8' };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:text-base">
            Evaluasi Komparatif (Tabel 2)
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Perbandingan terhadap 700 label ground truth pada 10.000 baris transaksi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={runs}
            onChange={(e) => setRuns(Number(e.target.value))}
            className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value={1}>1x Run</option>
            <option value={3}>3x Run</option>
            <option value={5}>5x Run</option>
          </select>
          <button
            onClick={runBenchmark}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {loading ? 'Menghitung...' : 'Jalankan Benchmark'}
          </button>
          <button
            onClick={copyTsv}
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Salin TSV
          </button>
          <button
            onClick={exportJson}
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Ekspor JSON
          </button>
        </div>
      </div>

      {rows.length > 0 && (
        <>
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-zinc-200 px-4 py-2.5 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              Tabel 2. Evaluasi Performa Deteksi Anomali (Seed=42, {runs}x Run)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-xs">
                <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-2.5">Metode</th>
                    <th className="px-4 py-2.5 text-center">TP / FP / FN</th>
                    <th className="px-4 py-2.5 text-center">Precision</th>
                    <th className="px-4 py-2.5 text-center">Recall</th>
                    <th className="px-4 py-2.5 text-center">F1-Score</th>
                    <th className="px-4 py-2.5 text-center">ESR</th>
                    <th className="px-4 py-2.5 text-center">Waktu (dtk)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
                  {rows.map((r, i) => (
                    <tr
                      key={r.name}
                      className={i === 2 ? 'bg-zinc-100/70 font-medium dark:bg-zinc-800/40' : ''}
                    >
                      <td className="px-4 py-2.5 text-zinc-900 dark:text-zinc-100">{r.name}</td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        {r.tp} / {r.fp} / {r.fn}
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                        {r.precision}%
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
                        {r.recall}%
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
                        {r.f1}%
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                        {r.esr}
                      </td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                        {r.time_sec}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="mb-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Precision, Recall, dan F1-Score (%)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rows}>
                    <XAxis dataKey="name" stroke={barColors.axis} fontSize={10} />
                    <YAxis domain={[0, 100]} stroke={barColors.axis} fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: barColors.bg,
                        border: `1px solid ${barColors.border}`,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="precision" name="Precision" fill={barColors.c1} />
                    <Bar dataKey="recall" name="Recall" fill={barColors.c2} />
                    <Bar dataKey="f1" name="F1-Score" fill={barColors.c3} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="mb-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Recall per Kategori (A1–A4)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={catChartData}>
                    <XAxis dataKey="category" stroke={barColors.axis} fontSize={10} />
                    <YAxis domain={[0, 100]} stroke={barColors.axis} fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: barColors.bg,
                        border: `1px solid ${barColors.border}`,
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="RuleBased" name="Rule-Based" fill={barColors.c1} />
                    <Bar dataKey="SinglePromptLLM" name="Single-Prompt LLM" fill={barColors.c2} />
                    <Bar dataKey="MultiAgent" name="Multi-Agen" fill={barColors.c3} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
