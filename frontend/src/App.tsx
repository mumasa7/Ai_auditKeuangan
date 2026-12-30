import { useEffect, useState } from 'react';
import DatasetPanel from './pages/dataset_panel';
import AgentLoopPanel from './pages/agent_loop';
import AuditReportPanel, { type AuditFinding } from './pages/audit_report';
import BenchmarkPanel from './pages/benchmark';

type TabKey = 'dataset' | 'loop' | 'report' | 'benchmark';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'dataset', label: 'Dataset' },
  { key: 'loop', label: 'Siklus Agen' },
  { key: 'report', label: 'Laporan Audit' },
  { key: 'benchmark', label: 'Benchmark' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('dataset');
  const [findings, setFindings] = useState<AuditFinding[]>([]);
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('finaudit-theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('finaudit-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('finaudit-theme', 'light');
    }
  }, [isDark]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
        <div className="flex w-full flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-base">
              FinAudit
            </h1>
            <p className="truncate text-xs text-zinc-500">
              Sistem Audit Keuangan Multi-Agen
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0">
            <nav className="flex gap-1">
              {TABS.map((t) => {
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setActiveTab(t.key)}
                    className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                    }`}
                  >
                    {t.label}
                    {t.key === 'report' && findings.length > 0 ? ` (${findings.length})` : ''}
                  </button>
                );
              })}
            </nav>

            <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

            <button
              onClick={() => setIsDark((d) => !d)}
              title={isDark ? 'Ubah ke Light Mode' : 'Ubah ke Dark Mode'}
              className="whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </header>

      <main className="w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {activeTab === 'dataset' && <DatasetPanel />}
        {activeTab === 'loop' && <AgentLoopPanel onComplete={setFindings} />}
        {activeTab === 'report' && <AuditReportPanel findings={findings} />}
        {activeTab === 'benchmark' && <BenchmarkPanel isDark={isDark} />}
      </main>
    </div>
  );
}
