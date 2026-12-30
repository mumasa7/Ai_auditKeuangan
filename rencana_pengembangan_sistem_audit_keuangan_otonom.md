# Rencana Pengembangan Aplikasi: Audit Keuangan Otonom Berbasis Arsitektur Multi-Agen Koreksi Mandiri

Dokumen ini merupakan panduan teknis *end-to-end* untuk membangun aplikasi web dan menjalankan eksperimen komparatif yang selaras dengan artikel prosiding **"Audit Keuangan Otonom Berbasis Arsitektur Multi-Agen Koreksi Mandiri untuk Deteksi Anomali Operasional Real-Time"**.

## 1. Tujuan & Ruang Lingkup Sistem

### Tujuan Utama
1. **Pembangkitan Dataset Semi-Sintetis Reproduksibel:** Menghasilkan 10.000 baris transaksi bisnis selama 6 bulan dengan *random seed* tetap serta injeksi 7% anomali terkontrol (kategori A1–A4) dan *ground truth* terpisah.
2. **Siklus Multi-Agen Koreksi Mandiri (*Self-Correcting Loop*):** Mengintegrasikan *Sensing Agent*, *Coder/Analyst Agent*, dan *Sandbox Verifier Agent* dengan mekanisme perbaikan otomatis hingga 3 iterasi.
3. **Eksekusi Kode Terisolasi:** Menghilangkan halusinasi numerik LLM melalui eksekusi skrip Python pada *sandbox* yang aman dan tervalidasi.
4. **Evaluasi Komparatif Otomatis:** Menghitung *Precision*, *Recall*, *F1-Score*, *Execution Success Rate* (ESR), dan waktu pemrosesan untuk mengisi Tabel 2 pada naskah prosiding secara objektif.

### Target Jadwal
* **Target Selesai Eksperimen & Demo Seminar:** Sebelum 21 Januari 2027 ($\pm$ 3 minggu pengembangan fokus).

---

## 2. Arsitektur Teknologi (*Tech Stack*)

| Lapisan / Komponen | Teknologi yang Direkomendasikan | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Backend & Orkestrator** | Python 3.11+, FastAPI, WebSockets | Mendukung orkestrasi siklus 3 agen dan *streaming* log eksekusi *real-time* ke antarmuka. |
| **Mesin LLM (Coder Agent)** | OpenAI API / Gemini API / Ollama (Lokal) | Menyintesis skrip audit Python dan melakukan perbaikan mandiri berdasarkan *traceback*. |
| **Sandbox Eksekusi Kode** | Docker Container / Subprocess Terisolasi (`pandas`, `numpy`, `scipy`) | Menjalankan kode audit Python dengan batas memori, *timeout*, dan keamanan sistem. |
| **Penyimpanan & Log** | SQLite / PostgreSQL + CSV/Parquet | Menyimpan dataset transaksi, *ground truth*, versi kode per iterasi, dan hasil evaluasi. |
| **Frontend (UI/UX)** | React + Tailwind CSS + Recharts (atau Streamlit untuk MVP cepat) | Menampilkan pratinjau data, *live self-correcting loop*, daftar anomali, dan grafik *benchmark*. |

---

## 3. Struktur Direktori Proyek

```text
auto-audit-multiagent/
├── docker-compose.yml                # Orkestrasi backend, frontend, & sandbox
├── .env.example                      # API key LLM, konfigurasi random seed & batas iterasi
├── README.md
│
├── data/
│   ├── transactions_10k.csv          # Dataset 10.000 baris (tanpa label ground truth)
│   └── ground_truth_10k.csv          # Label is_anomaly & anomaly_type (terpisah)
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py                   # Entrypoint FastAPI + WebSocket
│       ├── data_generator.py         # Generator 10.000 transaksi + injeksi A1–A4
│       ├── agents/
│       │   ├── sensing_agent.py      # Agen 1: Inspeksi skema & profil statistik awal
│       │   ├── coder_agent.py        # Agen 2: Sintesis & self-correction kode Python
│       │   └── sandbox_verifier.py   # Agen 3: Eksekusi terisolasi & validasi konsistensi
│       ├── baselines/
│       │   ├── rule_based.py         # Baseline 1: Skrip aturan statis
│       │   └── single_prompt_llm.py  # Baseline 2: Instruksi tunggal LLM tanpa sandbox
│       └── evaluator.py              # Hitung Precision, Recall, F1, ESR, & waktu
│
└── frontend/                         # Antarmuka Web (React / Streamlit)
    ├── Dockerfile
    └── src/
        ├── pages/
        │   ├── dataset_panel.tsx     # Tab 1: Generator & pratinjau 10.000 transaksi
        │   ├── agent_loop.tsx        # Tab 2: Live Self-Correcting Loop & Code Viewer
        │   ├── audit_report.tsx      # Tab 3: Daftar anomali A1–A4 & ekspor CSV/PDF
        │   └── benchmark.tsx         # Tab 4: Grafik & tabel evaluasi (Tabel 2)
```

---

## 4. Protokol Dataset & Injeksi Anomali (10.000 Baris)

Dataset dibangkitkan dengan `random_seed = 42` menggunakan 10 kolom utama (`transaction_id`, `timestamp`, `store_branch`, `cashier_id`, `item_category`, `quantity`, `unit_price`, `discount_pct`, `total_amount`, `payment_method`) dan 7% anomali:

| Kode | Kategori Anomali | Kondisi Injeksi | Proporsi (Jumlah Baris) |
| :--- | :--- | :--- | :--- |
| **A1** | Duplikasi Faktur | ID atau detail transaksi identik tercatat ganda dalam selisih waktu $< 5$ menit. | 2,0% (200 baris) |
| **A2** | Logika Bisnis | Diskon $> 100\%$, harga satuan negatif, atau `total_amount` tidak sesuai perkalian kuantitas. | 2,0% (200 baris) |
| **A3** | Waktu Operasional | Transaksi bernilai besar terjadi di luar jam operasional normal (01.00–04.00). | 1,5% (150 baris) |
| **A4** | Pencilan Statistik | Nominal atau kuantitas melebihi distribusi normal cabang/kategori ($Z\text{-score} > 3$). | 1,5% (150 baris) |

---

## 5. Tahapan Pengembangan (*Development Roadmap*)

### Fase 1: Generator Dataset & Infrastruktur Dasar (Hari 1–3)
* [x] Inisialisasi repositori proyek dan konfigurasi `docker-compose.yml` (+ `Makefile` native macOS `make dev`).
* [x] Implementasi `data_generator.py` untuk membangkitkan `transactions_10k.csv` dan `ground_truth_10k.csv` secara terpisah.
* [x] Verifikasi distribusi data normal (08.00–21.00) dan proporsi tepat 7% anomali A1–A4.

### Fase 2: Implementasi 3 Agen & *Self-Correcting Loop* (Hari 4–9)
* [x] **Agen 1 (`sensing_agent.py`):** Membaca metadata kolom, tipe data, rasio *missing value*, rentang waktu, dan statistik deskriptif per cabang dalam format JSON ringkas (hemat token).
* [x] **Agen 2 (`coder_agent.py`):** Menerima profil skema dari Agen 1 dan membangkitkan skrip Python untuk mendeteksi A1–A4 serta mengeluarkan daftar `transaction_id` anomali.
* [x] **Agen 3 (`sandbox_verifier.py`):** Mengeksekusi skrip di lingkungan terisolasi dengan batas *timeout* 30 detik dan batas memori (`resource.setrlimit`). Jika muncul *runtime error* atau format keluaran tidak sesuai, kirim *traceback* kembali ke Agen 2 (maksimal 3 iterasi).

### Fase 3: Implementasi Baseline & Evaluator Komparatif (Hari 10–13)
* [x] Implementasi **Baseline 1 (`rule_based.py`)** dengan aturan statis standar.
* [x] Implementasi **Baseline 2 (`single_prompt_llm.py`)** dengan simulasi *batch* instruksi tunggal tanpa eksekusi kode.
* [x] Implementasi `evaluator.py` untuk menghitung:
  * $\text{Precision} = \frac{TP}{TP + FP}$
  * $\text{Recall} = \frac{TP}{TP + FN}$
  * $\text{F1-Score} = \frac{2 \times (\text{Precision} \times \text{Recall})}{\text{Precision} + \text{Recall}}$
  * *Execution Success Rate* (ESR) dan waktu pemrosesan rata-rata (detik).
* [x] Jalankan eksperimen dan salin hasil aktualnya ke **Tabel 2** pada naskah `.docx`.

### Fase 4: Antarmuka Web & Visualisasi Demo (Hari 14–18)
* [x] Bangun 4 tab antarmuka (*Dataset*, *Live Self-Correcting Loop*, *Laporan Audit*, dan *Benchmark Evaluasi*).
* [x] Tambahkan fitur *Code Viewer* (riwayat `v1`/`v2`/`v3`) dan *Console Log* agar audiens seminar dapat melihat langsung proses agen memperbaiki galat kodenya sendiri.

### Fase 5: Pengujian Akhir & Persiapan Presentasi (Hari 19–21)
* [x] Uji reproduksibilitas eksperimen pada 3–5 kali pengulangan (terverifikasi 3x run + logging SQLite).
* [ ] Ambil tangkapan layar (*screenshot*) hasil audit dan grafik perbandingan untuk dimasukkan ke *slide* presentasi seminar.

---

## 6. Checklist Kesiapan Eksperimen & Demo Seminar
* [x] Dataset 10.000 baris terbangkit dengan *random seed* tetap dan *ground truth* terpisah.
* [x] Siklus *self-correction* terbukti mampu memperbaiki galat sintaksis/logika dalam $\le 3$ iterasi.
* [x] Nilai **Tabel 2** (*Precision*, *Recall*, *F1-Score*, ESR, Waktu) sudah terisi penuh dari hasil pengujian aktual pada naskah `.docx`.
* [x] Skenario demo *live* (3–5 menit) siap dijalankan dari unggah/generate data hingga ekspor laporan audit.