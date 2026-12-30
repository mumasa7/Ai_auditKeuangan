"""Agen 1: Sensing Agent — Inspeksi skema & profil statistik awal (hemat token)."""

from __future__ import annotations

from typing import Any, Dict

import pandas as pd


class SensingAgent:
    """Membaca metadata kolom, missing value, rentang waktu, dan statistik per cabang/kategori."""

    def inspect(self, df: pd.DataFrame) -> Dict[str, Any]:
        ts = pd.to_datetime(df["timestamp"], errors="coerce")
        missing_ratio = {col: round(float(df[col].isna().mean()), 4) for col in df.columns}
        dtypes = {col: str(df[col].dtype) for col in df.columns}

        category_stats: Dict[str, Dict[str, Any]] = {}
        for cat, grp in df.groupby("item_category"):
            category_stats[str(cat)] = {
                "count": int(len(grp)),
                "mean_rp": round(float(grp["total_amount"].mean())),
                "std_rp": round(float(grp["total_amount"].std(ddof=0) or 0.0)),
                "min_rp": int(grp["total_amount"].min()),
                "max_rp": int(grp["total_amount"].max()),
            }

        branch_counts = {str(k): int(v) for k, v in df["store_branch"].value_counts().items()}

        return {
            "row_count": int(len(df)),
            "columns": list(df.columns),
            "dtypes": dtypes,
            "missing_values_total": int(df.isna().sum().sum()),
            "missing_ratio": missing_ratio,
            "date_range": {
                "min": str(ts.min()),
                "max": str(ts.max()),
            },
            "unique_branches": int(df["store_branch"].nunique()),
            "branch_counts": branch_counts,
            "category_stats": category_stats,
        }
