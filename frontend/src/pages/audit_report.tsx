import React, { useMemo, useState } from 'react';

export interface AuditFinding {
  row_index?: number;
  transaction_id: string;
  timestamp: string;
  store_branch: string;
  total_amount: number;
  category: 'A1' | 'A2' | 'A3' | 'A4';
  risk: number;
  reason: string;
  mitigation: string;
}

const fmtRp = (v: number) =>
  `${v < 0 ? '-' : ''}Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')}`;

export default function AuditReportPanel({ findings = [] }: { findings?: AuditFinding[] }) {
  const [catFilter, setCatFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const branches = useMemo(
    () => Array.from(new Set(findings.map((f) => f.store_branch))).sort(),
    [findings]
  );

  const filtered = useMemo(
    () =>
      findings.filter(
        (f) =>
          (catFilter === 'ALL' || f.category === catFilter) &&
          (branchFilter === 'ALL' || f.store_branch === branchFilter) &&
          (!search.trim() || f.transaction_id.toLowerCase().includes(search.toLowerCase()))
      ),
    [findings, catFilter, branchFilter, search]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filtered.slice(startIdx, startIdx + pageSize);

  const totalLeak = findings.reduce((s, f) => s + Math.abs(f.total_amount), 0);
  const highRisk = findings.filter((f) => f.risk >= 85).length;

  function exportCsv() {
    if (findings.length === 0) return;
    const header = 'transaction_id,timestamp,store_branch,total_amount,category,risk,reason,mitigation';
    const rows = findings.map((f) =>
      [
        f.transaction_id,
        f.timestamp,
        f.store_branch,
        f.total_amount,
        f.category,
        f.risk,
        `"${f.reason}"`,
        `"${f.mitigation}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_report_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total Temuan', value: findings.length.toLocaleString('id-ID') },
          { label: 'Total Nilai Anomali', value: fmtRp(totalLeak) },
          { label: 'Risiko Tinggi (>=85)', value: highRisk.toLocaleString('id-ID') },
          {
            label: 'Status Verifikasi',
            value: findings.length > 0 ? 'Terverifikasi Sandbox' : 'Belum Dijalankan',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{card.label}</div>
            <div className="mt-1 text-base font-semibold tabular-nums text-zinc-900 dark:text-zinc-100 sm:text-lg">
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 border-b border-zinc-200 p-3 dark:border-zinc-800 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <select
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="ALL">Semua Kategori</option>
              <option value="A1">A1 — Duplikasi</option>
              <option value="A2">A2 — Logika Bisnis</option>
              <option value="A3">A3 — Jam Operasi</option>
              <option value="A4">A4 — Pencilan Z&gt;3</option>
            </select>
            <select
              value={branchFilter}
              onChange={(e) => {
                setBranchFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value="ALL">Semua Cabang</option>
              {branches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari ID transaksi..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 sm:w-44"
            />
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
            >
              <option value={20}>20 / hal</option>
              <option value={50}>50 / hal</option>
              <option value={100}>100 / hal</option>
            </select>
          </div>

          <div className="no-print flex gap-2">
            <button
              onClick={exportCsv}
              className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Ekspor CSV
            </button>
            <button
              onClick={() => window.print()}
              className="rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              Cetak / PDF
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
              <tr>
                <th className="px-3 py-2.5">ID Transaksi</th>
                <th className="px-3 py-2.5">Waktu</th>
                <th className="px-3 py-2.5">Cabang</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5 text-center">Kategori</th>
                <th className="px-3 py-2.5 text-center">Risiko</th>
                <th className="px-3 py-2.5">Alasan</th>
                <th className="px-3 py-2.5">Mitigasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-zinc-500">
                    Belum ada temuan. Jalankan Siklus Agen terlebih dahulu.
                  </td>
                </tr>
              ) : (
                pageItems.map((f, i) => (
                  <tr key={`${f.transaction_id}-${i}`} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-zinc-900 dark:text-zinc-100">
                      {f.transaction_id}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-zinc-500 dark:text-zinc-400">
                      {f.timestamp}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-zinc-700 dark:text-zinc-200">
                      {f.store_branch}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                      {fmtRp(f.total_amount)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className="inline-block rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                        {f.category}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center font-mono tabular-nums text-zinc-700 dark:text-zinc-200">
                      {f.risk}
                    </td>
                    <td className="min-w-[200px] px-3 py-2 text-zinc-600 dark:text-zinc-300">{f.reason}</td>
                    <td className="min-w-[200px] px-3 py-2 text-zinc-500 dark:text-zinc-400">{f.mitigation}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-zinc-200 px-3 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span className="tabular-nums">
            {filtered.length ? startIdx + 1 : 0}–{Math.min(startIdx + pageSize, filtered.length)} dari{' '}
            {filtered.length.toLocaleString('id-ID')} temuan
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={safePage <= 1}
              className="rounded border border-zinc-300 bg-white px-2 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              &laquo;
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Prev
            </button>
            <span className="px-2 font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
              {safePage} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Next
            </button>
            <button
              onClick={() => setPage(totalPages)}
              disabled={safePage >= totalPages}
              className="rounded border border-zinc-300 bg-white px-2 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              &raquo;
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
