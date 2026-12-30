# Panduan Referensi & Kesiapan Paparan Seminar

Dokumen ini diselaraskan dengan **`Artikel_Prosiding_MTI_UNPAM_Audit_Keuangan_Otonom.docx`** dan aplikasi **`FinAudit`**.

## Ringkasan Klaster Referensi (30 Sumber OpenAlex)

| Klaster Tema | Rentang Sitasi | Fokus Utama untuk Paparan |
| :--- | :---: | :--- |
| Deteksi Kecurangan & Anomali Keuangan | `[1]`–`[7]` | Keterbatasan aturan statis & audit manual; peran ML dan *outlier detection*. |
| Dataset Transaksi Semi-Sintetis | `[8]`–`[10]` | Justifikasi privasi data keuangan dan validasi kualitas dataset sintetis. |
| LLM di Bidang Keuangan & Jejak Audit | `[11]`–`[14]` | Peluang LLM di akuntansi/keuangan serta pentingnya *audit trails* (SQLite). |
| Risiko Halusinasi & Penalaran Bertahap | `[15]`–`[18]` | Bahaya halusinasi numerik LLM *single-prompt* dan perlunya verifikasi eksternal. |
| Agen Otonom & Orkestrasi Multi-Agen | `[19]`–`[23]` | Arsitektur referensi AutoGen, ReAct, dan keunggulan kolaborasi multi-agen. |
| Koreksi Mandiri & *Self-Debugging* | `[24]`–`[26]` | Umpan balik *traceback* iteratif (Reflexion & *self-debugging* hingga 3 iterasi). |
| Eksekusi Kode & Agen Data Tabular | `[27]`–`[30]` | Keunggulan eksekusi kode Python di *sandbox* terisolasi untuk data tabular. |

## Poin Tanya-Jawab (Q&A) Siap Pakai Saat Paparan

1. **Mengapa menggunakan dataset semi-sintetis, bukan data riil perusahaan?**
   Data transaksi internal bersifat rahasia dan tidak tersedia publik. Pendekatan semi-sintetis terkontrol (`random seed = 42`, 10.000 baris, 7% anomali A1–A4, *ground truth* terpisah) memungkinkan evaluasi objektif dan reproduksibel sesuai praktik riset `[8]`–`[10]`.
2. **Mengapa tidak langsung menyuruh LLM menghitung anomali dari CSV?**
   LLM *single-prompt* rentan mengalami halusinasi numerik dan keterbatasan konteks token pada ribuan baris transaksi `[15]`–`[17]`. Dengan meminta agen **menulis skrip Python lalu mengeksekusinya di *sandbox*** `[27]`, hasil kalkulasi bersifat deterministik dan bebas halusinasi.
3. **Apa bukti bahwa mekanisme koreksi mandiri (*self-correction*) benar-benar berjalan?**
   Pada skenario simulasi galat *runtime* iterasi pertama (`KeyError: 'txn_timestamp'`), *Sandbox Verifier* menangkap *traceback* dan mengirimkannya kembali ke *Coder Agent*. Pada iterasi kedua, skrip diperbaiki otomatis, lulus verifikasi, dan kedua versi kode (`v1` & `v2`) tersimpan di SQLite `data/finaudit.db` `[13]`, `[24]`, `[25]`.
4. **Mengapa skor FinAudit mencapai 100% pada Tabel 5?**
   Dataset bersifat semi-sintetis dengan pola anomali A1–A4 yang terdefinisi jelas dan *ground truth* terpisah. Hal ini juga disebutkan secara jujur sebagai keterbatasan penelitian pada bagian *Hasil dan Diskusi*, sehingga pengujian lanjutan pada data operasional riil menjadi agenda berikutnya.
5. **Apa arti tanda bintang (`*`) pada Baseline 2?**
   `Baseline 2: Single-Prompt LLM*` dimodelkan sebagai simulasi terkontrol keterbatasan konteks dan halusinasi numerik tanpa *sandbox*, dengan ESR 72,0% dan waktu 14,85 detik.

---

## [1] Financial Fraud Detection Based on Machine Learning: A Systematic Literature Review

- **Sitasi IEEE:** [1] A. Ali, S. B. A. Razak, S. H. Othman, dkk., "Financial Fraud Detection Based on Machine Learning: A Systematic Literature Review," Applied Sciences, 2022, doi: 10.3390/app12199637.
- **Penulis:** Abdulalem Ali, Shukor Bin Abd Razak, Siti Hajar Othman, Taiseer Abdalla Elfadil Eisa, Arafat Al-Dhaqm, Maged Nasser dkk.
- **Tahun / Venue:** 2022 — Applied Sciences
- **DOI / URL:** https://doi.org/10.3390/app12199637
- **OpenAlex ID:** https://openalex.org/W4297347671
- **Jumlah Sitasi (OpenAlex):** 875
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Tinjauan sistematis deteksi kecurangan keuangan berbasis machine learning dan tantangan ketidakseimbangan kelas pada data transaksi.

**Abstrak (OpenAlex):**
> Financial fraud, considered as deceptive tactics for gaining financial benefits, has recently become a widespread menace in companies and organizations. Conventional techniques such as manual verifications and inspections are imprecise, costly, and time consuming for identifying such fraudulent activities. With the advent of artificial intelligence, machine-learning-based approaches can be used intelligently to detect fraudulent transactions by analyzing a large number of financial data. Therefore, this paper attempts to present a systematic literature review (SLR) that systematically reviews and synthesizes the existing literature on machine learning (ML)-based fraud detection. Particularly, the review employed the Kitchenham approach, which uses well-defined protocols to extract and synthesize the relevant articles; it then report the obtained results. Based on the specified search strategies from popular electronic database libraries, several studies have been gathered. After inclusion/exclusion criteria, 93 articles were chosen, synthesized, and analyzed. The review summarizes popular ML techniques used for fraud detection, the most popular fraud type, and evaluation metrics. The reviewed articles showed that support vector machine (SVM) and artificial neural network (ANN) are popular ML algorithms used for fraud detection, and credit card fraud is the most popular fraud type addressed using ML techniques. The paper finally presents main issues, gaps, and limitations in financial fraud detection areas and suggests possible areas for future research.

---

## [2] Performance of machine learning techniques in the detection of financial frauds

- **Sitasi IEEE:** [2] I. Sadgali, N. Sael, dan F. Benabbou, "Performance of machine learning techniques in the detection of financial frauds," Procedia Computer Science, 2019, doi: 10.1016/j.procs.2019.01.007.
- **Penulis:** Imane Sadgali, Nawal Sael, Faouzia Benabbou
- **Tahun / Venue:** 2019 — Procedia Computer Science
- **DOI / URL:** https://doi.org/10.1016/j.procs.2019.01.007
- **OpenAlex ID:** https://openalex.org/W2917802572
- **Jumlah Sitasi (OpenAlex):** 246
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Perbandingan kinerja teknik machine learning untuk mendeteksi fraud keuangan secara otomatis.

**Abstrak (OpenAlex):**
> Financial fraud presents more and more threat that has serious consequences in the financial sector. As a result, financial institutions are forced to continually im-prove their fraud detection systems. In recent years, several studies have used machine learning and data mining techniques to provide solutions to this problem. In this paper, we propose a state of art on various fraud techniques, as well as de-tection and prevention techniques proposed in the literature such as classification, clustering, and regression. The aim of this study is to identify the techniques and methods that give the best results that have been perfected so far.

---

## [3] Financial fraud detection through the application of machine learning techniques: a literature review

- **Sitasi IEEE:** [3] L. H. Aros, L. X. B. Molano, F. G. Portela, dkk., "Financial fraud detection through the application of machine learning techniques: a literature review," Humanities and Social Sciences Communications, 2024, doi: 10.1057/s41599-024-03606-0.
- **Penulis:** Ludivia Hernández Aros, Luisa Ximena Bustamante Molano, Fernando Gutierrez Portela, John Johver Moreno Hernández, Mario Samuel Rodríguez Barrero
- **Tahun / Venue:** 2024 — Humanities and Social Sciences Communications
- **DOI / URL:** https://doi.org/10.1057/s41599-024-03606-0
- **OpenAlex ID:** https://openalex.org/W4402194596
- **Jumlah Sitasi (OpenAlex):** 424
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Tinjauan literatur terbaru mengenai penerapan machine learning pada deteksi anomali dan kecurangan keuangan.

**Abstrak (OpenAlex):**
> Financial fraud negatively impacts organizational administrative processes, particularly affecting owners and/or investors seeking to maximize their profits. Addressing this issue, this study presents a literature review on financial fraud detection through machine learning techniques. The PRISMA and Kitchenham methods were applied, and 104 articles published between 2012 and 2023 were examined. These articles were selected based on predefined inclusion and exclusion criteria and were obtained from databases such as Scopus, IEEE Xplore, Taylor & Francis, SAGE, and ScienceDirect. These selected articles, along with the contributions of authors, sources, countries, trends, and datasets used in the experiments, were used to detect financial fraud and its existing types. Machine learning models and metrics were used to assess performance. The analysis indicated a trend toward using real datasets. Notably, credit card fraud detection models are the most widely used for detecting credit card loan fraud. The information obtained by different authors was acquired from the stock exchanges of China, Canada, the United States, Taiwan, and Tehran, among other countries. Furthermore, the usage of synthetic data has been low (less than 7% of the employed datasets). Among the leading contributors to the studies, China, India, Saudi Arabia, and Canada remain prominent, whereas Latin American countries have few related publications.

---

## [4] A Review on Financial Fraud Detection using AI and Machine Learning

- **Sitasi IEEE:** [4] P. Kamuangu, "A Review on Financial Fraud Detection using AI and Machine Learning," Journal of Economics, Finance and Accounting Studies, 2024, doi: 10.32996/jefas.2024.6.1.7.
- **Penulis:** Paulin Kamuangu
- **Tahun / Venue:** 2024 — Journal of Economics, Finance and Accounting Studies
- **DOI / URL:** https://doi.org/10.32996/jefas.2024.6.1.7
- **OpenAlex ID:** https://openalex.org/W4391734419
- **Jumlah Sitasi (OpenAlex):** 117
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Sintesis peran AI dan machine learning dalam meningkatkan akurasi pengawasan transaksi bisnis modern.

**Abstrak (OpenAlex):**
> This study thoroughly explores advanced approaches for addressing financial fraud, focusing on the effectiveness of Machine Learning (ML) and Artificial Intelligence (AI). Recognizing the drawbacks of outdated methods, the examination aims to analyze the current situation, closely examining the efficiency and limitations of ML and AI techniques while mapping out intricate directions for future research. We delve into the intricate history of financial fraud, uncovering the inherent constraints embedded in conventional rule-based and manual detection approaches. Then, machine learning (ML) and artificial intelligence (AI) are discussed, highlighting significant research and successful implementations that have transformed the field of fraud detection. While analyzing the assessment metrics, we use various measures such as accuracy, precision, recall, F1 score, and the enigmatic ROC-AUC. Then, diverse ML and AI algorithms are introduced, including the mysterious Random Forest, the reliable Support Vector Machines (SVM), and the complex neural networks. As comparative analysis unfurls, uncovering the strengths and weaknesses inherent in distinct ML and AI systems. Beyond the limits of performance measures, our interpretation transcends, diving into the real-world ramifications and the labyrinth of possible routes for refinement and advancement.

---

## [5] Research on the Application of Machine Learning in Financial Anomaly Detection

- **Sitasi IEEE:** [5] Q. Wang, "Research on the Application of Machine Learning in Financial Anomaly Detection," iBusiness, 2024, doi: 10.4236/ib.2024.164012.
- **Penulis:** Qiye Wang
- **Tahun / Venue:** 2024 — iBusiness
- **DOI / URL:** https://doi.org/10.4236/ib.2024.164012
- **OpenAlex ID:** https://openalex.org/W4404832955
- **Jumlah Sitasi (OpenAlex):** 8
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Penerapan algoritma machine learning pada deteksi anomali keuangan operasional.

**Abstrak (OpenAlex):**
> Financial anomaly detection is crucial for maintaining market order and protecting investor interests. This study explores the application of machine learning in financial anomaly detection. Using comparative analysis, the research contrasts traditional statistical methods with various types of machine learning algorithms in financial anomaly detection performance. The study covers supervised learning, unsupervised learning, and deep learning methods, analyzing their advantages and limitations in handling high-dimensional financial data and identifying complex fraud patterns. The research finds that ensemble learning methods perform exceptionally well in balancing detection accuracy and model interpretability. However, the study also highlights challenges in machine learning applications, such as sample imbalance and model generalization issues. To address these problems, the study introduces hybrid models that combine domain knowledge with data-driven approaches. Finally, the research discusses the potential of explainable artificial intelligence in enhancing the credibility of financial anomaly detection. This study provides new insights for improving the effectiveness and efficiency of financial anomaly detection.

---

## [6] Blockchain-Data Mining Fusion for Financial Anomaly Detection: A Brief Review

- **Sitasi IEEE:** [6] H. T. Tien, K. Tran-Trung, dan V. T. Hoang, "Blockchain-Data Mining Fusion for Financial Anomaly Detection: A Brief Review," Procedia Computer Science, 2024, doi: 10.1016/j.procs.2024.04.047.
- **Penulis:** Huy Tran Tien, Kiet Tran-Trung, Vinh Truong Hoang
- **Tahun / Venue:** 2024 — Procedia Computer Science
- **DOI / URL:** https://doi.org/10.1016/j.procs.2024.04.047
- **OpenAlex ID:** https://openalex.org/W4399202573
- **Jumlah Sitasi (OpenAlex):** 25
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Integrasi penambangan data untuk memperkuat auditabilitas dan deteksi anomali transaksi.

**Abstrak (OpenAlex):**
> Financial anomalies must be detected in order for financial institutions and regulatory bodies to manage risks and avoid fraudulent behavior. Financial anomaly detection is the practice of identifying unexpected or irregular financial transactions or patterns that may indicate fraudulent behavior or errors. It is crucial in today's digital era to prevent fraud, limit financial losses, and maintain secure financial systems. Various types of financial anomalies, such as credit card fraud, money laundering, financial statement fraud, and cryptocurrency fraud, pose significant risks to individuals and organizations. This review critically evaluates a selected research article on the use of blockchain technology in conjunction with data mining techniques to detect financial anomalies. The paper employs the case study method to demonstrate how well the suggested integrated system works in spotting financial anomalies. This review evaluates the article's methodology and conclusions and discusses its implications for practice. The report claims that merging data mining methods with blockchain technology can increase the precision and effectiveness of financial anomaly identification. This research advances knowledge about how block-chain technology and data mining techniques can be used to find financial abnormalities while also offering suggestions for further study and use.

---

## [7] Outlier Detection Algorithms and Autoencoders for Financial Anomaly Detection

- **Sitasi IEEE:** [7] B. Yüksel dan O. Gayret, "Outlier Detection Algorithms and Autoencoders for Financial Anomaly Detection," Signal Processing and Communications Applications Conference (SIU), 2026, doi: 10.1109/siu71813.2026.11637069.
- **Penulis:** Burak Yüksel, Onuralp Gayret
- **Tahun / Venue:** 2026 — Signal Processing and Communications Applications Conference (SIU)
- **DOI / URL:** https://doi.org/10.1109/siu71813.2026.11637069
- **OpenAlex ID:** https://openalex.org/W7202156732
- **Jumlah Sitasi (OpenAlex):** 0
- **Bagian Artikel:** Pendahuluan & Hasil
- **Apa yang Dikutip:** Penggunaan algoritma outlier detection untuk mengidentifikasi pencilan statistik pada data keuangan.

**Abstrak (OpenAlex):**
> This study aims to detect errors or suspicious patterns in the data reported by financial institutions to the Risk Center as part of a regulatory obligation before the reporting process is completed. The primary objective is to prevent erroneous notifications, improve data quality at the source, and minimize operational risks by establishing an early warning mechanism. Within the scope of this study, machine learning and deep learning techniques are applied to identify anomalies in daily credit reporting data submitted by financial institutions. Key attributes requested by the Risk Center during the reporting process—such as loan type, maturity, loan amount, and reporting date—are used as primary features in the modeling stage. Inconsistencies, data integrity violations, or rule-breaking transactions occurring between these reported fields are flagged as anomalies by the model. Regulatory frameworks require financial institutions to maintain high data accuracy when reporting to the Risk Center. If the anomaly rate in daily notifications exceeds 5%, the relevant financial institution may face regulatory sanctions. Therefore, early detection of anomalous records is critical for maintaining compliance and ensuring data reliability. The proposed approach enables financial institutions to identify potential anomalies before the data is officially reported to the Risk Center, allowing institutions to correct erroneous records at the source. As a result, the system contributes to improving data quality, reducing operational risks, and preventing potential regulatory penalties.

---

## [8] FraudAmmo: Large Scale Synthetic Transactional Dataset for Payment Fraud Detection

- **Sitasi IEEE:** [8] K. Ramachandran, K. Kayathwal, H. Wadhwa, dkk., "FraudAmmo: Large Scale Synthetic Transactional Dataset for Payment Fraud Detection," International Joint Conference on Neural Networks (IJCNN), 2023, doi: 10.1109/ijcnn54540.2023.10191990.
- **Penulis:** Karthikeswaren Ramachandran, Kanishka Kayathwal, Hardik Wadhwa, Gaurav Dhama
- **Tahun / Venue:** 2023 — International Joint Conference on Neural Networks (IJCNN)
- **DOI / URL:** https://doi.org/10.1109/ijcnn54540.2023.10191990
- **OpenAlex ID:** https://openalex.org/W4385484677
- **Jumlah Sitasi (OpenAlex):** 3
- **Bagian Artikel:** Metode (Dataset)
- **Apa yang Dikutip:** Referensi pendekatan dataset transaksi sintetis berskala besar untuk pengujian sistem deteksi kecurangan pembayaran.

**Abstrak (OpenAlex):**
> Global losses due to payment fraud have tripled from $9.84 billion in 2011 to $32.39 billion in 2020 and are expected to reach $40.62 billion by 2027. In addition to the financial losses, fraud negatively impacts brand reputation and leads to a bad customer experience. Advanced machine learning has been actively adopted to tackle the fraud detection problem at scale. However, the scarcity of open datasets leads to less reproducible research, especially in the payments domain. We have released a synthetic transactional dataset, FraudAmmo, containing 3 million transactions, synthetically generated from real-world datasets. FraudAmmo is diverse with respect to transactional channels, geography, customer, and fraud types. We leverage the idea of privacy preservation in tabular Generative Adversarial Neural Networks (GANs) to generate FraudAmmo. In addition to privacy-preserved GANs, we have applied certain checks to ensure the customer's differential privacy. The quality of the generated dataset is evaluated on various metrics including machine learning efficacy, statistical similarity, and privacy preservability. We have also benchmarked our results on FraudAmmo using machine learning algorithms such as bagging, boosting, MLP, and logistic regression. To the best of our knowledge, this is the first large-scale synthetic fraud transaction dataset that aims to aid academia and research groups in developing and validating their fraud detection models. The dataset can be found here - https://github.com/karthi2107/FraudAmmo

---

## [9] Stacking Model for Financial Fraud Detection with Synthetic Data

- **Sitasi IEEE:** [9] Z. Fu, "Stacking Model for Financial Fraud Detection with Synthetic Data," Atlantis Highlights in Intelligent Systems, 2022, doi: 10.2991/978-94-6463-030-5_8.
- **Penulis:** Zichuan Fu
- **Tahun / Venue:** 2022 — Atlantis Highlights in Intelligent Systems
- **DOI / URL:** https://doi.org/10.2991/978-94-6463-030-5_8
- **OpenAlex ID:** https://openalex.org/W4311879215
- **Jumlah Sitasi (OpenAlex):** 3
- **Bagian Artikel:** Metode (Dataset)
- **Apa yang Dikutip:** Justifikasi penggunaan data sintetis untuk menjaga kerahasiaan data transaksi riil selama eksperimen.

**Abstrak (OpenAlex):**
> With the fast pace development of the Internet nowadays, financial frauds have also emerged continuously, which has seriously affected the development of the financial sector. Due to the lack of data in the financial field and the loose structure of transaction information, financial fraud detection remains a significant challenge. Based on the traditional machine learning model, this paper combines the three basic logistic regression models, support vector machine and random forest, and designs a two-layer stacking prediction model to detect financial transaction fraud. For unbalanced samples, this article uses up-sampling, under-sampling, and fusion methods to test and help search for optimal parameters through GridSearchcv. The final experiment shows that the Stacking model has a 97% recall rate and 87% accuracy for fraud samples on synthetic financial datasets. It can quickly detect most fraud samples while keeping false positives within a reasonable range. The model designed in this paper enriches the research of model fusion in financial fraud detection.

---

## [10] Validating SFinDSet: A High-Quality Synthetic Dataset for Financial Fraud Detection

- **Sitasi IEEE:** [10] M. N. Ado, S. M. Abdulhamid, dan I. Ismaila, "Validating SFinDSet: A High-Quality Synthetic Dataset for Financial Fraud Detection," International Journal of Innovative Science and Research Technology (IJISRT), 2026, doi: 10.38124/ijisrt/26jan950.
- **Penulis:** Muhammad Nuraddeen Ado, Shafi’i Muhammad Abdulhamid, Idris Ismaila
- **Tahun / Venue:** 2026 — International Journal of Innovative Science and Research Technology (IJISRT)
- **DOI / URL:** https://doi.org/10.38124/ijisrt/26jan950
- **OpenAlex ID:** https://openalex.org/W7132848041
- **Jumlah Sitasi (OpenAlex):** 0
- **Bagian Artikel:** Metode (Dataset)
- **Apa yang Dikutip:** Validasi kualitas dataset sintetis agar distribusi statistiknya tetap menyerupai data operasional.

**Abstrak (OpenAlex):**
> Financial fraud remains a persistent and evolving threat, requiring robust machine learning (ML) models for effective detection. However, access to real-world financial transaction data is limited due to privacy restrictions and regulatory concerns, creating a gap in fraud detection research. This study introduces SFinDSet, a synthetic financial transaction dataset designed to simulate real-world banking operations for fraud detection, money laundering prevention, and financial risk assessment. The dataset's reliability was assessed through exploratory data analysis (EDA) and validated using anomaly detection techniques. To benchmark its performance, SFinDSet was evaluated against two established datasets: BankDSet (a real-world financial dataset) and SynFraudDataset (a synthetic fraud dataset). Various ML models, including Systematic Detection (SyD), Random Forest (RF), Isolation Forest (IF), DBSCAN, SVM, and PCA, were tested across these datasets. The results demonstrated that SyD achieved 100% recall, effectively detecting fraud while minimizing false negatives—outperforming traditional models, which exhibited high false negative rates. These findings validate SFinDSet as a reliable benchmark dataset, highlighting the critical role of synthetic financial datasets in advancing fraud detection research.

---

## [11] BloombergGPT: A Large Language Model for Finance

- **Sitasi IEEE:** [11] S. Wu, O. İrsoy, S. Z. Lu, dkk., "BloombergGPT: A Large Language Model for Finance," arXiv preprint arXiv:2303.17564, 2023, doi: 10.48550/arxiv.2303.17564.
- **Penulis:** Shijie Wu, Ozan İrsoy, Steven Z. Lu, Vadim Dabravolski, Mark H. Dredze, Sebastian Gehrmann dkk.
- **Tahun / Venue:** 2023 — arXiv preprint arXiv:2303.17564
- **DOI / URL:** https://doi.org/10.48550/arxiv.2303.17564
- **OpenAlex ID:** https://openalex.org/W4361866125
- **Jumlah Sitasi (OpenAlex):** 2674
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Bukti potensi dan keterbatasan model bahasa besar (LLM) domain keuangan (BloombergGPT).

**Abstrak (OpenAlex):**
> The use of NLP in the realm of financial technology is broad and complex, with applications ranging from sentiment analysis and named entity recognition to question answering. Large Language Models (LLMs) have been shown to be effective on a variety of tasks; however, no LLM specialized for the financial domain has been reported in literature. In this work, we present BloombergGPT, a 50 billion parameter language model that is trained on a wide range of financial data. We construct a 363 billion token dataset based on Bloomberg's extensive data sources, perhaps the largest domain-specific dataset yet, augmented with 345 billion tokens from general purpose datasets. We validate BloombergGPT on standard LLM benchmarks, open financial benchmarks, and a suite of internal benchmarks that most accurately reflect our intended usage. Our mixed dataset training leads to a model that outperforms existing models on financial tasks by significant margins without sacrificing performance on general LLM benchmarks. Additionally, we explain our modeling choices, training process, and evaluation methodology. We release Training Chronicles (Appendix C) detailing our experience in training BloombergGPT.

---

## [12] Triple-Entry Accounting as a Means of Auditing Large Language Models

- **Sitasi IEEE:** [12] K. Sgantzos, M. A. Hemairy, P. Tzavaras, dkk., "Triple-Entry Accounting as a Means of Auditing Large Language Models," Journal of Risk and Financial Management, 2023, doi: 10.3390/jrfm16090383.
- **Penulis:** Konstantinos Sgantzos, Mohamed Al Hemairy, Panagiotis Tzavaras, Spyridon Stelios
- **Tahun / Venue:** 2023 — Journal of Risk and Financial Management
- **DOI / URL:** https://doi.org/10.3390/jrfm16090383
- **OpenAlex ID:** https://openalex.org/W4386220639
- **Jumlah Sitasi (OpenAlex):** 36
- **Bagian Artikel:** Metode & Diskusi
- **Apa yang Dikutip:** Konsep akuntansi dan jejak audit sebagai mekanisme verifikasi terhadap keluaran model bahasa besar.

**Abstrak (OpenAlex):**
> The usage of Large Language Models (LMMs) and their exponential progress has created a Cambrian Explosion in the development of new tools for almost every field of science and technology, but also presented significant concerns regarding the AI ethics and creation of sophisticated malware and phishing attacks. Moreover, several worries have arisen in the field of dataset collection and intellectual property in that many datasets may exist without the license of the respective owners. Triple-Entry Accounting (TEA) has been proposed by Ian Grigg to increase transparency, accountability, and security in financial transactions. This method expands upon the traditional double-entry accounting system, which records transactions as debits and credits in two separate ledgers, by incorporating a third ledger as an independent verifier via a digitally signed receipt. The utilization of a digital signature provides evidentiary power to the receipt, thus reducing the accounting problem to one of the presence or absence of the receipt. The integrity issues associated with double-entry accounting can be addressed by allowing the parties involved in the transaction to share the records with an external auditor. This manuscript proposes a novel methodology to apply triple-entry accounting records on a publicly accessed distributed ledger technology medium to control the queries of LLMs in order to discourage malicious acts and ensure intellectual property rights.

---

## [13] Audit Trails for Accountability in Large Language Models

- **Sitasi IEEE:** [13] V. Ojewale, H. Suresh, dan S. Venkatasubramanian, "Audit Trails for Accountability in Large Language Models," arXiv preprint, 2026, doi: 10.48550/arxiv.2601.20727.
- **Penulis:** Victor Ojewale, Harini Suresh, Suresh Venkatasubramanian
- **Tahun / Venue:** 2026 — arXiv
- **DOI / URL:** https://doi.org/10.48550/arxiv.2601.20727
- **OpenAlex ID:** https://openalex.org/W7126056487
- **Jumlah Sitasi (OpenAlex):** 59
- **Bagian Artikel:** Metode (SQLite Log)
- **Apa yang Dikutip:** Pentingnya audit trails (jejak audit versi kode dan log eksekusi) untuk akuntabilitas agen LLM.

**Abstrak (OpenAlex):**
> Large language models (LLMs) are increasingly embedded in consequential decisions across healthcare, finance, employment, and public services. Yet accountability remains fragile because process transparency is rarely recorded in a durable and reviewable form. We propose LLM audit trails as a sociotechnical mechanism for continuous accountability. An audit trail is a chronological, tamper-evident, context-rich ledger of lifecycle events and decisions that links technical provenance (models, data, training and evaluation runs, deployments, monitoring) with governance records (approvals, waivers, and attestations), so organizations can reconstruct what changed, when, and who authorized it. This paper contributes: (1) a lifecycle framework that specifies event types, required metadata, and governance rationales; (2) a reference architecture with lightweight emitters, append only audit stores, and an auditor interface supporting cross organizational traceability; and (3) a reusable, open-source Python implementation that instantiates this audit layer in LLM workflows with minimal integration effort. We conclude by discussing limitations and directions for adoption.

---

## [14] Large Language Models in Accounting and Financial Research: A Review of Applications in Accounting-related Text Analysis

- **Sitasi IEEE:** [14] Y. Hao, "Large Language Models in Accounting and Financial Research: A Review of Applications in Accounting-related Text Analysis," Advances in Economics, Management and Political Sciences, 2025, doi: 10.54254/2754-1169/2025.bl24036.
- **Penulis:** Yan Hao
- **Tahun / Venue:** 2025 — Advances in Economics, Management and Political Sciences
- **DOI / URL:** https://doi.org/10.54254/2754-1169/2025.bl24036
- **OpenAlex ID:** https://openalex.org/W4411354754
- **Jumlah Sitasi (OpenAlex):** 0
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Tinjauan aplikasi LLM dalam riset akuntansi dan keuangan operasional.

**Abstrak (OpenAlex):**
> With the rapid advancement of large language models (LLM) technologies, new technical support and research paradigms have emerged for traditional accounting and finance studies. Despite these opportunities, scholars in the fields of accounting and finance often encounter challenges when navigating the extensive and complex domain knowledge of large language models, as well as the ever-evolving academic literature. To address this gap, this paper conducts a qualitative survey on the applications of large language models in early accounting and finance researches. This paper is structured into three main sections. First, it delves into the definition, underlying principles, and developmental trajectory of large language models. Second, it synthesizes the latest research on large language models applications in accounting and finance, categorizing these studies into three major domains, including sentiment analysis, report analysis and practical works. Finally, the paper highlights emerging trends and potential research directions, aiming to provide a comprehensive guide for future scholarly exploration in this dynamic field. Although it still has many shortcomings such as high cost and black box of process, the application of large language modeling provides a new technical support for text analysis in accounting and financial research, and also improves the actual efficiency of accounting and auditing.

---

## [15] A Survey on Hallucination in Large Language Models: Principles, Taxonomy, Challenges, and Open Questions

- **Sitasi IEEE:** [15] L. Huang, W. Yu, W. Ma, dkk., "A Survey on Hallucination in Large Language Models: Principles, Taxonomy, Challenges, and Open Questions," ACM Transactions on Information Systems, 2025, doi: 10.1145/3703155.
- **Penulis:** Lei Huang, Weijiang Yu, Weitao Ma, Weihong Zhong, Zhangyin Feng, Haotian Wang dkk.
- **Tahun / Venue:** 2025 — ACM Transactions on Information Systems
- **DOI / URL:** https://doi.org/10.1145/3703155
- **OpenAlex ID:** https://openalex.org/W4404534210
- **Jumlah Sitasi (OpenAlex):** 8476
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Taksonomi, penyebab, dan risiko halusinasi pada LLM yang berbahaya bila dipakai langsung untuk perhitungan numerik audit.

**Abstrak (OpenAlex):**
> The emergence of large language models (LLMs) has marked a significant breakthrough in natural language processing (NLP), fueling a paradigm shift in information acquisition. Nevertheless, LLMs are prone to hallucination, generating plausible yet nonfactual content. This phenomenon raises significant concerns over the reliability of LLMs in real-world information retrieval (IR) systems and has attracted intensive research to detect and mitigate such hallucinations. Given the open-ended general-purpose attributes inherent to LLMs, LLM hallucinations present distinct challenges that diverge from prior task-specific models. This divergence highlights the urgency for a nuanced understanding and comprehensive overview of recent advances in LLM hallucinations. In this survey, we begin with an innovative taxonomy of hallucination in the era of LLM and then delve into the factors contributing to hallucinations. Subsequently, we present a thorough overview of hallucination detection methods and benchmarks. Our discussion then transfers to representative methodologies for mitigating LLM hallucinations. Additionally, we delve into the current limitations faced by retrieval-augmented LLMs in combating hallucinations, offering insights for developing more robust IR systems. Finally, we highlight the promising research directions on LLM hallucinations, including hallucination in large vision-language models and understanding of knowledge boundaries in LLM hallucinations.

---

## [16] Siren’s Song in the AI Ocean: A Survey on Hallucination in Large Language Models

- **Sitasi IEEE:** [16] Y. Zhang, Y. Li, L. Cui, dkk., "Siren’s Song in the AI Ocean: A Survey on Hallucination in Large Language Models," Computational Linguistics, 2025, doi: 10.1162/coli.a.16.
- **Penulis:** Yue Zhang, Yafu Li, Leyang Cui, Deng Cai, Lemao Liu, Tingchen Fu dkk.
- **Tahun / Venue:** 2025 — Computational Linguistics
- **DOI / URL:** https://doi.org/10.1162/coli.a.16
- **OpenAlex ID:** https://openalex.org/W4412158322
- **Jumlah Sitasi (OpenAlex):** 2550
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Survei risiko halusinasi LLM dan pentingnya mekanisme verifikasi eksternal yang deterministik.

**Abstrak (OpenAlex):**
> While large language models (LLMs) have demonstrated remarkable capabilities across a range of downstream tasks, a significant concern revolves around their propensity to exhibit hallucinations: LLMs occasionally generate content that diverges from the user input, contradicts previously generated context, or misaligns with established world knowledge. This phenomenon poses a substantial challenge to the reliability of LLMs in real-world scenarios. In this article, we survey recent efforts on the detection, explanation, and mitigation of hallucination, with an emphasis on the unique challenges posed by LLMs. We present taxonomies of the LLM hallucination phenomena and evaluation benchmarks, analyze existing approaches aiming at mitigating LLM hallucination, and discuss potential directions for future research.

---

## [17] Survey and analysis of hallucinations in large language models: attribution to prompting strategies or model behavior

- **Sitasi IEEE:** [17] D. Anh-Hoang, V. Tran, dan L. Nguyen, "Survey and analysis of hallucinations in large language models: attribution to prompting strategies or model behavior," Frontiers in Artificial Intelligence, 2025, doi: 10.3389/frai.2025.1622292.
- **Penulis:** Dang Anh-Hoang, Vu Tran, Le-Minh Nguyen
- **Tahun / Venue:** 2025 — Frontiers in Artificial Intelligence
- **DOI / URL:** https://doi.org/10.3389/frai.2025.1622292
- **OpenAlex ID:** https://openalex.org/W4414677042
- **Jumlah Sitasi (OpenAlex):** 312
- **Bagian Artikel:** Pendahuluan
- **Apa yang Dikutip:** Analisis atribusi halusinasi LLM terhadap strategi prompting versus perilaku model.

**Abstrak (OpenAlex):**
> Hallucination in Large Language Models (LLMs) refers to outputs that appear fluent and coherent but are factually incorrect, logically inconsistent, or entirely fabricated. As LLMs are increasingly deployed in education, healthcare, law, and scientific research, understanding and mitigating hallucinations has become critical. In this work, we present a comprehensive survey and empirical analysis of hallucination attribution in LLMs. Introducing a novel framework to determine whether a given hallucination stems from not optimize prompting or the model's intrinsic behavior. We evaluate state-of-the-art LLMs-including GPT-4, LLaMA 2, DeepSeek, and others-under various controlled prompting conditions, using established benchmarks (TruthfulQA, HallucinationEval) to judge factuality. Our attribution framework defines metrics for Prompt Sensitivity (PS) and Model Variability (MV), which together quantify the contribution of prompts vs. model-internal factors to hallucinations. Through extensive experiments and comparative analyses, we identify distinct patterns in hallucination occurrence, severity, and mitigation across models. Notably, structured prompt strategies such as chain-of-thought (CoT) prompting significantly reduce hallucinations in prompt-sensitive scenarios, though intrinsic model limitations persist in some cases. These findings contribute to a deeper understanding of LLM reliability and provide insights for prompt engineers, model developers, and AI practitioners. We further propose best practices and future directions to reduce hallucinations in both prompt design and model development pipelines.

---

## [18] Chain-Of-Thought Prompting Elicits Reasoning in Large Language Models

- **Sitasi IEEE:** [18] J. W. Wei, X. Wang, D. Schuurmans, dkk., "Chain-Of-Thought Prompting Elicits Reasoning in Large Language Models," Advances in Neural Information Processing Systems (NeurIPS), 2022, doi: 10.52202/068431-1800.
- **Penulis:** Jason W. Wei, Xuezhi Wang, Dale Schuurmans, Maarten Bosma, Brian Ichter, Fei Xia dkk.
- **Tahun / Venue:** 2022 — Advances in Neural Information Processing Systems (NeurIPS)
- **DOI / URL:** https://doi.org/10.52202/068431-1800
- **OpenAlex ID:** https://openalex.org/W7133224126
- **Jumlah Sitasi (OpenAlex):** 43431
- **Bagian Artikel:** Pendahuluan & Diskusi
- **Apa yang Dikutip:** Teknik Chain-of-Thought sebagai dasar penalaran bertahap sebelum sintesis keputusan atau kode.

**Abstrak (OpenAlex):**
> We explore how generating a chain of thought -- a series of intermediate reasoning steps -- significantly improves the ability of large language models to perform complex reasoning. In particular, we show how such reasoning abilities emerge naturally in sufficiently large language models via a simple method called chain of thought prompting, where a few chain of thought demonstrations are provided as exemplars in prompting. Experiments on three large language models show that chain of thought prompting improves performance on a range of arithmetic, commonsense, and symbolic reasoning tasks. The empirical gains can be striking. For instance, prompting a 540B-parameter language model with just eight chain of thought exemplars achieves state of the art accuracy on the GSM8K benchmark of math word problems, surpassing even finetuned GPT-3 with a verifier.

---

## [19] A survey on large language model based autonomous agents

- **Sitasi IEEE:** [19] L. Wang, C. Ma, X. Feng, dkk., "A survey on large language model based autonomous agents," Frontiers of Computer Science, 2024, doi: 10.1007/s11704-024-40231-1.
- **Penulis:** Lei Wang, Chen Ma, Xueyang Feng, Zeyu Zhang, Hao Yang, Jingsen Zhang dkk.
- **Tahun / Venue:** 2024 — Frontiers of Computer Science
- **DOI / URL:** https://doi.org/10.1007/s11704-024-40231-1
- **OpenAlex ID:** https://openalex.org/W4393065402
- **Jumlah Sitasi (OpenAlex):** 6635
- **Bagian Artikel:** Pendahuluan & Metode
- **Apa yang Dikutip:** Arsitektur referensi agen otonom berbasis LLM (profil, memori, perencanaan, dan aksi).

**Abstrak (OpenAlex):**
> Autonomous agents have long been a research focus in academic and industry communities. Previous research often focuses on training agents with limited knowledge within isolated environments, which diverges significantly from human learning processes, and makes the agents hard to achieve human-like decisions. Recently, through the acquisition of vast amounts of Web knowledge, large language models (LLMs) have shown potential in human-level intelligence, leading to a surge in research on LLM-based autonomous agents. In this paper, we present a comprehensive survey of these studies, delivering a systematic review of LLM-based autonomous agents from a holistic perspective. We first discuss the construction of LLM-based autonomous agents, proposing a unified framework that encompasses much of previous work. Then, we present a overview of the diverse applications of LLM-based autonomous agents in social science, natural science, and engineering. Finally, we delve into the evaluation strategies commonly used for LLM-based autonomous agents. Based on the previous studies, we also present several challenges and future directions in this field.

---

## [20] AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation

- **Sitasi IEEE:** [20] Q. Wu, G. Bansal, J. Zhang, dkk., "AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation," arXiv preprint, 2023, doi: 10.48550/arxiv.2308.08155.
- **Penulis:** Qingyun Wu, Gagan Bansal, Jieyu Zhang, Yiran Wu, Beibin Li, Erkang Zhu dkk.
- **Tahun / Venue:** 2023 — arXiv
- **DOI / URL:** https://doi.org/10.48550/arxiv.2308.08155
- **OpenAlex ID:** https://openalex.org/W4385965642
- **Jumlah Sitasi (OpenAlex):** 5485
- **Bagian Artikel:** Metode (Arsitektur)
- **Apa yang Dikutip:** Kerangka kerja orkestrasi percakapan multi-agen (AutoGen) sebagai rujukan pemisahan peran Sensing, Coder, dan Verifier.

**Abstrak (OpenAlex):**
> AutoGen is an open-source framework that allows developers to build LLM applications via multiple agents that can converse with each other to accomplish tasks. AutoGen agents are customizable, conversable, and can operate in various modes that employ combinations of LLMs, human inputs, and tools. Using AutoGen, developers can also flexibly define agent interaction behaviors. Both natural language and computer code can be used to program flexible conversation patterns for different applications. AutoGen serves as a generic infrastructure to build diverse applications of various complexities and LLM capacities. Empirical studies demonstrate the effectiveness of the framework in many example applications, with domains ranging from mathematics, coding, question answering, operations research, online decision-making, entertainment, etc.

---

## [21] Large Language Model Based Multi-agents: A Survey of Progress and Challenges

- **Sitasi IEEE:** [21] T. Guo, X. Chen, Y. Wang, dkk., "Large Language Model Based Multi-agents: A Survey of Progress and Challenges," Proc. Int. Joint Conf. Artif. Intell. (IJCAI), 2024, doi: 10.24963/ijcai.2024/890.
- **Penulis:** Taicheng Guo, Xiuying Chen, Yaqi Wang, Ruidi Chang, Shichao Pei, Nitesh V. Chawla dkk.
- **Tahun / Venue:** 2024 — Proc. Int. Joint Conf. Artif. Intell. (IJCAI)
- **DOI / URL:** https://doi.org/10.24963/ijcai.2024/890
- **OpenAlex ID:** https://openalex.org/W4401023556
- **Jumlah Sitasi (OpenAlex):** 2949
- **Bagian Artikel:** Metode (Arsitektur)
- **Apa yang Dikutip:** Survei kemajuan dan tantangan arsitektur multi-agen berbasis LLM dalam kolaborasi pemecahan masalah.

**Abstrak (OpenAlex):**
> Large Language Models (LLMs) have achieved remarkable success across a wide array of tasks. Due to their notable capabilities in planning and reasoning, LLMs have been utilized as autonomous agents for the automatic execution of various tasks. Recently, LLM-based agent systems have rapidly evolved from single-agent planning or decision-making to operating as multi-agent systems, enhancing their ability in complex problem-solving and world simulation. To offer an overview of this dynamic field, we present this survey to offer an in-depth discussion on the essential aspects and challenges of LLM-based multi-agent (LLM-MA) systems. Our objective is to provide readers with an in-depth understanding of these key points: the domains and settings where LLM-MA systems operate or simulate; the profiling and communication methods of these agents; and the means by which these agents develop their skills. For those interested in delving into this field, we also summarize the commonly used datasets or benchmarks. To keep researchers updated on the latest studies, we maintain an open-source GitHub repository (github.com/taichengguo/LLM_MultiAgents_Survey_Papers), dedicated to outlining the research of LLM-MA research.

---

## [22] Improving Factuality and Reasoning in Language Models through Multiagent Debate

- **Sitasi IEEE:** [22] Y. Du, S. Li, A. B. Torralba, dkk., "Improving Factuality and Reasoning in Language Models through Multiagent Debate," Proc. Int. Conf. Mach. Learn. (ICML), 2024, doi: 10.48550/arxiv.2305.14325.
- **Penulis:** Yilun Du, Shuang Li, Antonio B. Torralba, Joshua B. Tenenbaum, Igor Mordatch
- **Tahun / Venue:** 2024 — Proc. Int. Conf. Mach. Learn. (ICML)
- **DOI / URL:** https://doi.org/10.48550/arxiv.2305.14325
- **OpenAlex ID:** https://openalex.org/W4378509427
- **Jumlah Sitasi (OpenAlex):** 3615
- **Bagian Artikel:** Diskusi
- **Apa yang Dikutip:** Bukti bahwa interaksi multi-agen dapat meningkatkan faktualitas dan ketepatan penalaran dibanding prompt tunggal.

**Abstrak (OpenAlex):**
> Large language models (LLMs) have demonstrated remarkable capabilities in language generation, understanding, and few-shot learning in recent years. An extensive body of work has explored how their performance may be further improved through the tools of prompting, ranging from verification, self-consistency, or intermediate scratchpads. In this paper, we present a complementary approach to improve language responses where multiple language model instances propose and debate their individual responses and reasoning processes over multiple rounds to arrive at a common final answer. Our findings indicate that this approach significantly enhances mathematical and strategic reasoning across a number of tasks. We also demonstrate that our approach improves the factual validity of generated content, reducing fallacious answers and hallucinations that contemporary models are prone to. Our approach may be directly applied to existing black-box models and uses identical procedure and prompts for all tasks we investigate. Overall, our findings suggest that such "society of minds" approach has the potential to significantly advance the capabilities of LLMs and pave the way for further breakthroughs in language generation and understanding.

---

## [23] ReAct: Synergizing Reasoning and Acting in Language Models

- **Sitasi IEEE:** [23] S. Yao, J. W. Zhao, D. Yu, dkk., "ReAct: Synergizing Reasoning and Acting in Language Models," Proc. Int. Conf. Learn. Represent. (ICLR), 2023, doi: 10.48550/arxiv.2210.03629.
- **Penulis:** Shunyu Yao, Jeffrey W. Zhao, Dian Yu, Nan Du, Izhak Shafran, Karthik R Narasimhan dkk.
- **Tahun / Venue:** 2023 — Proc. Int. Conf. Learn. Represent. (ICLR)
- **DOI / URL:** https://doi.org/10.48550/arxiv.2210.03629
- **OpenAlex ID:** https://openalex.org/W4304195432
- **Jumlah Sitasi (OpenAlex):** 17769
- **Bagian Artikel:** Metode (Arsitektur)
- **Apa yang Dikutip:** Paradigma ReAct yang menyinergikan penalaran (reasoning) dan tindakan (acting) pada lingkungan eksternal.

**Abstrak (OpenAlex):**
> While large language models (LLMs) have demonstrated impressive capabilities across tasks in language understanding and interactive decision making, their abilities for reasoning (e.g. chain-of-thought prompting) and acting (e.g. action plan generation) have primarily been studied as separate topics. In this paper, we explore the use of LLMs to generate both reasoning traces and task-specific actions in an interleaved manner, allowing for greater synergy between the two: reasoning traces help the model induce, track, and update action plans as well as handle exceptions, while actions allow it to interface with external sources, such as knowledge bases or environments, to gather additional information. We apply our approach, named ReAct, to a diverse set of language and decision making tasks and demonstrate its effectiveness over state-of-the-art baselines, as well as improved human interpretability and trustworthiness over methods without reasoning or acting components. Concretely, on question answering (HotpotQA) and fact verification (Fever), ReAct overcomes issues of hallucination and error propagation prevalent in chain-of-thought reasoning by interacting with a simple Wikipedia API, and generates human-like task-solving trajectories that are more interpretable than baselines without reasoning traces. On two interactive decision making benchmarks (ALFWorld and WebShop), ReAct outperforms imitation and reinforcement learning methods by an absolute success rate of 34% and 10% respectively, while being prompted with only one or two in-context examples. Project site with code: https://react-lm.github.io

---

## [24] Reflexion: language agents with verbal reinforcement learning

- **Sitasi IEEE:** [24] N. Shinn, F. Cassano, A. Gopinath, dkk., "Reflexion: language agents with verbal reinforcement learning," Advances in Neural Information Processing Systems (NeurIPS), 2023, doi: 10.52202/075280-0377.
- **Penulis:** Noah Shinn, Federico Cassano, Ashwin Gopinath, Karthik R Narasimhan, Shunyu Yao
- **Tahun / Venue:** 2023 — Advances in Neural Information Processing Systems (NeurIPS)
- **DOI / URL:** https://doi.org/10.52202/075280-0377
- **OpenAlex ID:** https://openalex.org/W7133222210
- **Jumlah Sitasi (OpenAlex):** 12207
- **Bagian Artikel:** Metode (Self-Correction)
- **Apa yang Dikutip:** Konsep Reflexion berupa umpan balik verbal berulang untuk koreksi mandiri agen saat terjadi kegagalan.

**Abstrak (OpenAlex):**
> Large language models (LLMs) have been increasingly used to interact with external environments (e.g., games, compilers, APIs) as goal-driven agents. However, it remains challenging for these language agents to quickly and efficiently learn from trial-and-error as traditional reinforcement learning methods require extensive training samples and expensive model fine-tuning. We propose Reflexion, a novel framework to reinforce language agents not by updating weights, but instead through linguistic feedback. Concretely, Reflexion agents verbally reflect on task feedback signals, then maintain their own reflective text in an episodic memory buffer to induce better decision-making in subsequent trials. Reflexion is flexible enough to incorporate various types (scalar values or free-form language) and sources (external or internally simulated) of feedback signals, and obtains significant improvements over a baseline agent across diverse tasks (sequential decision-making, coding, language reasoning). For example, Reflexion achieves a 91% pass@1 accuracy on the HumanEval coding benchmark, surpassing the previous state-of-the-art GPT-4 that achieves 80%. We also conduct ablation and analysis studies using different feedback signals, feedback incorporation methods, and agent types, and provide insights into how they affect performance.

---

## [25] Teaching Large Language Models to Self-Debug

- **Sitasi IEEE:** [25] X. Chen, M. Lin, N. Schärli, dkk., "Teaching Large Language Models to Self-Debug," Proc. Int. Conf. Learn. Represent. (ICLR), 2024, doi: 10.48550/arxiv.2304.05128.
- **Penulis:** Xinyun Chen, Maxwell Lin, Nathanael Schärli, Denny Zhou
- **Tahun / Venue:** 2024 — Proc. Int. Conf. Learn. Represent. (ICLR)
- **DOI / URL:** https://doi.org/10.48550/arxiv.2304.05128
- **OpenAlex ID:** https://openalex.org/W4365205411
- **Jumlah Sitasi (OpenAlex):** 1679
- **Bagian Artikel:** Metode (Self-Correction)
- **Apa yang Dikutip:** Mekanisme self-debugging LLM dengan membaca pesan kesalahan eksekusi kode untuk perbaikan otomatis.

**Abstrak (OpenAlex):**
> Large language models (LLMs) have achieved impressive performance on code generation. However, for complex programming tasks, generating the correct solution in one go becomes challenging, thus some prior works have designed program repair approaches to improve code generation performance. In this work, we propose Self-Debugging, which teaches a large language model to debug its predicted program via few-shot demonstrations. In particular, we demonstrate that Self-Debugging can teach the large language model to perform rubber duck debugging; i.e., without any human feedback on the code correctness or error messages, the model is able to identify its mistakes by investigating the execution results and explaining the generated code in natural language. Self-Debugging achieves the state-of-the-art performance on several code generation benchmarks, including the Spider dataset for text-to-SQL generation, TransCoder for C++-to-Python translation, and MBPP for text-to-Python generation. On the Spider benchmark where there are no unit tests to verify the correctness of predictions, Self-Debugging with code explanation consistently improves the baseline by 2-3%, and improves the prediction accuracy on problems of the hardest level by 9%. On TransCoder and MBPP where unit tests are available, Self-Debugging improves the baseline accuracy by up to 12%. Meanwhile, by leveraging feedback messages and reusing failed predictions, Self-Debugging notably improves sample efficiency, and can match or outperform baseline models that generate more than 10x candidate programs.

---

## [26] Debug like a Human: A Large Language Model Debugger via Verifying Runtime Execution Step by Step

- **Sitasi IEEE:** [26] Z. Li, Z. Wang, dan J. Shang, "Debug like a Human: A Large Language Model Debugger via Verifying Runtime Execution Step by Step," Findings of the Association for Computational Linguistics: ACL (Findings of ACL), 2024, doi: 10.18653/v1/2024.findings-acl.49.
- **Penulis:** Zhong Li, Zilong Wang, Jingbo Shang
- **Tahun / Venue:** 2024 — Findings of the Association for Computational Linguistics: ACL (Findings of ACL)
- **DOI / URL:** https://doi.org/10.18653/v1/2024.findings-acl.49
- **OpenAlex ID:** https://openalex.org/W4402670687
- **Jumlah Sitasi (OpenAlex):** 334
- **Bagian Artikel:** Metode (Self-Correction)
- **Apa yang Dikutip:** Verifikasi eksekusi runtime sebagai dasar debugging menyerupai auditor/engineer manusia.

**Abstrak (OpenAlex):**
> Large language models (LLMs) are leading significant progress in code generation. Beyond one-pass code generation, recent works further integrate unit tests and program verifiers into LLMs to iteratively refine the generated programs. However, these works consider the generated programs as an indivisible entity, which falls short for LLMs in debugging the programs, especially when the programs contain complex logic flows and data operations. In contrast, when human developers debug programs, they typically set breakpoints and selectively examine runtime execution information. The execution flow and the intermediate variables play a crucial role in the debugging process, yet they are underutilized in the existing literature on code generation. In this study, we introduce Large Language Model Debugger (LDB), a novel debugging framework that enables LLMs to refine their generated programs with the runtime execution information. Specifically, LDB segments the programs into basic blocks and tracks the values of intermediate variables after each block throughout the runtime execution. This allows LLMs to concentrate on simpler code units within the overall execution flow, verify their correctness against the task description block by block, and efficiently pinpoint any potential errors. Experiments demonstrate that LDB consistently enhances the baseline performance by up to 9.8% across the HumanEval, MBPP, and TransCoder benchmarks, archiving new state-of-the-art performance in code debugging for various LLM selections.

---

## [27] Executable Code Actions Elicit Better LLM Agents

- **Sitasi IEEE:** [27] X. Wang, Y. Chen, L. Yuan, dkk., "Executable Code Actions Elicit Better LLM Agents," Proc. Int. Conf. Mach. Learn. (ICML), 2024, doi: 10.48550/arxiv.2402.01030.
- **Penulis:** Xingyao Wang, Yangyi Chen, Lifan Yuan, Yizhe Zhang, Yunzhu Li, Hao Peng dkk.
- **Tahun / Venue:** 2024 — Proc. Int. Conf. Mach. Learn. (ICML)
- **DOI / URL:** https://doi.org/10.48550/arxiv.2402.01030
- **OpenAlex ID:** https://openalex.org/W4391555701
- **Jumlah Sitasi (OpenAlex):** 1120
- **Bagian Artikel:** Metode (Sandbox)
- **Apa yang Dikutip:** Penggunaan executable code actions (eksekusi kode Python nyata) agar agen LLM lebih akurat dan terukur.

**Abstrak (OpenAlex):**
> Large Language Model (LLM) agents, capable of performing a broad range of actions, such as invoking tools and controlling robots, show great potential in tackling real-world challenges. LLM agents are typically prompted to produce actions by generating JSON or text in a pre-defined format, which is usually limited by constrained action space (e.g., the scope of pre-defined tools) and restricted flexibility (e.g., inability to compose multiple tools). This work proposes to use executable Python code to consolidate LLM agents' actions into a unified action space (CodeAct). Integrated with a Python interpreter, CodeAct can execute code actions and dynamically revise prior actions or emit new actions upon new observations through multi-turn interactions. Our extensive analysis of 17 LLMs on API-Bank and a newly curated benchmark shows that CodeAct outperforms widely used alternatives (up to 20% higher success rate). The encouraging performance of CodeAct motivates us to build an open-source LLM agent that interacts with environments by executing interpretable code and collaborates with users using natural language. To this end, we collect an instruction-tuning dataset CodeActInstruct that consists of 7k multi-turn interactions using CodeAct. We show that it can be used with existing data to improve models in agent-oriented tasks without compromising their general capability. CodeActAgent, finetuned from Llama2 and Mistral, is integrated with Python interpreter and uniquely tailored to perform sophisticated tasks (e.g., model training) using existing libraries and autonomously self-debug.

---

## [28] AutoTQA: Towards Autonomous Tabular Question Answering through Multi-Agent Large Language Models

- **Sitasi IEEE:** [28] J. Zhu, P. Cai, K. Xu, dkk., "AutoTQA: Towards Autonomous Tabular Question Answering through Multi-Agent Large Language Models," Proceedings of the VLDB Endowment, 2024, doi: 10.14778/3685800.3685816.
- **Penulis:** Jun-Peng Zhu, Peng Cai, Kai Xu, Li Li, Yishen Sun, Shuai Zhou dkk.
- **Tahun / Venue:** 2024 — Proceedings of the VLDB Endowment
- **DOI / URL:** https://doi.org/10.14778/3685800.3685816
- **OpenAlex ID:** https://openalex.org/W4404181300
- **Jumlah Sitasi (OpenAlex):** 66
- **Bagian Artikel:** Pendahuluan & Metode
- **Apa yang Dikutip:** Pendekatan multi-agen otonom untuk analisis dan tanya jawab data tabular (AutoTQA).

**Abstrak (OpenAlex):**
> With the growing significance of data analysis, several studies aim to provide precise answers to users' natural language questions from tables, a task referred to as tabular question answering (TQA). The state-of-the-art TQA approaches are limited to handling only single-table questions. However, real-world TQA problems are inherently complex and frequently involve multiple tables, which poses challenges in directly extending single-table TQA designs to handle multiple tables, primarily due to the limited extensibility of the majority of single-table TQA methods. This paper proposes AutoTQA, a novel Auto nomous T abular Q uestion A nswering framework that employs multi-agent large language models (LLMs) across multiple tables from various systems (e.g., TiDB, BigQuery). AutoTQA comprises five agents: the User, responsible for receiving the user's natural language inquiry; the Planner, tasked with creating an execution plan for the user's inquiry; the Engineer, responsible for executing the plan step-by-step; the Executor, provides various execution environments (e.g., text-to-SQL) to fulfill specific tasks assigned by the Engineer; and the Critic, responsible for judging whether to complete the user's natural language inquiry and identifying gaps between the current results and initial tasks. To facilitate the interaction between different agents, we have also devised agent scheduling algorithms. Furthermore, we have developed LinguFlow, an open-source, low-code visual programming tool, to quickly build and debug LLM-based applications, and to accelerate the creation of various external tools and execution environments. We also implemented a series of data connectors, which allows AutoTQA to access various tables from multiple systems. Extensive experiments show that AutoTQA delivers outstanding performance on four representative datasets.

---

## [29] Data Interpreter: An LLM Agent For Data Science

- **Sitasi IEEE:** [29] S. Hong, Y. Lin, B. Liu, dkk., "Data Interpreter: An LLM Agent For Data Science," arXiv preprint, 2024, doi: 10.48550/arxiv.2402.18679.
- **Penulis:** Sirui Hong, Yizhang Lin, Bang Liu, Bangbang Liu, Binhao Wu, Ceyao Zhang dkk.
- **Tahun / Venue:** 2024 — arXiv
- **DOI / URL:** https://doi.org/10.48550/arxiv.2402.18679
- **OpenAlex ID:** https://openalex.org/W4392492277
- **Jumlah Sitasi (OpenAlex):** 265
- **Bagian Artikel:** Metode & Diskusi
- **Apa yang Dikutip:** Konsep Data Interpreter berbasis agen LLM untuk tugas sains data dan validasi kode secara iteratif.

**Abstrak (OpenAlex):**
> Large Language Model (LLM)-based agents have shown effectiveness across many applications. However, their use in data science scenarios requiring solving long-term interconnected tasks, dynamic data adjustments and domain expertise remains challenging. Previous approaches primarily focus on individual tasks, making it difficult to assess the complete data science workflow. Moreover, they struggle to handle real-time changes in intermediate data and fail to adapt dynamically to evolving task dependencies inherent to data science problems. In this paper, we present Data Interpreter, an LLM-based agent designed to automatically solve various data science problems end-to-end. Our Data Interpreter incorporates two key modules: 1) Hierarchical Graph Modeling, which breaks down complex problems into manageable subproblems, enabling dynamic node generation and graph optimization; and 2) Programmable Node Generation, a technique that refines and verifies each subproblem to iteratively improve code generation results and robustness. Extensive experiments consistently demonstrate the superiority of Data Interpreter. On InfiAgent-DABench, it achieves a 25% performance boost, raising accuracy from 75.9% to 94.9%. For machine learning and open-ended tasks, it improves performance from 88% to 95%, and from 60% to 97%, respectively. Moreover, on the MATH dataset, Data Interpreter achieves remarkable performance with a 26% improvement compared to state-of-the-art baselines. The code is available at https://github.com/geekan/MetaGPT.

---

## [30] RG-Agent: Risk-Gated and Adaptive LLM Agents for Reliable Automated Tabular Data Analysis

- **Sitasi IEEE:** [30] W. Meng, "RG-Agent: Risk-Gated and Adaptive LLM Agents for Reliable Automated Tabular Data Analysis," IEEE Access, 2026, doi: 10.1109/access.2026.3745424.
- **Penulis:** Wenhao Meng
- **Tahun / Venue:** 2026 — IEEE Access
- **DOI / URL:** https://doi.org/10.1109/access.2026.3745424
- **OpenAlex ID:** https://openalex.org/W7223126069
- **Jumlah Sitasi (OpenAlex):** 0
- **Bagian Artikel:** Diskusi
- **Apa yang Dikutip:** Pendekatan risk-gated dan adaptif pada agen LLM agar analisis data tabular tetap andal.

**Abstrak (OpenAlex):**
> Large language model (LLM) agents can now generate executable data-science workflows, but an executable workflow is not necessarily an admissible analytical claim. In tabular prediction, the model selected by an agent may be reasonable in point score while the associated report still lacks evidence about metric suitability, model-selection uncertainty, leakage risk, or the stability of the reported conclusion. This paper presents RG-Agent, a risk-gated framework for LLM-assisted tabular analysis that treats automated modeling as a budgeted and auditable decision process. RG-Agent builds a screened candidate-model pool, uses a dataset-conditioned meta-policy to select a top-k validation budget, and applies cross-validation, bootstrap confidence intervals, leakage diagnostics, and claim-level risk rules before producing a report. The framework separates three objects that are often conflated in agentic data analysis: the predictive score, the model-selection budget, and the admissibility of the final claim. In an expanded 100-task OpenML benchmark with TabICL and TabDPT included in the executable candidate pool, these two tabular foundation-model candidates accounted for 83 of 100 risk-adjusted best-model selections. Under leave-one-dataset-out evaluation, the random-forest meta-policy achieved a Top-3 hit rate of 0.830 and a Top-3 normalized regret of 0.013, compared with 0.047 for the strongest fixed global baseline and 0.368 for random selection. In a clean 30-dataset workflow benchmark, RG-Agent matched or exceeded Direct LLM prompting on all 30 datasets and matched or exceeded a lightweight AutoML baseline on 28 datasets. It also recorded cross-validation and confidence-interval fields for every selected model under the implemented protocol, yielding 9 strong, 10 moderate, and 11 reject-for-review claim decisions. These results indicate that an LLM agent for tabular analysis should be assessed by its predictive score, its validation-budget allocation, and its control over the strength of reported claims.

---
