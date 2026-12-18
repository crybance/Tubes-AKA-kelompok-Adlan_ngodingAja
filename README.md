# Analisis Efisiensi Algoritma Faktorial Iteratif dan Rekursif pada Perhitungan Kemungkinan Pembagian Kelompok Kecil Mahasiswa (Studi Kasus: *Students Performance in Exams Dataset*)

> **Tugas Besar Mata Kuliah Analisis Kompleksitas Algoritma (CAK2BAB2)**  
> Program Studi S1 Informatika / Rekayasa Perangkat Lunak — Telkom University  
> **Nama Kelompok:** `Adlan_NgodingAja` | **Nomor Topik:** `195` | **Domain:** Pendidikan | **Pasangan Algoritma:** Faktorial (Iteratif vs. Rekursif)

---

## Daftar Isi
1. [Judul](#1-judul)
2. [Nama Anggota Kelompok](#2-nama-anggota-kelompok)
3. [Deskripsi Studi Kasus Permasalahan](#3-deskripsi-studi-kasus-permasalahan)
4. [Deskripsi Dua Algoritma & Relevansinya dengan Studi Kasus](#4-deskripsi-dua-algoritma--relevansinya-dengan-studi-kasus)
5. [Cara Menjalankan Aplikasi](#5-cara-menjalankan-aplikasi)
6. [Screenshot Aplikasi yang Sedang Berjalan dan Penjelasannya](#6-screenshot-aplikasi-yang-sedang-berjalan-dan-penjelasannya)
7. [Grafik Perbandingan Running Time & Data Pengukuran Empiris](#7-grafik-perbandingan-running-time--data-pengukuran-empiris)
8. [Tabel Rangkuman Kelas Kompleksitas Algoritma](#8-tabel-rangkuman-kelas-kompleksitas-algoritma)
9. [Analisis Perbandingan Kedua Algoritma](#9-analisis-perbandingan-kedua-algoritma)
10. [Referensi](#10-referensi)

---

## 1. Judul

**Analisis Perbandingan Kompleksitas Waktu dan Ruang Algoritma Faktorial Versi Iteratif dan Rekursif dalam Menghitung Banyaknya Kemungkinan Pembagian Mahasiswa ke dalam Kelompok-Kelompok Kecil Berbasis *Students Performance in Exams Dataset***

---

## 2. Nama Anggota Kelompok

**Nama Kelompok:** `Adlan_NgodingAja`

| No | NIM | Nama Lengkap |
| :-: | :--- | :--- |
| 1 | `103022500012` | **Alvin Darmawan** |
| 2 | `103022530017` | **Rafly Aditya Ray** |
| 3 | `103022500043` | **Muhammad Adlan Al-Ghifaari** |

---

## 3. Deskripsi Studi Kasus Permasalahan

### 3.1 Latar Belakang Masalah (Topik Nomor 195)
Dalam pengelolaan kegiatan akademik di perguruan tinggi—seperti pembagian tim praktikum, kelompok diskusi tutorial, maupun proyek tugas besar—dosen sering kali perlu membagi sejumlah $n$ mahasiswa dalam satu kohort ke dalam kelompok-kelompok belajar kecil yang masing-masing beranggotakan $k$ mahasiswa.

Permasalahan komputasi utama pada **Topik Nomor 195** adalah **menghitung banyaknya seluruh kemungkinan cara membagi $n$ mahasiswa ke dalam kelompok-kelompok kecil**, dengan skala jumlah mahasiswa $n$ yang diturunkan langsung dari dataset publik bidang Pendidikan, yaitu **Students Performance in Exams Dataset (Kaggle)**.

### 3.2 Formulasi Matematis Kombinatorika Pembagian Kelompok
Misalkan terdapat $n$ mahasiswa berbeda yang akan dibagi ke dalam kelompok-kelompok kecil beranggotakan $k$ orang ($1 \le k \le n$):
- Banyaknya kelompok penuh berukuran $k$ adalah $g = \lfloor n / k \rfloor$.
- Sisa mahasiswa (apabila $n$ tidak habis dibagi $k$) adalah $r = n \bmod k$, yang ditempatkan ke dalam satu kelompok sisa berukuran $r$.

Terdapat dua skema kombinatorika standar dalam konteks akademik yang didukung oleh perangkat lunak **Faktrik**:

1. **Pembagian ke Kelompok Tak-Berlabel / Setara (*Unlabeled / Indistinguishable Groups*)**  
   Digunakan ketika kelompok-kelompok berukuran sama tidak memiliki pembeda topik/urutan (murni pengelompokan rekan tim belajar yang setara). Urutan anggota di dalam tiap kelompok ($(k!)^g$ dan $r!$) maupun urutan antar-$g$ kelompok yang berukuran sama ($g!$) tidak dibedakan:
   $$W_{\text{tak-berlabel}}(n, k) = \frac{n!}{(k!)^g \cdot g! \cdot r!}$$
   *Contoh verifikasi kecil:* Membagi $n = 4$ mahasiswa $\{A, B, C, D\}$ ke dalam kelompok berisi $k = 2$ orang ($g = 2, r = 0$):
   $$W(4, 2) = \frac{4!}{(2!)^2 \cdot 2! \cdot 0!} = \frac{24}{4 \cdot 2 \cdot 1} = 3 \text{ cara}$$
   yaitu $\{\{A,B\},\{C,D\}\}$, $\{\{A,C\},\{B,D\}\}$, dan $\{\{A,D\},\{B,C\}\}$.

2. **Pembagian ke Kelompok Berlabel / Bertopik Berbeda (*Labeled / Distinct Groups*)**  
   Digunakan ketika setiap kelompok diberikan penugasan atau topik unik (misal Kelompok Topik 1, Topik 2, $\dots$, Topik $g$), sehingga koefisien multinomial berlaku:
   $$W_{\text{berlabel}}(n, k) = \frac{n!}{(k!)^g \cdot r!}$$

Pada skala penuh dataset asli ($n = 1.000$ mahasiswa, dibagi menjadi $g = 250$ kelompok @ $k = 4$ mahasiswa), nilai $1000!$ memiliki **2.568 digit desimal** ($\approx 4,023872 \times 10^{2567}$), dan banyaknya cara pembagian kelompok setara $W(1000, 4)$ mencapai **1.731 digit desimal** ($\approx 1,102166 \times 10^{1730}$). Angka ini melampaui batas tipe *floating-point* 64-bit IEEE-754 (`Number.MAX_VALUE` $\approx 1,79 \times 10^{308}$, yang mengalami *overflow* menjadi `Infinity` sejak $171!$), sehingga aplikasi menggunakan aritmetika bilangan bulat presisi penuh (`BigInt`) serta mode Model RAM *Uniform-Cost* ($\bmod\ 10^9 + 7$) untuk pengujian skala ekstrem hingga $n = 100.000$.

### 3.3 Sumber Dataset Asli & Persiapan Data Uji (*Sampling* dan *Bootstrap*)
- **Nama Dataset:** *Students Performance in Exams*
- **Sumber Publik:** Kaggle (`kaggle.com/datasets/spscientist/students-performance-in-exams`), disimpan secara utuh pada `src/data/StudentsPerformance.csv`.
- **Karakteristik Data:** Terdiri atas **1.000 baris catatan mahasiswa/siswa asli** (bukan data acak buatan) dengan 8 atribut: `gender`, `race/ethnicity` (Group A–E), `parental level of education`, `lunch`, `test preparation course`, `math score`, `reading score`, dan `writing score`.
- **Strategi Variasi Ukuran Masukan ($n$):** Sesuai Petunjuk Teknis Pengerjaan Poin 4:
  - **Ukuran Kecil ($n < 1.000$, misal $n = 12, 24, 50, 100, 250, 500$):** Menggunakan teknik *deterministic stride sampling* atau penyaringan (*filtering*) langsung terhadap baris asli dataset.
  - **Ukuran Asli ($n = 1.000$):** Menggunakan seluruh 1.000 baris asli dataset Kaggle.
  - **Ukuran Besar ($n > 1.000$, misal $n = 2.000, 2.500, 5.000, 7.500, 10.000, 25.000, 50.000, 100.000$):** Menggunakan teknik **duplikasi/bootstrap deterministik** dari baris-baris asli dataset untuk menguji skalabilitas waktu dan batas *call stack* kedua versi algoritma.

---

## 4. Deskripsi Dua Algoritma & Relevansinya dengan Studi Kasus

### 4.1 Relevansi Algoritma Faktorial terhadap Studi Kasus
Operasi **Faktorial ($n! = 1 \times 2 \times 3 \times \dots \times n$, dengan $0! = 1$)** adalah blok pembangun (*computational primitive*) paling mendasar dalam kombinatorika enumeratif. Baik rumus koefisien multinomial $W_{\text{berlabel}}(n, k)$ maupun partisi himpunan berukuran seragam $W_{\text{tak-berlabel}}(n, k)$ sepenuhnya dievaluasi melalui pemanggilan fungsi faktorial atas empat besaran: $n!$ (jumlah total mahasiswa), $k!$ (ukuran tiap kelompok), $g!$ (jumlah kelompok penuh), dan $r!$ (sisa mahasiswa). Tanpa implementasi fungsi faktorial yang akurat dan efisien, ruang kemungkinan pengelompokan kohort ratusan hingga ribuan mahasiswa tidak dapat dihitung secara eksak.

Seluruh algoritma pada proyek ini (`src/js/algorithms.js`) **diimplementasikan secara mandiri dari nol** tanpa menggunakan pustaka kombinatorika maupun fungsi pengurutan/pencarian bawaan bahasa pemrograman.

---

### 4.2 Algoritma 1: Faktorial Versi Iteratif (*Bottom-Up Loop*)
Versi iteratif menghitung $n!$ secara bertahap dari $i = 2$ hingga $n$ menggunakan satu variabel akumulator tunggal di dalam perulangan `for`.

```javascript
export function factorialIterativeBigInt(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError('Input n harus berupa bilangan bulat non-negatif.');
  }
  let accumulator = 1n;
  const limit = BigInt(n);
  for (let i = 2n; i <= limit; i += 1n) {
    accumulator = accumulator * i;
  }
  return accumulator;
}
```

**Perhitungan Kompleksitas Waktu Asimtotik (Model RAM Uniform-Cost):**
- Operasi dasar (*basic operation*): perkalian `accumulator = accumulator * i`.
- Untuk $n \in \{0, 1\}$, perulangan tidak dieksekusi: $T_{\text{iter}}(0) = T_{\text{iter}}(1) = c_0 \in \Theta(1)$.
- Untuk $n \ge 2$, perulangan berjalan dari $i = 2$ sampai $i = n$:
  $$C_{\text{iter}}(n) = \sum_{i=2}^{n} 1 = n - 1$$
  $$T_{\text{iter}}(n) = c_1 + c_2(n - 1) \in \Theta(n)$$
- **Kompleksitas Ruang Tambahan (*Auxiliary Space*):** Hanya menyimpan variabel lokal konstan (`accumulator`, `limit`, `i`) dalam **1 frame fungsi**, sehingga ruang tambahan pada *stack* adalah **$O(1)$**.

---

### 4.3 Algoritma 2: Faktorial Versi Rekursif (*Top-Down Recurrence*)
Versi rekursif memecah persoalan $n!$ menjadi sub-persoalan berukuran $n - 1$ berdasarkan definisi induktif $n! = n \times (n - 1)!$ hingga mencapai kasus basis $0! = 1! = 1$.

```javascript
export function factorialRecursiveBigInt(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError('Input n harus berupa bilangan bulat non-negatif.');
  }
  if (n === 0 || n === 1) {
    return 1n;
  }
  return BigInt(n) * factorialRecursiveBigInt(n - 1);
}
```

**Penyelesaian Relasi Rekurensi (*Backward Substitution*):**
- Kasus basis: $T_{\text{rek}}(0) = T_{\text{rek}}(1) = c_0$.
- Untuk $n \ge 2$, fungsi melakukan 1 pemanggilan rekursif dengan argumen $n - 1$ dan 1 operasi perkalian setelah pemanggilan kembali (*non-tail recursion*):
  $$T_{\text{rek}}(n) = T_{\text{rek}}(n - 1) + c_3$$
- Substitusi mundur (*backward substitution*):
  $$\begin{aligned}
  T_{\text{rek}}(n) &= \left[T_{\text{rek}}(n - 2) + c_3\right] + c_3 = T_{\text{rek}}(n - 2) + 2c_3 \\
  &= T_{\text{rek}}(n - 3) + 3c_3 \\
  &\;\;\vdots \\
  &= T_{\text{rek}}(n - (n - 1)) + (n - 1)c_3 \\
  &= T_{\text{rek}}(1) + (n - 1)c_3 = c_0 + c_3(n - 1) \in \Theta(n)
  \end{aligned}$$
- **Kompleksitas Ruang (*Call Stack Space*):** Karena perkalian `BigInt(n) * ...` tertunda hingga pemanggilan anak selesai, mesin eksekusi harus menahan **$n + 1$ *activation record*** secara bersamaan di *call stack* (menyimpan parameter `n`, alamat kembali/*return address*, dan konteks eksekusi), sehingga kompleksitas ruangnya adalah **$\Theta(n)$**.

---

## 5. Cara Menjalankan Aplikasi

Aplikasi ini dibangun menggunakan standar **HTML5, CSS3, dan ES6 JavaScript Modules murni** tanpa memerlukan instalasi paket eksternal (`npm install` tidak diperlukan), sehingga dapat langsung dijalankan secara lokal (`localhost`) di semua sistem operasi.

### Struktur Direktori Repositori
```text
Nama_Kelas_Judul/
├── README.md                                  # Laporan lengkap Tugas Besar (dokumen ini)
├── src/                                       # Seluruh source code aplikasi web
│   ├── index.html                             # Halaman utama & ringkasan arsitektur (Faktrik)
│   ├── workbench.html                         # Ruang kerja interaktif kalkulator & benchmark
│   ├── data/
│   │   └── StudentsPerformance.csv            # Dataset asli Kaggle (1.000 baris mahasiswa)
│   ├── js/
│   │   ├── algorithms.js                      # Implementasi mandiri Faktorial Iteratif & Rekursif
│   │   ├── dataset-bundle.js                  # Modul dataset asli, filter, sampling, & bootstrap
│   │   └── workbench.js                       # Pengendali UI, grafik SVG/PNG, & ekspor CSV
│   └── assets/                                # Sistem tipografi, tata letak, dan komponen UI
└── screenshots/                               # Seluruh gambar screenshot aplikasi & grafik runtime
```

### Langkah Menjalankan di Localhost (Pilih Salah Satu)

#### Opsi A — Menggunakan Python Built-in HTTP Server (Direkomendasikan)
1. Buka terminal / PowerShell pada direktori utama repositori ini.
2. Jalankan perintah berikut:
   ```bash
   python -m http.server 8000 --directory src
   ```
3. Buka peramban (*Chrome*, *Edge*, atau *Firefox*) dan akses:
   - Halaman Utama (*Overview*): `http://localhost:8000/index.html`
   - Halaman Ruang Kerja (*Workbench*): `http://localhost:8000/workbench.html`

#### Opsi B — Menggunakan VS Code *Live Server* / Node `npx serve`
- **VS Code Live Server:** Klik kanan pada `src/index.html` atau `src/workbench.html`, lalu pilih **"Open with Live Server"**.
- **Node.js (opsional):** Jalankan `npx serve src -l 8000` lalu buka `http://localhost:8000`.

---

## 6. Screenshot Aplikasi yang Sedang Berjalan dan Penjelasannya

### 6.1 Halaman Utama Produk (*Overview Page* — `src/index.html`)
![Halaman Utama Faktrik](screenshots/01-halaman-utama-overview.png)
**Penjelasan:** Halaman pengantar aplikasi **Faktrik** yang menampilkan ringkasan studi kasus Topik #195, pratinjau jendela perhitungan kombinatorika pada kohort 1.000 mahasiswa dari *Students Performance in Exams*, navigasi terstruktur menuju modul kalkulator serta grafik *benchmark*, dan perbandingan awal metrik waktu/ruang kedua algoritma.

### 6.2 Modul Persiapan Data Uji & Filter Dataset Asli Kaggle (`src/workbench.html`)
![Modul Dataset dan Filter](screenshots/02-workbench-dataset-filter.png)
**Penjelasan:** Menampilkan statistik langsung dari 1.000 data asli `StudentsPerformance.csv` (rerata Matematika `66.1`, Membaca `69.2`, Menulis `68.1`). Pengguna atau penguji dapat memfilter kohort mahasiswa berdasarkan *Gender*, *Kelompok Kelas/Demografi (Group A–E)*, *Kursus Persiapan Ujian*, serta *Nilai Rata-rata Minimum*, atau mengunggah ulang berkas `StudentsPerformance.csv` secara langsung.

### 6.3 Modul Kalkulator Kombinatorika Pembagian Kelompok Kecil (Iteratif vs. Rekursif)
![Kalkulator Pembagian Kelompok](screenshots/03-kalkulator-pembagian-kelompok.png)
**Penjelasan:** Memperlihatkan perhitungan eksak untuk membagi **$n = 1.000$ mahasiswa** ke dalam **$g = 250$ kelompok kecil @ $k = 4$ orang** menggunakan rumus $W(1000, 4) = \frac{1000!}{(4!)^{250} \cdot 250!}$. Kedua fungsi faktorial menghasilkan bilangan bulat `BigInt` yang **100% identik bit-demi-bit** sepanjang **1.731 digit desimal** ($\approx 1,102166 \times 10^{1730}$), disertai perbandingan *running time* murni (`performance.now()`) serta seluruh digit eksak yang dapat digulir dan disalin.

### 6.4 Modul Simulasi Pembentukan Kelompok Mahasiswa Nyata
![Simulasi Kelompok Mahasiswa](screenshots/05-simulasi-kelompok-mahasiswa.png)
**Penjelasan:** Merealisasikan salah satu konfigurasi pembagian kelompok nyata dari 1.000 mahasiswa pada dataset. Distribusi kelompok seimbang disusun menggunakan algoritma *Iterative Bottom-Up Merge Sort* mandiri (*snake-draft*) tanpa `Array.prototype.sort()`, sehingga setiap kelompok kecil memiliki rerata kemampuan akademik yang merata.

### 6.5 Modul Inspeksi Kode Mandiri & Rangkuman Kompleksitas Asimtotik
![Implementasi Kode dan Tabel Kompleksitas](screenshots/06-implementasi-dan-kompleksitas.png)
**Penjelasan:** Menyajikan kode sumber asli kedua algoritma secara berdampingan di dalam antarmuka aplikasi beserta tabel analisis kasus terbaik ($\Omega$), rata-rata ($\Theta$), terburuk ($O$), dan penggunaan memori *call stack*.

---

## 7. Grafik Perbandingan Running Time & Data Pengukuran Empiris

Pengukuran waktu dilakukan menggunakan API presisi tinggi **`performance.now()`** yang dipasang **murni hanya mengapit proses eksekusi fungsi algoritma** (tidak mencakup pembacaan CSV, konversi string angka ribuan digit, maupun pembaruan tampilan DOM). Untuk masukan berukuran sangat kecil (waktu eksekusi di bawah resolusi timer peramban), pengukuran dirata-ratakan atas sejumlah pengulangan adaptif dengan variabel penampung anti-*Dead-Code Elimination* pada mesin **Google Chrome V8**.

Pengujian dilakukan dalam **dua skema aritmetika** agar baik perilaku asimtotik teoretis Model RAM $\Theta(n)$ maupun beban komputasi eksak `BigInt` teramati secara utuh.

### 7.1 Pengujian Mode 1: Model RAM *Uniform-Cost* $O(1)$ ($n = 100$ s.d. $100.000$ Mahasiswa)
Pada mode ini, setiap perkalian dilakukan dalam aritmetika kata mesin tetap ($\bmod\ 1.000.000.007$, aman di dalam batas *53-bit exact safe integer* IEEE-754 hingga $n \le 10^6$), sehingga setiap perkalian berbiaya waktu konstan $O(1)$ persis sebagaimana asumsi teoretis Model RAM pada buku ajar algoritma.

![Grafik Running Time Model RAM O(1)](screenshots/grafik-running-time-ram-on.png)

![Panel Benchmark Lengkap Model RAM](screenshots/04-benchmark-tabel-ram-on.png)

#### Tabel Data Hasil Pengukuran Empiris — Mode Model RAM *Uniform-Cost* $O(1)$

| No | Ukuran Input ($n$) | Sumber Data Uji | Iteratif (ms) | Rekursif (ms) | Rasio (Rek / Iter) | Stack Iteratif | Stack Rekursif | Status Verifikasi |
| :-: | -----------------: | :--- | ------------: | ------------: | -----------------: | -------------: | -------------: | :--- |
| 1 | **100** | Sampling Dataset Asli | `0.00107 ms` | `0.00207 ms` | `1.94x` | 1 frame | 101 frame | Valid (Identik) |
| 2 | **500** | Sampling Dataset Asli | `0.00533 ms` | `0.00733 ms` | `1.38x` | 1 frame | 501 frame | Valid (Identik) |
| 3 | **1.000** | Dataset Asli Penuh | `0.01030 ms` | `0.01430 ms` | `1.39x` | 1 frame | 1.001 frame | Valid (Identik) |
| 4 | **2.500** | Bootstrap / Duplikasi | `0.02610 ms` | `0.03610 ms` | `1.38x` | 1 frame | 2.501 frame | Valid (Identik) |
| 5 | **5.000** | Bootstrap / Duplikasi | `0.05170 ms` | `0.07280 ms` | `1.41x` | 1 frame | 5.001 frame | Valid (Identik) |
| 6 | **7.500** | Bootstrap / Duplikasi | `0.07670 ms` | `0.12330 ms` | `1.61x` | 1 frame | 7.501 frame | Valid (Identik) |
| 7 | **9.000** | Bootstrap / Duplikasi | `0.09330 ms` | `0.18670 ms` | `2.00x` | 1 frame | 9.001 frame | Valid (Identik) |
| 8 | **10.000** | Bootstrap / Duplikasi | `0.10500 ms` | `0.21670 ms` | `2.06x` | 1 frame | 10.001 frame | Valid (Identik) |
| 9 | **25.000** | Bootstrap / Duplikasi | `0.26400 ms` | *Stack Overflow* | — | 1 frame | *Gagal (>10k)* | `RangeError` (Call Stack) |
| 10 | **50.000** | Bootstrap / Duplikasi | `0.51600 ms` | *Stack Overflow* | — | 1 frame | *Gagal (>10k)* | `RangeError` (Call Stack) |
| 11 | **100.000** | Bootstrap / Duplikasi | `1.04200 ms` | *Stack Overflow* | — | 1 frame | *Gagal (>10k)* | `RangeError` (Call Stack) |

---

### 7.2 Pengujian Mode 2: Presisi Penuh `BigInt` Kombinatorika Eksak ($n = 50$ s.d. $7.500$ Mahasiswa)
Pada mode ini, fungsi menghitung seluruh ribuan hingga puluhan ribu digit eksak dari $n!$ menggunakan tipe `BigInt` tanpa modulo (misal $7500!$ menghasilkan **25.808 digit desimal**).

![Grafik Running Time Presisi Penuh BigInt](screenshots/grafik-running-time-bigint-eksak.png)

#### Tabel Data Hasil Pengukuran Empiris — Mode Presisi Penuh `BigInt`

| No | Ukuran Input ($n$) | Jumlah Digit $n!$ | Sumber Data Uji | Iteratif (ms) | Rekursif (ms) | Rasio (Rek / Iter) | Status Verifikasi |
| :-: | -----------------: | ----------------: | :--- | ------------: | ------------: | -----------------: | :--- |
| 1 | **50** | 65 digit | Sampling Dataset Asli | `0.00100 ms` | `0.00133 ms` | `1.33x` | Valid (Identik) |
| 2 | **100** | 158 digit | Sampling Dataset Asli | `0.00160 ms` | `0.00280 ms` | `1.75x` | Valid (Identik) |
| 3 | **250** | 493 digit | Sampling Dataset Asli | `0.00625 ms` | `0.00875 ms` | `1.40x` | Valid (Identik) |
| 4 | **500** | 1.135 digit | Sampling Dataset Asli | `0.01500 ms` | `0.02750 ms` | `1.83x` | Valid (Identik) |
| 5 | **1.000** | 2.568 digit | Dataset Asli Penuh | `0.06000 ms` | `0.09200 ms` | `1.53x` | Valid (Identik) |
| 6 | **2.000** | 5.736 digit | Bootstrap / Duplikasi | `0.25000 ms` | `0.35000 ms` | `1.40x` | Valid (Identik) |
| 7 | **3.500** | 10.889 digit | Bootstrap / Duplikasi | `0.85000 ms` | `1.05000 ms` | `1.24x` | Valid (Identik) |
| 8 | **5.000** | 16.326 digit | Bootstrap / Duplikasi | `1.66700 ms` | `2.30000 ms` | `1.38x` | Valid (Identik) |
| 9 | **7.500** | 25.808 digit | Bootstrap / Duplikasi | `3.93300 ms` | `5.00000 ms` | `1.27x` | Valid (Identik) |

---

## 8. Tabel Rangkuman Kelas Kompleksitas Algoritma

| Parameter Kompleksitas | Faktorial Iteratif | Faktorial Rekursif | Catatan Analisis Teoretis |
| :--- | :---: | :---: | :--- |
| **Jumlah Operasi Perkalian** | $n - 1$ (untuk $n \ge 2$) | $n - 1$ (untuk $n \ge 2$) | Kedua versi mengeksekusi jumlah operasi perkalian yang persis sama. |
| **Kasus Terbaik (*Best Case*)** | $\Omega(1)$ pada $n \le 1$; $\Omega(n)$ pada $n > 1$ | $\Omega(1)$ pada $n \le 1$; $\Omega(n)$ pada $n > 1$ | Tidak bergantung pada susunan nilai elemen; selama $n > 1$ tidak ada *early termination*. |
| **Kasus Rata-rata (*Average Case*)** | $\Theta(n)$ | $\Theta(n)$ | Waktu tumbuh proporsional secara linear terhadap besaran bilangan bulat $n$. |
| **Kasus Terburuk (*Worst Case*)** | $O(n)$ | $O(n)$ | Pada Model RAM *Uniform-Cost*, kompleksitas waktu asimtotik keduanya berada di kelas **$O(n)$**. |
| **Kompleksitas Bit (`BigInt` Eksak)** | $O(n^2 \log n)$ | $O(n^2 \log n)$ | Menurut pendekatan Stirling, $\log_{10}(n!) \in \Theta(n \log n)$ digit, sehingga perkalian bilangan besar *schoolbook* memerlukan $O(n \log n)$ operasi kata per langkah. |
| **Kompleksitas Ruang Tambahan (*Auxiliary Stack Space*)** | **$O(1)$** | **$O(n)$** | Iteratif hanya memakai 1 frame *stack*; rekursif menumpuk $n + 1$ *activation record* di *call stack*. |
| **Ketahanan terhadap *Stack Overflow*** | **Sangat Tahan** ($> 100.000$ input) | **Rentan** (Batas V8 $\approx 10.000$ frame) | Rekursif non-ekor dibatasi oleh kapasitas memori *call stack* mesin JavaScript. |

---

## 9. Analisis Perbandingan Kedua Algoritma

Berdasarkan pengujian empiris pada dataset *Students Performance in Exams* dan analisis matematis di atas, diperoleh empat temuan utama mengenai kesesuaian antara teori kompleksitas algoritma dan hasil praktik:

1. **Kesesuaian Sempurna Pertumbuhan Linear $\Theta(n)$ pada Model RAM *Uniform-Cost***  
   Pada Tabel 7.1, data *running time* algoritma Faktorial Iteratif membuktikan pertumbuhan linear yang sangat presisi terhadap ukuran masukan $n$:
   - Saat $n$ naik **$10\times$ lipat** dari $n = 1.000$ (`0.01030 ms`) ke $n = 10.000$ (`0.10500 ms`), waktu eksekusi meningkat sebesar **$10,19\times$ lipat**.
   - Saat $n$ naik **$100\times$ lipat** dari $n = 1.000$ (`0.01030 ms`) ke $n = 100.000$ (`1.04200 ms`), waktu eksekusi meningkat sebesar **$101,16\times$ lipat**.  
   Garis biru yang lurus sempurna pada Grafik 7.1 mengonfirmasi bahwa $T(n) \in \Theta(n)$ secara empiris selaras 100% dengan perhitungan teoretis $C(n) = n - 1$.

2. **Perbedaan Faktor Konstanta (*Constant-Factor Overhead*) antara Iteratif dan Rekursif**  
   Meskipun kedua algoritma berada dalam kelas kompleksitas waktu asimtotik yang sama yaitu **$O(n)$**, versi **Iteratif secara konsisten lebih cepat `1.24x` hingga `2.06x` dibandingkan versi Rekursif** pada seluruh ukuran masukan yang diuji.  
   Secara teoretis, perbedaan ini berasal dari konstanta $c_3 > c_2$ pada persamaan $T_{\text{rek}}(n) = c_0 + c_3(n-1)$ dibanding $T_{\text{iter}}(n) = c_1 + c_2(n-1)$:
   - **Iteratif** hanya melakukan *increment* register pencacah `i += 1` dan instruksi lompat kondisional (*branch*) di dalam satu blok fungsi yang sama.
   - **Rekursif** pada setiap langkah harus melakukan alokasi *stack frame* baru (*push* parameter `n`, alamat kembali/*return pointer*, penyelamatan register lokal), pemeriksaan kasus basis `n === 0 || n === 1`, diikuti pembongkaran *stack frame* (*pop*) saat perambatan nilai kembali (*unwinding*). Pada $n = 9.000$–$10.000$, tekanan alokasi halaman memori *call stack* bahkan memperlebar rasio overhead rekursif hingga `2.00x–2.06x`.

3. **Batas Kritis Kompleksitas Ruang: $O(1)$ vs. $O(n)$ *Call Stack Overflow***  
   Perbedaan efisiensi paling krusial terlihat ketika ukuran data hasil *bootstrap* melampaui $n = 10.000$ mahasiswa (yaitu pada $n = 25.000$, $50.000$, dan $100.000$):
   - **Faktorial Rekursif** mengalami kegagalan eksekusi (`RangeError: Maximum call stack size exceeded`) karena mesin Chrome V8 membatasi ukuran *call stack* sekitar $\sim 10.000$–$11.000$ frame aktif. Karena ekspresi `BigInt(n) * factorialRecursiveBigInt(n - 1)` merupakan **rekursi non-ekor (*non-tail recursion*)**, operasi perkalian baru dapat dijalankan setelah pemanggilan anak kembali, sehingga seluruh $n + 1$ frame wajib bertahan di memori secara serentak.
   - **Faktorial Iteratif** tetap berjalan mulus dan menyelesaikan $n = 100.000$ hanya dalam **`1.042 ms`** dengan pemakaian ruang *stack* konstan **$O(1)$** (1 frame).

4. **Efek Kompleksitas Bit pada Aritmetika Presisi Penuh (`BigInt`)**  
   Pada Grafik 7.2 (Mode `BigInt` Eksak), kurva kedua algoritma melengkung naik secara super-linear (dari `0.060 ms` pada $n = 1.000$ menjadi `3.933 ms` pada $n = 7.500$, atau naik $\sim 65\times$ ketika $n$ naik $7,5\times$). Fenomena ini bukan penyimpangan dari $\Theta(n)$ jumlah perkalian, melainkan konsekuensi nyata dari **model biaya logaritmik (*logarithmic/bit-cost model*)**: panjang bilangan $n!$ tumbuh sebesar $\Theta(n \log n)$ digit (dari 2.568 digit pada $1000!$ menjadi 25.808 digit pada $7500!$), sehingga setiap langkah perkalian ke-$i$ membutuhkan waktu proporsional terhadap jumlah digit akumulator saat itu. Bahkan pada rezim `BigInt` ini, versi **Iteratif tetap unggul `1.24x–1.83x` lebih cepat** daripada versi Rekursif.

**Kesimpulan Rekomendasi Rekayasa Perangkat Lunak:**  
Untuk perangkat lunak akademik perhitungan kombinatorika pembagian kelompok mahasiswa seperti **Faktrik**, **Algoritma Faktorial Iteratif** adalah pilihan produksi yang jauh lebih unggul karena memberikan hasil eksak yang sama dengan waktu eksekusi hingga dua kali lebih singkat, hemat memori tambahan $O(1)$, dan bebas sepenuhnya dari risiko kegagalan *Call Stack Overflow* pada kohort skala universitas.

---

## 10. Referensi

1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press. (Bab 3: *Characterizing Running Times* & Bab 4: *Divide-and-Conquer / Recurrences*).
2. Levitin, A. (2012). *Introduction to the Design and Analysis of Algorithms* (3rd ed.). Pearson. (Bab 2: *Fundamentals of the Analysis of Algorithm Efficiency — Mathematical Analysis of Nonrecursive and Recursive Algorithms*, contoh klasik analisis Faktorial rekursif hlm. 71–74).
3. Rosen, K. H. (2019). *Discrete Mathematics and Its Applications* (8th ed.). McGraw-Hill Education. (Bab 6: *Counting — Permutations, Combinations, and Distributing Objects into Boxes*).
4. Seshapanpu, J. (`spscientist`). (2018). *Students Performance in Exams Dataset*. Kaggle Public Datasets. Diakses dari https://www.kaggle.com/datasets/spscientist/students-performance-in-exams
5. MDN Web Docs. (2026). *Performance: now() method & BigInt Global Object*. Mozilla Developer Network. Diakses dari https://developer.mozilla.org/en-US/docs/Web/API/Performance/now
