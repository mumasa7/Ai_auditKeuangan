import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

interface TxRow {
  transaction_id: string;
  timestamp: string;
  store_branch: string;
  cashier_id: string;
  item_category: string;
  quantity: number;
  unit_price: number;
  discount_pct: number;
  total_amount: number;
  payment_method: string;
}

interface DatasetSummary {
  seed: number;
  row_count: number;
  distribution: Record<string, number>;
  branch_counts: Record<string, number>;
  date_range: { min: string; max: string };
  missing_values: number;
}

interface RowsResp {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  rows: TxRow[];
  gt: { anomaly_type: string; is_anomaly: number }[];
}

const fmtRp = (v: number) =>
  `${v < 0 ? '-' : ''}Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')}`;

export default function DatasetPanel() {
  const [seed, setSeed] = useState(42);
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [rowsData, setRowsData] = useState<RowsResp>({
    page: 1,
    page_size: 20,
    total: 0,
    total_pages: 1,
    rows: [],
    gt: [],
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState('');
  const [showGt, setShowGt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingRows, setLoadingRows] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchRows(targetPage: number, targetSize: number, q: string, targetSeed: number) {
    setLoadingRows(true);
    try {
      const params = new URLSearchParams({
        seed: String(targetSeed),
        page: String(targetPage),
        page_size: String(targetSize),
        q,
      });
      const res = await fetch(`${API_BASE}/api/dataset/rows?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: RowsResp = await res.json();
      setRowsData(json);
    } catch (e) {
      setError(`Gagal memuat baris dataset: ${String(e)}`);
    } finally {
      setLoadingRows(false);
    }
  }

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/dataset/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seed, save_files: true }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setSummary(json);
      setPage(1);
      await fetchRows(1, pageSize, search, seed);
    } catch (e) {
      setError(`Gagal menghubungi backend (${API_BASE}): ${String(e)}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    handleGenerate();
  }, []);

  useEffect(() => {
    if (!summary) return;
    const t = setTimeout(() => {
      fetchRows(page, pageSize, search, seed);
    }, 150);
    return () => clearTimeout(t);
  }, [page, pageSize, search]);

  const dist = summary?.distribution || {};
  const startRow = rowsData.total === 0 ? 0 : (rowsData.page - 1) * rowsData.page_size + 1;
  const endRow = Math.min(rowsData.page * rowsData.page_size, rowsData.total);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:text-base">
            Dataset Transaksi Semi-Sintetis
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {summary
              ? `${summary.date_range.min} s/d ${summary.date_range.max} · Missing value: ${summary.missing_values}`
              : '10.000 baris transaksi dengan injeksi 7% anomali (A1–A4)'}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">Seed</label>
            <input
              type="number"
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              className="w-20 rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {loading ? 'Memproses...' : 'Generate Ulang'}
          </button>
          <a
            href={`${API_BASE}/api/dataset/download/transactions`}
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            CSV Transaksi
          </a>
          <a
            href={`${API_BASE}/api/dataset/download/ground_truth`}
            className="rounded-md border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            CSV Ground Truth
          </a>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-zinc-300 bg-white px-3.5 py-2.5 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Baris', value: (summary?.row_count || 0).toLocaleString('id-ID') },
          { label: 'Normal (93%)', value: (dist.NORMAL || 0).toLocaleString('id-ID') },
          { label: 'A1 Duplikasi', value: dist.A1 || 0 },
          { label: 'A2 Logika', value: dist.A2 || 0 },
          { label: 'A3 Jam Operasi', value: dist.A3 || 0 },
          { label: 'A4 Pencilan', value: dist.A4 || 0 },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="text-[11px] text-zinc-500 dark:text-zinc-400">{item.label}</div>
            <div className="mt-1 text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-3 border-b border-zinc-200 p-3 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari ID, cabang, kategori, A1-A4..."
              className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-900 placeholder-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500 sm:w-64"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={showGt}
                onChange={(e) => setShowGt(e.target.checked)}
                className="accent-zinc-700 dark:accent-zinc-300"
              />
              <span>Tampilkan Ground Truth</span>
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Per halaman</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-md border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-xs">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
              <tr>
                <th className="px-3 py-2.5">ID Transaksi</th>
                <th className="px-3 py-2.5">Waktu</th>
                <th className="px-3 py-2.5">Cabang</th>
                <th className="px-3 py-2.5">Kasir</th>
                <th className="px-3 py-2.5">Kategori</th>
                <th className="px-3 py-2.5 text-right">Qty</th>
                <th className="px-3 py-2.5 text-right">Harga Satuan</th>
                <th className="px-3 py-2.5 text-right">Diskon</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5">Metode</th>
                {showGt && <th className="px-3 py-2.5 text-center">Label</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/70">
              {loadingRows ? (
                <tr>
                  <td colSpan={showGt ? 11 : 10} className="px-4 py-8 text-center text-zinc-500">
                    Memuat data...
                  </td>
                </tr>
              ) : rowsData.rows.length === 0 ? (
                <tr>
                  <td colSpan={showGt ? 11 : 10} className="px-4 py-8 text-center text-zinc-500">
                    Tidak ada baris yang cocok.
                  </td>
                </tr>
              ) : (
                rowsData.rows.map((r, i) => {
                  const gtType = rowsData.gt[i]?.anomaly_type || 'NORMAL';
                  return (
                    <tr key={`${r.transaction_id}-${i}`} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/40">
                      <td className="px-3 py-2 font-mono text-zinc-900 dark:text-zinc-100">{r.transaction_id}</td>
                      <td className="px-3 py-2 font-mono text-zinc-500 dark:text-zinc-400">{r.timestamp}</td>
                      <td className="px-3 py-2 text-zinc-700 dark:text-zinc-200">{r.store_branch}</td>
                      <td className="px-3 py-2 font-mono text-zinc-500 dark:text-zinc-400">{r.cashier_id}</td>
                      <td className="px-3 py-2 text-zinc-700 dark:text-zinc-200">{r.item_category}</td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-zinc-700 dark:text-zinc-200">
                        {r.quantity}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                        {fmtRp(r.unit_price)}
                      </td>
                      <td className="px-3 py-2 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                        {r.discount_pct}%
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
                        {fmtRp(r.total_amount)}
                      </td>
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-300">{r.payment_method}</td>
                      {showGt && (
                        <td className="px-3 py-2 text-center">
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                              gtType === 'NORMAL'
                                ? 'border-zinc-300 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400'
                                : 'border-zinc-400 bg-zinc-100 text-zinc-900 dark:border-zinc-500 dark:bg-zinc-800 dark:text-zinc-100'
                            }`}
                          >
                            {gtType}
                          </span>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-zinc-200 px-3 py-2.5 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span className="tabular-nums">
            {startRow.toLocaleString('id-ID')}–{endRow.toLocaleString('id-ID')} dari{' '}
            {rowsData.total.toLocaleString('id-ID')} baris
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage(1)}
              disabled={rowsData.page <= 1}
              className="rounded border border-zinc-300 bg-white px-2 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              &laquo;
            </button>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={rowsData.page <= 1}
              className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Prev
            </button>
            <span className="px-2 font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
              {rowsData.page} / {rowsData.total_pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(rowsData.total_pages, p + 1))}
              disabled={rowsData.page >= rowsData.total_pages}
              className="rounded border border-zinc-300 bg-white px-2.5 py-1 text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Next
            </button>
            <button
              onClick={() => setPage(rowsData.total_pages)}
              disabled={rowsData.page >= rowsData.total_pages}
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
