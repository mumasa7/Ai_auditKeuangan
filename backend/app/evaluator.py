"""Evaluator komparatif: Precision, Recall, F1-Score, ESR, & waktu pemrosesan."""

from __future__ import annotations

from typing import Any, Dict, Set

import pandas as pd


def compute_metrics(predicted_indices: Set[int], ground_truth: pd.DataFrame) -> Dict[str, Any]:
    gt_anom = ground_truth[ground_truth["is_anomaly"] == 1]
    gt_set = set(int(i) for i in gt_anom["row_index"].tolist())

    tp = len(predicted_indices & gt_set)
    fp = len(predicted_indices - gt_set)
    fn = len(gt_set - predicted_indices)

    precision = (tp / (tp + fp) * 100.0) if (tp + fp) > 0 else 0.0
    recall = (tp / (tp + fn) * 100.0) if (tp + fn) > 0 else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0

    cat_recall: Dict[str, float] = {}
    for code in ("A1", "A2", "A3", "A4"):
        subset = gt_anom[gt_anom["anomaly_type"] == code]
        total = len(subset)
        hits = sum(1 for i in subset["row_index"].astype(int) if i in predicted_indices)
        cat_recall[code] = round((hits / total * 100.0) if total > 0 else 0.0, 1)

    return {
        "tp": tp,
        "fp": fp,
        "fn": fn,
        "precision": round(precision, 1),
        "recall": round(recall, 1),
        "f1": round(f1, 1),
        "cat_recall": cat_recall,
    }
