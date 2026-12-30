# FinAudit AI — Audit Keuangan Otonom Multi-Agen

Implementasi *end-to-end* sesuai dokumen [rencana_pengembangan_sistem_audit_keuangan_otonom.md](./rencana_pengembangan_sistem_audit_keuangan_otonom.md) untuk artikel prosiding **Audit Keuangan Otonom Berbasis Arsitektur Multi-Agen Koreksi Mandiri untuk Deteksi Anomali Operasional Real-Time**.

## Struktur Proyek
- `backend/` — FastAPI + WebSocket orchestrator, `data_generator.py`, 3 agen (`sensing_agent.py`, `coder_agent.py`, `sandbox_verifier.py`), 2 baseline (`rule_based.py`, `single_prompt_llm.py`), dan `evaluator.py`.
- `frontend/` — Antarmuka React + TypeScript + Tailwind CSS + Recharts (Vite).
- `data/` — Lokasi keluaran `transactions_10k.csv` dan `ground_truth_10k.csv` (terpisah).
- `Makefile` — Standar perintah native macOS (`make setup`, `make dev`, `make generate-data`, `make build`).
- `finaudit_ai_beta_v1_0.html` — Prototipe *standalone* satu file HTML (bisa dibuka langsung di browser atau dihubungkan ke backend FastAPI WebSocket).

## Menjalankan Secara Native di macOS (Tanpa Docker)

### 1. Persiapan Dependency (Sekali Saja)
```bash
make setup
```
Perintah ini akan membuat virtualenv Python 3.12 dengan `uv` di `backend/.venv` dan menginstal package npm di `frontend/node_modules`.

### 2. Jalankan Seluruh Service
```bash
make dev
```
Seluruh service berjalan paralel dalam satu terminal:
- **Backend FastAPI & WebSocket:** `http://127.0.0.1:8000` (Swagger: `/docs`)
- **Frontend React/Vite:** `http://127.0.0.1:5173`

Tekan `Ctrl+C` untuk menghentikan semua service sekaligus (`trap 'kill 0' SIGINT`).

### 3. Bangkitkan Dataset 10.000 Baris (Opsional)
```bash
make generate-data
```
File `data/transactions_10k.csv` dan `data/ground_truth_10k.csv` akan tersimpan secara terpisah.

# Ai_auditKeuangan
