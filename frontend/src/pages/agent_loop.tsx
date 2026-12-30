import React, { useEffect, useRef, useState } from 'react';
import type { AuditFinding } from './audit_report';

const WS_URL = import.meta.env.VITE_WS_AUDIT_URL || 'ws://127.0.0.1:8000/ws/audit';

export default function AgentLoopPanel({
  onComplete,
}: {
  onComplete?: (findings: AuditFinding[]) => void;
}) {
  const [logs, setLogs] = useState<string[]>([]);
  const [schema, setSchema] = useState('{ "status": "Menunggu eksekusi..." }');
  const [codeVersions, setCodeVersions] = useState<Record<number, string>>({});
  const [selectedIter, setSelectedIter] = useState<number>(1);
  const [activeNode, setActiveNode] = useState<'idle' | 'sensing' | 'coder' | 'sandbox' | 'error' | 'done'>('idle');
  const [provider, setProvider] = useState<'offline' | 'gemini' | 'openai' | 'ollama'>('offline');
  const [simulateBug, setSimulateBug] = useState(true);
  const [timeoutSec, setTimeoutSec] = useState(30);
  const [running, setRunning] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [logs]);

  function startLoop() {
    setLogs([]);
    setCodeVersions({});
    setSelectedIter(1);
    setRunning(true);
    setActiveNode('sensing');

    const ws = new WebSocket(WS_URL);
    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          seed: 42,
          max_iterations: 3,
          timeout_sec: timeoutSec,
          llm_provider: provider,
          simulate_bug: simulateBug,
        })
      );
    };
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === 'schema') {
        setSchema(JSON.stringify(msg.payload, null, 2));
        setActiveNode('coder');
      }
      if (msg.type === 'code') {
        setActiveNode('sandbox');
        setCodeVersions((prev) => ({ ...prev, [msg.iteration]: msg.code }));
        setSelectedIter(msg.iteration);
      }
      if (msg.type === 'log') {
        setLogs((prev) => [...prev, `[${msg.agent}] ${msg.message}`]);
      }
      if (msg.type === 'error') {
        setActiveNode('error');
        const shortErr = String(msg.message).trim().split('\n').slice(-1)[0];
        setLogs((prev) => [...prev, `[ERROR Iter ${msg.iteration}] ${shortErr}`]);
      }
      if (msg.type === 'done') {
        setActiveNode(msg.status === 'FAILED_MAX_ITER' ? 'error' : 'done');
        setRunning(false);
        if (Array.isArray(msg.findings)) onComplete?.(msg.findings);
        ws.close();
      }
    };
    ws.onerror = () => {
      setActiveNode('error');
      setRunning(false);
      setLogs((prev) => [...prev, '[ERROR] Gagal terhubung ke WebSocket backend (port 8000).']);
    };
  }

  const stepClass = (name: string) => {
    if (activeNode === name || (activeNode === 'error' && name === 'sandbox')) {
      return 'border-zinc-900 bg-zinc-100 text-zinc-900 dark:border-zinc-100 dark:bg-zinc-800/80 dark:text-zinc-100';
    }
    return 'border-zinc-200 bg-white text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400';
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 sm:text-base">
            Siklus Koreksi Mandiri (Maks. 3 Iterasi)
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Eksekusi skrip Python pada subprocess terisolasi dengan pencatatan ke SQLite.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as typeof provider)}
            className="rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
          >
            <option value="offline">Offline Deterministik</option>
            <option value="gemini">Gemini API</option>
            <option value="openai">OpenAI API</option>
            <option value="ollama">Ollama Lokal</option>
          </select>
          <input
            type="number"
            min={5}
            max={120}
            value={timeoutSec}
            onChange={(e) => setTimeoutSec(Number(e.target.value))}
            title="Timeout Sandbox (detik)"
            className="w-16 rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-xs text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={simulateBug}
              onChange={(e) => setSimulateBug(e.target.checked)}
              className="accent-zinc-700 dark:accent-zinc-300"
            />
            <span>Simulasi Galat Iterasi 1</span>
          </label>
          <button
            onClick={startLoop}
            disabled={running}
            className="rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {running ? 'Menjalankan...' : 'Jalankan Siklus'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { key: 'input', label: 'Input', sub: '10.000 Baris' },
          { key: 'sensing', label: 'Agen 1', sub: 'Sensing' },
          { key: 'coder', label: 'Agen 2', sub: 'Coder' },
          { key: 'sandbox', label: 'Agen 3', sub: 'Sandbox' },
          { key: 'done', label: 'Output', sub: 'Laporan Audit' },
        ].map((step) => (
          <div key={step.key} className={`rounded-md border p-3 transition ${stepClass(step.key)}`}>
            <div className="text-[11px] opacity-70">{step.label}</div>
            <div className="mt-0.5 text-xs font-semibold">{step.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="flex h-80 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:h-96">
          <div className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300">
            Profil Skema (JSON)
          </div>
          <pre className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            {schema}
          </pre>
        </div>

        <div className="flex h-80 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:h-96">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Skrip Python</span>
            <div className="flex gap-1">
              {[1, 2, 3].map((v) =>
                codeVersions[v] ? (
                  <button
                    key={v}
                    onClick={() => setSelectedIter(v)}
                    className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                      selectedIter === v
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'bg-zinc-200 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100'
                    }`}
                  >
                    v{v}
                  </button>
                ) : null
              )}
            </div>
          </div>
          <pre className="flex-1 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300">
            {codeVersions[selectedIter] || '# Menunggu skrip dari Coder Agent...'}
          </pre>
        </div>

        <div className="flex h-80 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:h-96">
          <div className="border-b border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300">
            Log Eksekusi Sandbox
          </div>
          <div
            ref={logRef}
            className="flex-1 space-y-1.5 overflow-auto bg-zinc-50/50 p-3 font-mono text-[11px] leading-relaxed text-zinc-600 dark:bg-zinc-950/40 dark:text-zinc-300"
          >
            {logs.length === 0 ? (
              <div className="text-zinc-400 dark:text-zinc-500">&gt; Siap menerima skrip...</div>
            ) : (
              logs.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.startsWith('[ERROR')
                      ? 'text-zinc-900 underline decoration-zinc-400 dark:text-zinc-100 dark:decoration-zinc-600'
                      : line.includes('LULUS')
                        ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                        : 'text-zinc-600 dark:text-zinc-400'
                  }
                >
                  {line}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
