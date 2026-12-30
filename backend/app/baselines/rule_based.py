"""Baseline 1: Skrip aturan statis standar (tanpa deteksi Z-score & jam operasional)."""

from __future__ import annotations

import time
from typing import Set, Tuple

import pandas as pd


def run_rule_based(df: pd.DataFrame) -> Tuple[Set[int], float]:
    t0 = time.perf_counter()
    predicted: Set[int] = set()

    dup_mask = df.duplicated(subset=["transaction_id"], keep="first")
    logic_mask = (df["unit_price"] < 0) | (df["discount_pct"] > 100)
    anom_indices = df.index[dup_mask | logic_mask]
    predicted.update(int(i) for i in anom_indices)

    elapsed = round(time.perf_counter() - t0, 3)
    return predicted, elapsed
