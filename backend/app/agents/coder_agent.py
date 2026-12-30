"""Agen 2: Coder/Analyst Agent — Sintesis & koreksi mandiri kode Python audit."""

from __future__ import annotations

import json
import os
from typing import Any, Dict, Optional

import httpx

DETERMINISTIC_VALID_SCRIPT = '''
import numpy as np
import pandas as pd


def audit_transactions(df: pd.DataFrame):
    """Deteksi anomali A1-A4 secara deterministik tanpa halusinasi numerik."""
    work = df.copy().reset_index().rename(columns={"index": "row_index"})
    work["ts"] = pd.to_datetime(work["timestamp"], errors="coerce")
    work = work.sort_values("ts")

    # A1: Duplikasi faktur (ID sama atau detail identik dalam selisih < 5 menit)
    a1_idx = set()
    id_last_ts = {}
    sig_last_ts = {}
    for _, row in work.iterrows():
        ts = row["ts"]
        if pd.isna(ts):
            continue
        tx_id = row["transaction_id"]
        sig = (
            row["store_branch"],
            row["cashier_id"],
            row["item_category"],
            int(row["quantity"]),
            int(row["unit_price"]),
            int(row["total_amount"]),
        )
        prev_id = id_last_ts.get(tx_id)
        prev_sig = sig_last_ts.get(sig)
        if (prev_id is not None and abs((ts - prev_id).total_seconds()) < 300) or (
            prev_sig is not None and abs((ts - prev_sig).total_seconds()) < 300
        ):
            a1_idx.add(int(row["row_index"]))
        id_last_ts[tx_id] = ts
        sig_last_ts[sig] = ts

    # Hitung mean & std kategori dari data bisnis yang valid untuk Z-score (A4)
    valid_mask = (work["unit_price"] > 0) & (work["discount_pct"] <= 100)
    stats = (
        work.loc[valid_mask]
        .groupby("item_category")["total_amount"]
        .agg(["mean", lambda s: max(float(s.std(ddof=0)), 1.0)])
        .rename(columns={"<lambda_0>": "std"})
    )

    findings = []
    for _, row in work.iterrows():
        r_idx = int(row["row_index"])
        if r_idx in a1_idx:
            findings.append({
                "row_index": r_idx,
                "transaction_id": str(row["transaction_id"]),
                "timestamp": str(row["timestamp"]),
                "store_branch": str(row["store_branch"]),
                "total_amount": int(row["total_amount"]),
                "category": "A1",
                "risk": 88,
                "reason": "ID atau detail transaksi identik tercatat ganda (< 5 menit)",
                "mitigation": "Batalkan faktur duplikat & lakukan rekonsiliasi kasir",
            })
            continue

        expected = round(row["quantity"] * row["unit_price"] * (1 - row["discount_pct"] / 100.0))
        if row["discount_pct"] > 100 or row["unit_price"] < 0 or abs(row["total_amount"] - expected) > 1000:
            reason = "Ketidaksesuaian aritmetika total_amount vs kuantitas & harga"
            if row["discount_pct"] > 100:
                reason = f"Pelanggaran diskon tidak wajar ({row['discount_pct']}% > 100%)"
            elif row["unit_price"] < 0:
                reason = f"Harga satuan bernilai negatif ({row['unit_price']})"
            findings.append({
                "row_index": r_idx,
                "transaction_id": str(row["transaction_id"]),
                "timestamp": str(row["timestamp"]),
                "store_branch": str(row["store_branch"]),
                "total_amount": int(row["total_amount"]),
                "category": "A2",
                "risk": 94,
                "reason": reason,
                "mitigation": "Kunci validasi input POS & audit selisih jurnal kas",
            })
            continue

        hour = int(row["ts"].hour) if pd.notna(row["ts"]) else 12
        if 1 <= hour < 4 and row["total_amount"] > 500_000:
            findings.append({
                "row_index": r_idx,
                "transaction_id": str(row["transaction_id"]),
                "timestamp": str(row["timestamp"]),
                "store_branch": str(row["store_branch"]),
                "total_amount": int(row["total_amount"]),
                "category": "A3",
                "risk": 85,
                "reason": f"Transaksi bernilai besar di luar jam operasional ({str(row['timestamp'])[11:16]} WIB)",
                "mitigation": "Verifikasi otorisasi shift malam & tinjau log akses kasir",
            })
            continue

        cat = row["item_category"]
        if cat in stats.index:
            mu = float(stats.loc[cat, "mean"])
            sd = float(stats.loc[cat, "std"])
            z = (float(row["total_amount"]) - mu) / sd
            if z > 3.0:
                findings.append({
                    "row_index": r_idx,
                    "transaction_id": str(row["transaction_id"]),
                    "timestamp": str(row["timestamp"]),
                    "store_branch": str(row["store_branch"]),
                    "total_amount": int(row["total_amount"]),
                    "category": "A4",
                    "risk": min(96, int(round(74 + z * 3))),
                    "reason": f"Pencilan statistik ekstrem pada {cat} (Z-score = {z:.2f} > 3.0)",
                    "mitigation": "Konfirmasi bukti faktur pembelian grosir & cek stok gudang",
                })

    return findings
'''

BUGGY_ITER1_SCRIPT = DETERMINISTIC_VALID_SCRIPT.replace('work["timestamp"]', 'work["txn_timestamp"]', 1)


class CoderAgent:
    """Menghasilkan skrip Python audit dan melakukan self-correction dari traceback."""

    def __init__(self, provider: str = "offline") -> None:
        self.provider = provider

    def generate_script(
        self,
        schema_profile: Dict[str, Any],
        iteration: int = 1,
        error_traceback: Optional[str] = None,
        simulate_initial_bug: bool = False,
    ) -> str:
        if self.provider == "offline":
            if iteration == 1 and simulate_initial_bug:
                return BUGGY_ITER1_SCRIPT.strip()
            return DETERMINISTIC_VALID_SCRIPT.strip()

        prompt = (
            "Tuliskan fungsi Python `audit_transactions(df: pd.DataFrame) -> list[dict]` "
            "untuk mendeteksi anomali A1 (duplikasi < 5 menit), A2 (logika bisnis), "
            "A3 (jam 01.00-04.00 bernilai > 500000), dan A4 (Z-score > 3 per kategori).\n"
            f"Profil skema JSON:\n{json.dumps(schema_profile, indent=2)}\n"
        )
        if error_traceback:
            prompt += f"\nPerbaiki error dari iterasi sebelumnya:\n{error_traceback}\n"

        # Jika API key tidak tersedia, fallback aman ke skrip deterministik
        try:
            if self.provider == "gemini" and os.getenv("GEMINI_API_KEY"):
                return self._call_gemini(prompt)
            if self.provider == "openai" and os.getenv("OPENAI_API_KEY"):
                return self._call_openai(prompt)
            if self.provider == "ollama":
                return self._call_ollama(prompt)
        except Exception:
            pass

        return DETERMINISTIC_VALID_SCRIPT.strip()

    def _strip_fences(self, text: str) -> str:
        cleaned = text.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            lines = lines[1:]
            if lines and lines[-1].strip().startswith("```"):
                lines = lines[:-1]
            return "\n".join(lines).strip()
        return cleaned

    def _call_gemini(self, prompt: str) -> str:
        api_key = os.environ["GEMINI_API_KEY"]
        model = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        resp = httpx.post(
            url,
            json={"contents": [{"parts": [{"text": prompt}]}]},
            timeout=30.0,
        )
        resp.raise_for_status()
        text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
        return self._strip_fences(text)

    def _call_openai(self, prompt: str) -> str:
        api_key = os.environ["OPENAI_API_KEY"]
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        resp = httpx.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {api_key}"},
            json={
                "model": model,
                "messages": [
                    {"role": "system", "content": "Keluarkan hanya kode Python valid tanpa penjelasan."},
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.1,
            },
            timeout=30.0,
        )
        resp.raise_for_status()
        text = resp.json()["choices"][0]["message"]["content"]
        return self._strip_fences(text)

    def _call_ollama(self, prompt: str) -> str:
        base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
        model = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:7b")
        resp = httpx.post(
            f"{base_url}/api/generate",
            json={"model": model, "prompt": prompt, "stream": False},
            timeout=30.0,
        )
        resp.raise_for_status()
        return self._strip_fences(resp.json().get("response", ""))
