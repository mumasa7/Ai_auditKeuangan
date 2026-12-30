"""Generator dataset transaksi bisnis semi-sintetis (10.000 baris) + injeksi A1-A4."""

from __future__ import annotations

from datetime import datetime, timedelta
from pathlib import Path
from typing import Tuple

import numpy as np
import pandas as pd

BRANCHES = ["JKT-Selatan", "TNG-Pamulang", "BKS-Barat", "DPK-Margonda", "BGR-Kota"]
CATEGORIES = {
    "Elektronik": (350_000, 2_800_000, 3),
    "Sembako": (18_000, 140_000, 12),
    "F&B": (12_000, 85_000, 10),
    "ATK": (5_000, 95_000, 15),
    "Kesehatan": (25_000, 320_000, 6),
}
CAT_KEYS = list(CATEGORIES.keys())
PAYMENTS = ["QRIS", "Tunai", "Debit", "Kredit", "Transfer"]

FEATURE_COLUMNS = [
    "transaction_id",
    "timestamp",
    "store_branch",
    "cashier_id",
    "item_category",
    "quantity",
    "unit_price",
    "discount_pct",
    "total_amount",
    "payment_method",
]


def _round_price(val: float) -> int:
    return int(round(val / 500.0) * 500)


def generate_dataset(seed: int = 42, n_normal: int = 9300) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """Bangkitkan 10.000 baris transaksi (9.300 normal + 700 anomali A1-A4).

    Ground truth disimpan dalam DataFrame terpisah agar tidak bocor ke agen audit.
    """
    rng = np.random.default_rng(seed)
    start_dt = datetime(2026, 6, 1, 8, 0, 0)
    days_span = 180

    rows = []
    gt_rows = []

    # 1. Normal transactions (93% = 9.300 baris, jam operasional 08.00-20.59)
    for i in range(n_normal):
        day_offset = int(rng.integers(0, days_span))
        hour = int(rng.integers(8, 21))
        minute = int(rng.integers(0, 60))
        second = int(rng.integers(0, 60))
        ts = start_dt + timedelta(days=day_offset, hours=hour - 8, minutes=minute, seconds=second)

        branch = BRANCHES[int(rng.integers(0, len(BRANCHES)))]
        cat = CAT_KEYS[int(rng.integers(0, len(CAT_KEYS)))]
        min_p, max_p, max_q = CATEGORIES[cat]
        qty = int(rng.integers(1, max_q + 1))
        unit_price = _round_price(float(rng.uniform(min_p, max_p)))
        disc = int(rng.choice([5, 10, 15, 20])) if rng.random() < 0.35 else 0
        total = int(round(qty * unit_price * (1 - disc / 100.0)))

        rows.append(
            {
                "transaction_id": f"TRX-{100001 + i}",
                "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
                "store_branch": branch,
                "cashier_id": f"KSR-{branch[:3]}-{int(rng.integers(1, 9)):02d}",
                "item_category": cat,
                "quantity": qty,
                "unit_price": unit_price,
                "discount_pct": disc,
                "total_amount": total,
                "payment_method": PAYMENTS[int(rng.integers(0, len(PAYMENTS)))],
            }
        )
        gt_rows.append({"row_index": i, "is_anomaly": 0, "anomaly_type": "NORMAL"})

    # 2. A1 — Duplikasi Faktur (2,0% = 200 baris, selisih < 5 menit)
    for i in range(200):
        src = rows[int(rng.integers(0, n_normal))]
        src_ts = datetime.strptime(src["timestamp"], "%Y-%m-%d %H:%M:%S")
        dup_ts = src_ts + timedelta(seconds=int(rng.integers(20, 260)))
        idx = len(rows)
        dup_id = src["transaction_id"] if i < 100 else f"TRX-{200001 + i}"
        dup_row = dict(src)
        dup_row["transaction_id"] = dup_id
        dup_row["timestamp"] = dup_ts.strftime("%Y-%m-%d %H:%M:%S")
        rows.append(dup_row)
        gt_rows.append({"row_index": idx, "is_anomaly": 1, "anomaly_type": "A1"})

    # 3. A2 — Logika Bisnis (2,0% = 200 baris)
    for i in range(200):
        day_offset = int(rng.integers(0, days_span))
        hour = int(rng.integers(8, 21))
        ts = start_dt + timedelta(days=day_offset, hours=hour - 8, seconds=int(rng.integers(0, 3600)))
        branch = BRANCHES[int(rng.integers(0, len(BRANCHES)))]
        cat = CAT_KEYS[int(rng.integers(0, len(CAT_KEYS)))]
        min_p, max_p, max_q = CATEGORIES[cat]
        qty = int(rng.integers(1, max_q + 1))
        unit_price = _round_price(float(rng.uniform(min_p, max_p)))
        disc = int(rng.choice([0, 5, 10]))
        total = int(round(qty * unit_price * (1 - disc / 100.0)))

        if i < 70:
            disc = int(rng.integers(105, 146))
            total = int(round(qty * unit_price * (1 - disc / 100.0)))
        elif i < 135:
            unit_price = -unit_price
            total = int(round(qty * unit_price))
        else:
            total = int(round(total * (0.35 if rng.random() < 0.5 else 2.65)))

        idx = len(rows)
        rows.append(
            {
                "transaction_id": f"TRX-{300001 + i}",
                "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
                "store_branch": branch,
                "cashier_id": f"KSR-{branch[:3]}-{int(rng.integers(1, 9)):02d}",
                "item_category": cat,
                "quantity": qty,
                "unit_price": unit_price,
                "discount_pct": disc,
                "total_amount": total,
                "payment_method": PAYMENTS[int(rng.integers(0, len(PAYMENTS)))],
            }
        )
        gt_rows.append({"row_index": idx, "is_anomaly": 1, "anomaly_type": "A2"})

    # 4. A3 — Waktu Operasional 01.00-04.00 bernilai besar (1,5% = 150 baris)
    for i in range(150):
        day_offset = int(rng.integers(0, days_span))
        base = start_dt + timedelta(days=day_offset)
        ts = base.replace(
            hour=int(rng.integers(1, 4)),
            minute=int(rng.integers(0, 60)),
            second=int(rng.integers(0, 60)),
        )
        branch = BRANCHES[int(rng.integers(0, len(BRANCHES)))]
        cat = str(rng.choice(["Elektronik", "Kesehatan", "Sembako"]))
        _, max_p, _ = CATEGORIES[cat]
        qty = int(rng.integers(4, 11))
        unit_price = _round_price(max_p * 0.9)
        total = qty * unit_price

        idx = len(rows)
        rows.append(
            {
                "transaction_id": f"TRX-{400001 + i}",
                "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
                "store_branch": branch,
                "cashier_id": f"KSR-{branch[:3]}-{int(rng.integers(1, 9)):02d}",
                "item_category": cat,
                "quantity": qty,
                "unit_price": unit_price,
                "discount_pct": 0,
                "total_amount": total,
                "payment_method": str(rng.choice(["Transfer", "Kredit", "Tunai"])),
            }
        )
        gt_rows.append({"row_index": idx, "is_anomaly": 1, "anomaly_type": "A3"})

    # 5. A4 — Pencilan Statistik Z-score > 3 (1,5% = 150 baris)
    for i in range(150):
        day_offset = int(rng.integers(0, days_span))
        hour = int(rng.integers(8, 21))
        ts = start_dt + timedelta(days=day_offset, hours=hour - 8, seconds=int(rng.integers(0, 3600)))
        branch = BRANCHES[int(rng.integers(0, len(BRANCHES)))]
        cat = CAT_KEYS[int(rng.integers(0, len(CAT_KEYS)))]
        _, max_p, max_q = CATEGORIES[cat]
        qty = max_q * int(rng.integers(6, 13))
        unit_price = _round_price(max_p * 1.15)
        total = qty * unit_price

        idx = len(rows)
        rows.append(
            {
                "transaction_id": f"TRX-{500001 + i}",
                "timestamp": ts.strftime("%Y-%m-%d %H:%M:%S"),
                "store_branch": branch,
                "cashier_id": f"KSR-{branch[:3]}-{int(rng.integers(1, 9)):02d}",
                "item_category": cat,
                "quantity": qty,
                "unit_price": unit_price,
                "discount_pct": 0,
                "total_amount": total,
                "payment_method": PAYMENTS[int(rng.integers(0, len(PAYMENTS)))],
            }
        )
        gt_rows.append({"row_index": idx, "is_anomaly": 1, "anomaly_type": "A4"})

    df_tx = pd.DataFrame(rows, columns=FEATURE_COLUMNS)
    df_gt = pd.DataFrame(gt_rows)
    return df_tx, df_gt


def save_dataset(output_dir: str | Path = "data", seed: int = 42) -> tuple[Path, Path]:
    """Simpan transactions_10k.csv dan ground_truth_10k.csv secara terpisah."""
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)
    df_tx, df_gt = generate_dataset(seed=seed)

    tx_path = out / "transactions_10k.csv"
    gt_path = out / "ground_truth_10k.csv"
    df_tx.to_csv(tx_path, index=False)
    df_gt.to_csv(gt_path, index=False)
    return tx_path, gt_path


if __name__ == "__main__":
    tx_file, gt_file = save_dataset(output_dir="../data", seed=42)
    print(f"Dataset tersimpan: {tx_file} | Ground truth: {gt_file}")
