"""Penyimpanan SQLite untuk log versi kode per iterasi dan hasil evaluasi benchmark."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

DEFAULT_DB_PATH = Path(__file__).resolve().parents[2] / "data" / "finaudit.db"


def _connect(db_path: Path = DEFAULT_DB_PATH) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path = DEFAULT_DB_PATH) -> None:
    with _connect(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS code_iterations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                run_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                seed INTEGER NOT NULL,
                llm_provider TEXT NOT NULL,
                iteration INTEGER NOT NULL,
                success INTEGER NOT NULL,
                elapsed_sec REAL NOT NULL,
                error_message TEXT,
                script_code TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS benchmark_runs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                seed INTEGER NOT NULL,
                runs INTEGER NOT NULL,
                results_json TEXT NOT NULL
            )
            """
        )
        conn.commit()


def log_code_iteration(
    run_id: str,
    seed: int,
    llm_provider: str,
    iteration: int,
    success: bool,
    elapsed_sec: float,
    script_code: str,
    error_message: str | None = None,
    db_path: Path = DEFAULT_DB_PATH,
) -> None:
    init_db(db_path)
    with _connect(db_path) as conn:
        conn.execute(
            """
            INSERT INTO code_iterations
            (run_id, created_at, seed, llm_provider, iteration, success, elapsed_sec, error_message, script_code)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                run_id,
                datetime.now(timezone.utc).isoformat(),
                seed,
                llm_provider,
                iteration,
                1 if success else 0,
                elapsed_sec,
                error_message,
                script_code,
            ),
        )
        conn.commit()


def log_benchmark_run(
    seed: int,
    runs: int,
    results: List[Dict[str, Any]],
    db_path: Path = DEFAULT_DB_PATH,
) -> None:
    init_db(db_path)
    with _connect(db_path) as conn:
        conn.execute(
            """
            INSERT INTO benchmark_runs (created_at, seed, runs, results_json)
            VALUES (?, ?, ?, ?)
            """,
            (
                datetime.now(timezone.utc).isoformat(),
                seed,
                runs,
                json.dumps(results),
            ),
        )
        conn.commit()


def get_recent_history(limit: int = 10, db_path: Path = DEFAULT_DB_PATH) -> Dict[str, Any]:
    init_db(db_path)
    with _connect(db_path) as conn:
        iters = [
            dict(row)
            for row in conn.execute(
                """
                SELECT id, run_id, created_at, seed, llm_provider, iteration, success, elapsed_sec, error_message
                FROM code_iterations
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
        ]
        benches = [
            {
                "id": row["id"],
                "created_at": row["created_at"],
                "seed": row["seed"],
                "runs": row["runs"],
                "results": json.loads(row["results_json"]),
            }
            for row in conn.execute(
                """
                SELECT id, created_at, seed, runs, results_json
                FROM benchmark_runs
                ORDER BY id DESC
                LIMIT ?
                """,
                (limit,),
            ).fetchall()
        ]
    return {"iterations": iters, "benchmarks": benches}
