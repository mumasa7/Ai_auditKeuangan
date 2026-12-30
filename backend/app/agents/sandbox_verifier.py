"""Agen 3: Sandbox Verifier — Eksekusi skrip Python terisolasi dengan batas timeout."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional

import pandas as pd


@dataclass
class VerificationResult:
    success: bool
    elapsed_sec: float
    findings: List[Dict[str, Any]]
    error_traceback: Optional[str] = None


class SandboxVerifierAgent:
    """Menjalankan skrip audit di subprocess terisolasi dengan batas timeout & memori."""

    def __init__(self, timeout_sec: int = 30, max_memory_mb: int = 1024) -> None:
        self.timeout_sec = timeout_sec
        self.max_memory_mb = max_memory_mb

    def execute(self, script_code: str, df: pd.DataFrame) -> VerificationResult:
        t0 = time.perf_counter()
        with tempfile.TemporaryDirectory(prefix="finaudit_sandbox_") as tmpdir:
            tmp = Path(tmpdir)
            data_path = tmp / "input.csv"
            script_path = tmp / "audit_script.py"
            runner_path = tmp / "runner.py"
            out_path = tmp / "output.json"

            df.to_csv(data_path, index=False)
            script_path.write_text(script_code, encoding="utf-8")
            runner_path.write_text(
                f"""
import json
import sys
import pandas as pd

try:
    import resource
    limit_bytes = {int(self.max_memory_mb)} * 1024 * 1024
    resource.setrlimit(resource.RLIMIT_DATA, (limit_bytes, limit_bytes))
except (ImportError, ValueError, OSError):
    pass

sys.path.insert(0, r"{tmp}")
import audit_script

df = pd.read_csv(r"{data_path}")
res = audit_script.audit_transactions(df)
if not isinstance(res, list):
    raise ValueError("Output audit_transactions harus berupa list[dict]")
with open(r"{out_path}", "w", encoding="utf-8") as f:
    json.dump(res, f)
""".strip(),
                encoding="utf-8",
            )

            try:
                proc = subprocess.run(
                    [sys.executable, "-I", str(runner_path)],
                    cwd=str(tmp),
                    capture_output=True,
                    text=True,
                    timeout=self.timeout_sec,
                    check=False,
                )
            except subprocess.TimeoutExpired:
                return VerificationResult(
                    success=False,
                    elapsed_sec=round(time.perf_counter() - t0, 3),
                    findings=[],
                    error_traceback=f"TimeoutError: Eksekusi melebihi batas {self.timeout_sec} detik.",
                )

            elapsed = round(time.perf_counter() - t0, 3)
            if proc.returncode != 0 or not out_path.exists():
                return VerificationResult(
                    success=False,
                    elapsed_sec=elapsed,
                    findings=[],
                    error_traceback=(proc.stderr or proc.stdout or "Unknown runtime error").strip(),
                )

            findings = json.loads(out_path.read_text(encoding="utf-8"))
            return VerificationResult(success=True, elapsed_sec=elapsed, findings=findings)
