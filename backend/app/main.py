"""Entrypoint FastAPI + WebSocket untuk orkestrasi siklus multi-agen koreksi mandiri."""

from __future__ import annotations

import asyncio
import json
import uuid
from pathlib import Path
from typing import Any, Dict

from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel

from app.agents.coder_agent import CoderAgent
from app.agents.sandbox_verifier import SandboxVerifierAgent
from app.agents.sensing_agent import SensingAgent
from app.baselines.rule_based import run_rule_based
from app.baselines.single_prompt_llm import run_single_prompt_llm_simulation
from app.data_generator import generate_dataset, save_dataset
from app.evaluator import compute_metrics
from app.storage import get_recent_history, init_db, log_benchmark_run, log_code_iteration

ROOT_DATA_DIR = Path(__file__).resolve().parents[2] / "data"

app = FastAPI(
    title="FinAudit AI — Backend Multi-Agen Koreksi Mandiri",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _on_startup() -> None:
    init_db()


class GenerateRequest(BaseModel):
    seed: int = 42
    save_files: bool = True


class BenchmarkRequest(BaseModel):
    seed: int = 42
    runs: int = 3


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok", "service": "finaudit-multiagent-backend"}


@app.get("/api/history")
def api_history(limit: int = 10) -> Dict[str, Any]:
    return get_recent_history(limit=max(1, min(limit, 50)))


@app.post("/api/dataset/generate")
def api_generate_dataset(req: GenerateRequest) -> Dict[str, Any]:
    df_tx, df_gt = generate_dataset(seed=req.seed)
    counts = {str(k): int(v) for k, v in df_gt["anomaly_type"].value_counts().to_dict().items()}
    branch_counts = {str(k): int(v) for k, v in df_tx["store_branch"].value_counts().to_dict().items()}
    files = {}
    if req.save_files:
        tx_path, gt_path = save_dataset(output_dir=ROOT_DATA_DIR, seed=req.seed)
        files = {"transactions": str(tx_path), "ground_truth": str(gt_path)}

    preview = df_tx.head(100).copy()
    gt_slice = df_gt.head(100)
    preview["anomaly_type"] = gt_slice["anomaly_type"].values
    preview["is_anomaly"] = gt_slice["is_anomaly"].values

    return {
        "seed": req.seed,
        "row_count": int(len(df_tx)),
        "distribution": counts,
        "branch_counts": branch_counts,
        "date_range": {"min": str(df_tx["timestamp"].min()), "max": str(df_tx["timestamp"].max())},
        "missing_values": int(df_tx.isna().sum().sum()),
        "preview": df_tx.head(100).to_dict(orient="records"),
        "preview_gt": gt_slice.to_dict(orient="records"),
        "files": files,
    }


@app.get("/api/dataset/rows")
def api_dataset_rows(
    seed: int = 42,
    page: int = 1,
    page_size: int = 20,
    q: str = "",
) -> Dict[str, Any]:
    tx_path = ROOT_DATA_DIR / "transactions_10k.csv"
    gt_path = ROOT_DATA_DIR / "ground_truth_10k.csv"
    if tx_path.exists() and gt_path.exists():
        import pandas as pd

        df_tx = pd.read_csv(tx_path)
        df_gt = pd.read_csv(gt_path)
    else:
        df_tx, df_gt = generate_dataset(seed=seed)

    merged = df_tx.copy()
    merged["anomaly_type"] = df_gt["anomaly_type"].values
    merged["is_anomaly"] = df_gt["is_anomaly"].values

    query = q.strip().lower()
    if query:
        mask = (
            merged["transaction_id"].astype(str).str.lower().str.contains(query, regex=False)
            | merged["store_branch"].astype(str).str.lower().str.contains(query, regex=False)
            | merged["item_category"].astype(str).str.lower().str.contains(query, regex=False)
            | merged["anomaly_type"].astype(str).str.lower().str.contains(query, regex=False)
        )
        merged = merged.loc[mask]

    page_size = max(10, min(page_size, 100))
    total = int(len(merged))
    total_pages = max(1, (total + page_size - 1) // page_size)
    page = max(1, min(page, total_pages))
    start = (page - 1) * page_size
    end = start + page_size
    page_df = merged.iloc[start:end]

    return {
        "page": page,
        "page_size": page_size,
        "total": total,
        "total_pages": total_pages,
        "rows": page_df.drop(columns=["anomaly_type", "is_anomaly"]).to_dict(orient="records"),
        "gt": page_df[["anomaly_type", "is_anomaly"]].to_dict(orient="records"),
    }


@app.get("/api/dataset/download/{kind}")
def api_download_dataset(kind: str) -> FileResponse:
    mapping = {
        "transactions": ROOT_DATA_DIR / "transactions_10k.csv",
        "ground_truth": ROOT_DATA_DIR / "ground_truth_10k.csv",
    }
    path = mapping.get(kind)
    if path is None:
        raise HTTPException(status_code=404, detail="Jenis file tidak valid")
    if not path.exists():
        save_dataset(output_dir=ROOT_DATA_DIR, seed=42)
    return FileResponse(path, media_type="text/csv", filename=path.name)


@app.post("/api/benchmark/run")
def api_run_benchmark(req: BenchmarkRequest) -> Dict[str, Any]:
    df_tx, df_gt = generate_dataset(seed=req.seed)
    runs = max(1, min(req.runs, 5))

    # Baseline 1: Rule-based statis
    b1_times = []
    b1_pred = set()
    for _ in range(runs):
        b1_pred, t1 = run_rule_based(df_tx)
        b1_times.append(t1)
    b1_eval = compute_metrics(b1_pred, df_gt)

    # Baseline 2: Single-prompt LLM (simulasi terkontrol)
    b2_pred, b2_time, b2_esr = run_single_prompt_llm_simulation(df_tx, ground_truth=df_gt)
    b2_eval = compute_metrics(b2_pred, df_gt)

    # Usulan: Multi-Agen Koreksi Mandiri
    sensing = SensingAgent()
    coder = CoderAgent(provider="offline")
    verifier = SandboxVerifierAgent(timeout_sec=30)
    profile = sensing.inspect(df_tx)
    script = coder.generate_script(profile, iteration=1)

    m_times = []
    m_findings = []
    m_success = 0
    for _ in range(runs):
        vr = verifier.execute(script, df_tx)
        m_times.append(vr.elapsed_sec)
        if vr.success:
            m_success += 1
            m_findings = vr.findings
    m_pred = {int(item["row_index"]) for item in m_findings}
    m_eval = compute_metrics(m_pred, df_gt)

    results = [
        {
            "name": "Baseline 1: Rule-Based Statis",
            **b1_eval,
            "esr": "100.0%",
            "time_sec": round(sum(b1_times) / len(b1_times), 3),
        },
        {
            "name": "Baseline 2: Single-Prompt LLM",
            **b2_eval,
            "esr": f"{b2_esr:.1f}%",
            "time_sec": b2_time,
        },
        {
            "name": "Usulan: Multi-Agen Koreksi Mandiri",
            **m_eval,
            "esr": f"{(m_success / runs) * 100:.1f}%",
            "time_sec": round(sum(m_times) / len(m_times), 3),
        },
    ]

    log_benchmark_run(seed=req.seed, runs=runs, results=results)
    return {
        "seed": req.seed,
        "runs": runs,
        "row_count": int(len(df_tx)),
        "ground_truth_count": int((df_gt["is_anomaly"] == 1).sum()),
        "results": results,
    }


@app.websocket("/ws/audit")
async def ws_audit(websocket: WebSocket) -> None:
    await websocket.accept()
    run_id = uuid.uuid4().hex[:8]
    try:
        raw = await websocket.receive_text()
        cfg = json.loads(raw)
        seed = int(cfg.get("seed", 42))
        max_iter = max(1, min(int(cfg.get("max_iterations", 3)), 3))
        timeout_sec = max(5, min(int(cfg.get("timeout_sec", 30)), 120))
        provider = str(cfg.get("llm_provider", "offline"))
        simulate_bug = bool(cfg.get("simulate_bug", True))

        df_tx, _ = generate_dataset(seed=seed)

        # Agen 1: Sensing
        await websocket.send_json(
            {"type": "log", "agent": "Sensing Agent", "message": f"Memindai skema {len(df_tx):,} baris..."}
        )
        sensing = SensingAgent()
        profile = sensing.inspect(df_tx)
        await websocket.send_json({"type": "schema", "payload": profile})
        await asyncio.sleep(0.05)

        coder = CoderAgent(provider=provider)
        verifier = SandboxVerifierAgent(timeout_sec=timeout_sec)

        last_err = None
        for iteration in range(1, max_iter + 1):
            await websocket.send_json(
                {
                    "type": "log",
                    "agent": "Coder Agent",
                    "message": f"Menyusun skrip Python (Iterasi {iteration}/{max_iter}, provider={provider})...",
                }
            )
            script = coder.generate_script(
                profile,
                iteration=iteration,
                error_traceback=last_err,
                simulate_initial_bug=(simulate_bug and iteration == 1),
            )
            await websocket.send_json({"type": "code", "iteration": iteration, "code": script})

            result = verifier.execute(script, df_tx)
            log_code_iteration(
                run_id=run_id,
                seed=seed,
                llm_provider=provider,
                iteration=iteration,
                success=result.success,
                elapsed_sec=result.elapsed_sec,
                script_code=script,
                error_message=result.error_traceback,
            )

            if result.success:
                await websocket.send_json(
                    {
                        "type": "log",
                        "agent": "Sandbox Verifier",
                        "message": f"LULUS verifikasi ({result.elapsed_sec} dtk). Terdeteksi {len(result.findings)} anomali.",
                    }
                )
                await websocket.send_json(
                    {
                        "type": "done",
                        "run_id": run_id,
                        "status": "VALID",
                        "iteration": iteration,
                        "elapsed_sec": result.elapsed_sec,
                        "findings": result.findings,
                    }
                )
                return

            last_err = result.error_traceback
            await websocket.send_json(
                {
                    "type": "error",
                    "iteration": iteration,
                    "message": last_err or "RuntimeError",
                }
            )
            await asyncio.sleep(0.05)

        await websocket.send_json(
            {
                "type": "done",
                "run_id": run_id,
                "iteration": max_iter,
                "elapsed_sec": 0,
                "findings": [],
                "status": "FAILED_MAX_ITER",
            }
        )
    except WebSocketDisconnect:
        return
