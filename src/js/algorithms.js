/**
 * Tugas Besar Analisis Kompleksitas Algoritma (CAK2BAB2) — Topik Nomor 195
 * Domain: Pendidikan | Dataset: Students Performance in Exams (Kaggle)
 * Algoritma: Faktorial (Versi Iteratif vs Versi Rekursif)
 *
 * Seluruh fungsi algoritma diimplementasikan secara mandiri dari nol tanpa
 * menggunakan fungsi kombinatorika/search/sort bawaan bahasa atau pustaka pihak ketiga.
 * Pengukuran waktu eksekusi menggunakan performance.now() murni pada blok algoritma.
 */

const MOD_PRIME = 1000000007;

/* ============================================================================
 * 1. ALGORITMA FAKTORIAL — VERSI ITERATIF & REKURSIF (EXACT BIGINT)
 * ============================================================================ */

/**
 * Menghitung n! secara iteratif menggunakan BigInt presisi penuh.
 * Kompleksitas Waktu (Model RAM): Theta(n) — Terbaik O(n), Rata-rata O(n), Terburuk O(n)
 * Kompleksitas Ruang Tambahan: O(1) auxiliary stack frame
 *
 * @param {number} n - Bilangan bulat non-negatif (jumlah mahasiswa / ukuran kelompok)
 * @returns {bigint} Nilai eksak n!
 */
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

/**
 * Menghitung n! secara rekursif menggunakan BigInt presisi penuh.
 * Relasi Rekurensi: T(n) = T(n - 1) + c, dengan basis T(0) = c0, T(1) = c0
 * Kompleksitas Waktu (Model RAM): Theta(n)
 * Kompleksitas Ruang: O(n) akibat alokasi activation record pada call stack
 *
 * @param {number} n - Bilangan bulat non-negatif
 * @returns {bigint} Nilai eksak n!
 */
export function factorialRecursiveBigInt(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError('Input n harus berupa bilangan bulat non-negatif.');
  }
  if (n === 0 || n === 1) {
    return 1n;
  }
  return BigInt(n) * factorialRecursiveBigInt(n - 1);
}

/* ============================================================================
 * 2. ALGORITMA FAKTORIAL — MODEL RAM UNIFORM-COST (ARITMETIKA MODULAR O(1))
 *    Digunakan untuk menguji skala n hingga 100.000 mahasiswa (hasil bootstrap)
 *    di mana setiap perkalian word berukuran tetap bernilai konstan O(1).
 * ============================================================================ */

/**
 * Faktorial Iteratif (Modular 10^9 + 7, operasi word O(1))
 * Catatan: 1_000_000_007 * 100_000 = 1.000000007e14 < Number.MAX_SAFE_INTEGER (9.007e15),
 * sehingga seluruh operasi perkalian bulat presisi 100% eksak di dalam IEEE-754 53-bit integer.
 */
export function factorialIterativeMod(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError('Input n harus berupa bilangan bulat non-negatif.');
  }
  let acc = 1;
  for (let i = 2; i <= n; i += 1) {
    acc = (acc * i) % MOD_PRIME;
  }
  return acc;
}

/**
 * Faktorial Rekursif (Modular 10^9 + 7, operasi word O(1), non-tail recursion)
 */
export function factorialRecursiveMod(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError('Input n harus berupa bilangan bulat non-negatif.');
  }
  if (n === 0 || n === 1) {
    return 1;
  }
  return (factorialRecursiveMod(n - 1) * n) % MOD_PRIME;
}

/* ============================================================================
 * 3. FUNGSI BANTU EKSPONENSIASI BIGINT MANDIRI & PEMBAGIAN KELOMPOK MAHASISWA
 * ============================================================================ */

/**
 * Menghitung base^exp untuk BigInt secara mandiri tanpa operator pustaka.
 */
export function powerBigInt(base, exp) {
  let result = 1n;
  let b = base;
  let e = exp;
  while (e > 0) {
    if ((e & 1) === 1) {
      result = result * b;
    }
    b = b * b;
    e = e >> 1;
  }
  return result;
}

/**
 * Menghitung banyaknya cara membagi n mahasiswa menjadi kelompok-kelompok kecil berukuran k.
 *
 * Rumus Kombinatorika Pembagian Kelompok:
 * Misalkan g = floor(n / k) adalah jumlah kelompok penuh berukuran k,
 * dan r = n mod k adalah sisa mahasiswa (membentuk 1 kelompok sisa berukuran r bila r > 0).
 *
 * - Mode Kelompok Tak-Berlabel / Setara (unlabeled = true):
 *     W(n, k) = n! / ( (k!)^g * g! * r! )
 *
 * - Mode Kelompok Berlabel / Topik Berbeda (unlabeled = false):
 *     W(n, k) = n! / ( (k!)^g * r! )
 *
 * @param {number} n - Jumlah total mahasiswa (dari dataset Students Performance)
 * @param {number} k - Ukuran anggota tiap kelompok kecil (1 <= k <= n)
 * @param {boolean} unlabeled - True jika urutan/label antar kelompok setara tidak dibedakan
 * @param {'iterative'|'recursive'} mode - Versi algoritma faktorial yang digunakan
 * @returns {bigint} Banyaknya cara pembagian kelompok secara eksak
 */
export function countStudentGroupWays(n, k, unlabeled = true, mode = 'iterative') {
  if (n < 0 || k <= 0 || k > Math.max(1, n)) {
    throw new RangeError('Parameter n dan k tidak valid (syarat: n >= 1 dan 1 <= k <= n).');
  }
  const factFn = mode === 'recursive' ? factorialRecursiveBigInt : factorialIterativeBigInt;

  if (n === 0) return 1n;

  const g = Math.floor(n / k);
  const r = n % k;

  const nFact = factFn(n);
  const kFact = factFn(k);
  const kFactPowG = powerBigInt(kFact, g);
  const rFact = r > 1 ? factFn(r) : 1n;

  if (unlabeled) {
    const gFact = g > 1 ? factFn(g) : 1n;
    return nFact / (kFactPowG * gFact * rFact);
  }
  return nFact / (kFactPowG * rFact);
}

/* ============================================================================
 * 4. PENGUKURAN RUNNING TIME PRESISI TINGGI (performance.now())
 *    Waktu diukur MURNI pada eksekusi fungsi algoritma (tanpa I/O atau DOM).
 * ============================================================================ */

// Variabel penampung global modul agar JIT engine tidak melakukan Dead-Code Elimination
let __benchmarkSink = 0;

export function readBenchmarkSink() {
  return __benchmarkSink;
}

/**
 * Menentukan jumlah pengulangan adaptif untuk input berukuran kecil
 * agar resolusi timer browser (5-100 mikrodetik) menghasilkan rata-rata akurat.
 */
function chooseAdaptiveTrials(n, arithmeticMode) {
  if (arithmeticMode === 'bigint') {
    if (n <= 50) return 600;
    if (n <= 200) return 250;
    if (n <= 600) return 80;
    if (n <= 1500) return 25;
    if (n <= 3500) return 8;
    return 3;
  }
  // Mode Model RAM O(1) Modular
  if (n <= 200) return 1500;
  if (n <= 1000) return 600;
  if (n <= 5000) return 180;
  if (n <= 15000) return 60;
  if (n <= 50000) return 25;
  return 12;
}

/**
 * Mengukur running time murni dari eksekusi algoritma pembagian kelompok mahasiswa
 * (versi Iteratif vs Rekursif) menggunakan performance.now().
 */
export function benchmarkGroupPartitionPair(n, k, unlabeled = true, customTrials = null) {
  const trials = customTrials || chooseAdaptiveTrials(n, 'bigint');

  // Warm-up simetris di luar timer agar kompilasi JIT V8 seimbang untuk kedua fungsi
  let iterValue = null;
  let recValue = null;
  let recError = null;

  const warmRuns = n <= 2500 ? 4 : 1;
  for (let w = 0; w < warmRuns; w += 1) {
    iterValue = countStudentGroupWays(n, k, unlabeled, 'iterative');
  }
  try {
    for (let w = 0; w < warmRuns; w += 1) {
      recValue = countStudentGroupWays(n, k, unlabeled, 'recursive');
    }
  } catch (err) {
    recError = err instanceof RangeError
      ? 'Stack Overflow (batas maksimum call stack terlampaui)'
      : String(err.message || err);
  }

  // 1. Pengukuran Murni Algoritma Iteratif
  let sinkIter = 0n;
  const tIterStart = performance.now();
  for (let t = 0; t < trials; t += 1) {
    sinkIter = countStudentGroupWays(n, k, unlabeled, 'iterative');
  }
  const tIterEnd = performance.now();
  const iterativeMs = (tIterEnd - tIterStart) / trials;
  __benchmarkSink = Number(sinkIter & 255n);

  // 2. Pengukuran Murni Algoritma Rekursif (bila tidak melampaui batas call stack)
  let recursiveMs = null;
  if (!recError) {
    try {
      let sinkRec = 0n;
      const tRecStart = performance.now();
      for (let t = 0; t < trials; t += 1) {
        sinkRec = countStudentGroupWays(n, k, unlabeled, 'recursive');
      }
      const tRecEnd = performance.now();
      recursiveMs = (tRecEnd - tRecStart) / trials;
      __benchmarkSink ^= Number(sinkRec & 255n);
    } catch (err) {
      recError = err instanceof RangeError
        ? 'Stack Overflow (batas maksimum call stack terlampaui)'
        : String(err.message || err);
    }
  }

  // Hitung juga nilai n! untuk ditampilkan sebagai komponen utama
  const nFactorial = factorialIterativeBigInt(n);

  return {
    n,
    k,
    g: Math.floor(n / k),
    r: n % k,
    unlabeled,
    trials,
    ways: iterValue,
    nFactorial,
    exactMatch: recError ? null : (iterValue === recValue),
    iterativeMs,
    recursiveMs,
    recursiveError: recError,
    iterativeStackFrames: 1,
    recursiveStackFrames: n + 1
  };
}

/**
 * Mengukur running time murni fungsi Faktorial Iteratif vs Rekursif pada
 * serangkaian ukuran masukan n (untuk pembuatan Grafik Perbandingan Running Time).
 *
 * @param {number[]} sizes - Daftar ukuran masukan n (jumlah mahasiswa)
 * @param {'ram'|'bigint'} arithmeticMode - 'ram' (O(1) modular word) atau 'bigint' (presisi penuh)
 * @param {number} baseDatasetSize - Ukuran dataset asli sebelum bootstrap (default 1000)
 */
export function runFactorialBenchmarkSuite(sizes, arithmeticMode = 'ram', baseDatasetSize = 1000) {
  const iterFn = arithmeticMode === 'bigint' ? factorialIterativeBigInt : factorialIterativeMod;
  const recFn = arithmeticMode === 'bigint' ? factorialRecursiveBigInt : factorialRecursiveMod;

  const results = [];

  for (let sIdx = 0; sIdx < sizes.length; sIdx += 1) {
    const n = sizes[sIdx];
    const trials = chooseAdaptiveTrials(n, arithmeticMode);
    const dataMethod = n < baseDatasetSize
      ? 'Sampling Dataset Asli'
      : (n === baseDatasetSize ? 'Dataset Asli Penuh' : 'Bootstrap / Duplikasi');

    // Warm-up iteratif (di luar blok pengukuran waktu)
    const warmIter = iterFn(Math.min(n, 64));
    __benchmarkSink ^= typeof warmIter === 'bigint' ? Number(warmIter & 15n) : (warmIter & 15);

    // Pengukuran murni Faktorial Iteratif
    let lastIter = null;
    const t0Iter = performance.now();
    for (let t = 0; t < trials; t += 1) {
      lastIter = iterFn(n);
    }
    const t1Iter = performance.now();
    const iterativeMs = (t1Iter - t0Iter) / trials;
    __benchmarkSink ^= typeof lastIter === 'bigint' ? Number(lastIter & 63n) : (lastIter & 63);

    // Pengukuran murni Faktorial Rekursif
    let recursiveMs = null;
    let recursiveStatus = 'OK';
    let lastRec = null;

    try {
      // Uji 1x untuk memastikan call stack aman sebelum loop pengukuran
      lastRec = recFn(n);
      const t0Rec = performance.now();
      for (let t = 0; t < trials; t += 1) {
        lastRec = recFn(n);
      }
      const t1Rec = performance.now();
      recursiveMs = (t1Rec - t0Rec) / trials;
      __benchmarkSink ^= typeof lastRec === 'bigint' ? Number(lastRec & 63n) : (lastRec & 63);
    } catch (err) {
      recursiveMs = null;
      recursiveStatus = err instanceof RangeError ? 'Stack Overflow' : 'Error';
    }

    const verifiedEqual = recursiveMs !== null ? (lastIter === lastRec) : null;

    results.push({
      n,
      trials,
      arithmeticMode,
      dataMethod,
      iterativeMs,
      recursiveMs,
      ratio: (recursiveMs !== null && iterativeMs > 0) ? (recursiveMs / iterativeMs) : null,
      iterativeStack: 1,
      recursiveStack: n + 1,
      status: recursiveStatus,
      verifiedEqual
    });
  }

  return results;
}

/* ============================================================================
 * 5. FORMATTER ANGKA BESAR (BIGINT) & PEMBENTUKAN SAMPEL KELOMPOK MAHASISWA
 * ============================================================================ */

/**
 * Memformat BigInt menjadi ringkasan ilmiah, jumlah digit, dan pratinjau digit.
 */
export function formatBigIntSummary(value) {
  const str = value.toString(10);
  const digits = str.length;
  if (digits <= 18) {
    const formatted = str.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return {
      digits,
      shortText: formatted,
      scientific: digits > 6 ? `${str[0]},${str.slice(1, 5)} × 10^${digits - 1}` : formatted,
      headDigits: str,
      tailDigits: '',
      full: str
    };
  }
  const mantissa = `${str[0]},${str.slice(1, 7)}`;
  const exponent = digits - 1;
  return {
    digits,
    shortText: `${mantissa} × 10^${exponent}`,
    scientific: `${mantissa} × 10^${exponent}`,
    headDigits: str.slice(0, 24),
    tailDigits: str.slice(-18),
    full: str
  };
}

/**
 * Merge Sort mandiri (bottom-up iteratif) untuk mengurutkan salinan mahasiswa
 * berdasarkan rata-rata nilai ujian saat menyusun kelompok belajar seimbang,
 * tanpa menggunakan Array.prototype.sort() bawaan bahasa pemrograman.
 */
export function sortStudentsByScoreDesc(records) {
  const arr = records.slice();
  const n = arr.length;
  if (n <= 1) return arr;
  const aux = new Array(n);

  for (let width = 1; width < n; width *= 2) {
    for (let left = 0; left < n; left += 2 * width) {
      const mid = Math.min(left + width, n);
      const right = Math.min(left + 2 * width, n);
      let i = left;
      let j = mid;
      for (let p = left; p < right; p += 1) {
        if (i < mid && (j >= right || arr[i].avg >= arr[j].avg)) {
          aux[p] = arr[i];
          i += 1;
        } else {
          aux[p] = arr[j];
          j += 1;
        }
      }
      for (let p = left; p < right; p += 1) {
        arr[p] = aux[p];
      }
    }
  }
  return arr;
}

/**
 * Membentuk konfigurasi sampel kelompok nyata dari kohort mahasiswa terpilih
 * (menampilkan hingga maxGroups kelompok pertama untuk inspeksi akademik).
 */
export function buildConcreteStudentGroups(cohort, k, balanced = true, maxGroups = 12) {
  if (!Array.isArray(cohort) || cohort.length === 0 || k <= 0) {
    return { totalGroups: 0, remainderCount: 0, previewGroups: [] };
  }
  const n = cohort.length;
  const fullGroups = Math.floor(n / k);
  const remainderCount = n % k;
  const totalGroups = fullGroups + (remainderCount > 0 ? 1 : 0);

  const ordered = balanced ? sortStudentsByScoreDesc(cohort) : cohort.slice();
  const buckets = Array.from({ length: totalGroups }, (_, idx) => ({
    groupNumber: idx + 1,
    isRemainder: idx >= fullGroups,
    members: []
  }));

  if (balanced && fullGroups > 1) {
    // Distribusi snake-draft pada kelompok penuh agar rata-rata nilai tiap kelompok seimbang
    const limit = fullGroups * k;
    for (let idx = 0; idx < limit; idx += 1) {
      const round = Math.floor(idx / fullGroups);
      const pos = idx % fullGroups;
      const targetBucket = (round % 2 === 0) ? pos : (fullGroups - 1 - pos);
      buckets[targetBucket].members.push(ordered[idx]);
    }
    for (let idx = limit; idx < n; idx += 1) {
      buckets[fullGroups].members.push(ordered[idx]);
    }
  } else {
    for (let idx = 0; idx < n; idx += 1) {
      const targetBucket = Math.min(Math.floor(idx / k), totalGroups - 1);
      buckets[targetBucket].members.push(ordered[idx]);
    }
  }

  const previewGroups = buckets.slice(0, maxGroups).map((g) => {
    const count = g.members.length;
    const sumAvg = g.members.reduce((acc, s) => acc + s.avg, 0);
    const sumMath = g.members.reduce((acc, s) => acc + s.math, 0);
    return {
      groupNumber: g.groupNumber,
      isRemainder: g.isRemainder,
      memberCount: count,
      meanScore: count ? (sumAvg / count).toFixed(1) : '0.0',
      meanMath: count ? (sumMath / count).toFixed(1) : '0.0',
      members: g.members
    };
  });

  return {
    totalGroups,
    fullGroups,
    remainderCount,
    previewGroups
  };
}

/**
 * Parser CSV mandiri untuk fitur unggah ulang file StudentsPerformance.csv dari Kaggle.
 */
export function parseStudentsPerformanceCsv(csvText) {
  const lines = csvText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    throw new Error('File CSV kosong atau tidak memiliki baris data.');
  }

  const parseCsvLine = (line) => {
    const fields = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        fields.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    fields.push(cur.trim());
    return fields;
  };

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idxGender = headers.indexOf('gender');
  const idxGroup = headers.indexOf('race/ethnicity');
  const idxEdu = headers.indexOf('parental level of education');
  const idxLunch = headers.indexOf('lunch');
  const idxPrep = headers.indexOf('test preparation course');
  const idxMath = headers.indexOf('math score');
  const idxRead = headers.indexOf('reading score');
  const idxWrite = headers.indexOf('writing score');

  if (idxMath === -1 || idxRead === -1 || idxWrite === -1) {
    throw new Error('Kolom wajib (math score, reading score, writing score) tidak ditemukan pada CSV.');
  }

  const parsed = [];
  for (let r = 1; r < lines.length; r += 1) {
    const cols = parseCsvLine(lines[r]);
    if (cols.length < 3) continue;
    const math = Number(cols[idxMath]) || 0;
    const reading = Number(cols[idxRead]) || 0;
    const writing = Number(cols[idxWrite]) || 0;
    parsed.push({
      id: `STD-${String(parsed.length + 1).padStart(4, '0')}`,
      gender: idxGender >= 0 ? cols[idxGender] : 'unspecified',
      group: idxGroup >= 0 ? cols[idxGroup] : 'group A',
      parentalEducation: idxEdu >= 0 ? cols[idxEdu] : 'unspecified',
      lunch: idxLunch >= 0 ? cols[idxLunch] : 'standard',
      testPrep: idxPrep >= 0 ? cols[idxPrep] : 'none',
      math,
      reading,
      writing,
      avg: Math.round(((math + reading + writing) / 3) * 100) / 100
    });
  }

  if (parsed.length === 0) {
    throw new Error('Tidak ada baris mahasiswa valid yang berhasil dibaca.');
  }
  return parsed;
}
