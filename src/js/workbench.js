/**
 * Faktrik Workbench Controller — Tugas Besar Analisis Kompleksitas Algoritma (CAK2BAB2)
 * Topik Nomor 195: Pembagian Kelompok Kecil Mahasiswa dengan Faktorial (Iteratif vs Rekursif)
 */

import {
  STUDENTS_DATASET,
  filterStudents,
  buildCohortFromDataset
} from './dataset-bundle.js';

import {
  benchmarkGroupPartitionPair,
  runFactorialBenchmarkSuite,
  formatBigIntSummary,
  buildConcreteStudentGroups,
  parseStudentsPerformanceCsv
} from './algorithms.js';

const PRESET_SIZES = {
  ram: '100, 500, 1000, 2500, 5000, 7500, 9000, 10000, 25000, 50000, 100000',
  bigint: '50, 100, 250, 500, 1000, 2000, 3500, 5000, 7500'
};

let activeDataset = STUDENTS_DATASET;
let filteredDataset = STUDENTS_DATASET;
let lastBenchmarkRows = [];
let lastBigIntFullString = '';

/* Pengurutan bilangan bulat mandiri (Insertion Sort) tanpa Array.prototype.sort() */
function sortNumbersAsc(nums) {
  const arr = nums.slice();
  for (let i = 1; i < arr.length; i += 1) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j -= 1;
    }
    arr[j + 1] = key;
  }
  return arr;
}

function fmtInt(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fmtMs(ms) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return 'Stack Overflow';
  if (ms < 0.01) return `${ms.toFixed(5)} ms`;
  if (ms < 1) return `${ms.toFixed(4)} ms`;
  if (ms < 100) return `${ms.toFixed(3)} ms`;
  return `${ms.toFixed(2)} ms`;
}

function el(id) {
  return document.getElementById(id);
}

/* ============================================================================
 * 1. PEMBARUAN STATISTIK DATASET & KOHORT
 * ============================================================================ */

function updateFilterSummary() {
  const filters = {
    gender: el('flt-gender').value,
    group: el('flt-group').value,
    testPrep: el('flt-prep').value,
    minAvgScore: Number(el('flt-min-score').value) || 0
  };
  filteredDataset = filterStudents(activeDataset, filters);

  const count = filteredDataset.length;
  el('kpi-filtered-count').textContent = fmtInt(count);
  el('filter-status-text').textContent = `${fmtInt(count)} dari ${fmtInt(activeDataset.length)} mahasiswa asli terpilih`;

  if (count > 0) {
    let sumM = 0;
    let sumR = 0;
    let sumW = 0;
    for (let i = 0; i < count; i += 1) {
      sumM += filteredDataset[i].math;
      sumR += filteredDataset[i].reading;
      sumW += filteredDataset[i].writing;
    }
    el('kpi-mean-scores').textContent = `${(sumM / count).toFixed(1)} / ${(sumR / count).toFixed(1)} / ${(sumW / count).toFixed(1)}`;
  } else {
    el('kpi-mean-scores').textContent = '0.0 / 0.0 / 0.0';
  }
}

/* ============================================================================
 * 2. EKSEKUSI KALKULATOR PEMBAGIAN KELOMPOK MAHASISWA
 * ============================================================================ */

function runCalculator() {
  let n = Math.floor(Number(el('inp-n').value) || 0);
  let k = Math.floor(Number(el('inp-k').value) || 1);

  if (n < 1) n = 1;
  if (n > 20000) n = 20000;
  if (k < 1) k = 1;
  if (k > n) k = n;

  el('inp-n').value = String(n);
  el('inp-k').value = String(k);

  const unlabeled = el('inp-mode').value === 'unlabeled';
  const sourcePool = filteredDataset.length > 0 ? filteredDataset : activeDataset;
  const cohortInfo = buildCohortFromDataset(sourcePool, n);

  const methodLabel = cohortInfo.method === 'sampling'
    ? `Sampling Dataset Asli (n = ${fmtInt(n)} dari ${fmtInt(sourcePool.length)})`
    : cohortInfo.method === 'original'
      ? `Dataset Asli Penuh (n = ${fmtInt(n)})`
      : `Bootstrap / Duplikasi Data Asli (n = ${fmtInt(n)} dari ${fmtInt(sourcePool.length)})`;
  el('cohort-method-badge').textContent = methodLabel;

  // Tandai tombol preset yang aktif
  document.querySelectorAll('.wb-preset-btn[data-n]').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.n) === n);
  });

  // Eksekusi benchmark pasangan algoritma murni
  const res = benchmarkGroupPartitionPair(n, k, unlabeled);
  const waysFmt = formatBigIntSummary(res.ways);
  const nFactFmt = formatBigIntSummary(res.nFactorial);
  lastBigIntFullString = waysFmt.full;

  const remPart = res.r > 1 ? ` · ${res.r}!` : '';
  const unlabeledPart = unlabeled && res.g > 1 ? ` · ${res.g}!` : '';
  el('res-formula-eq').textContent = `W(${n}, ${k}) = ${n}! / ((${k}!)${res.g > 1 ? '^' + res.g : ''}${unlabeledPart}${remPart})`;

  el('res-group-breakdown').textContent = res.r === 0
    ? `${fmtInt(res.g)} kelompok penuh @ ${k} mahasiswa (tanpa sisa)`
    : `${fmtInt(res.g)} kelompok penuh @ ${k} mahasiswa + 1 kelompok sisa @ ${res.r} mahasiswa`;

  el('res-ways-short').textContent = waysFmt.shortText;
  el('res-ways-digits').textContent = fmtInt(waysFmt.digits);
  el('res-nfact-short').textContent = nFactFmt.shortText;
  el('res-nfact-digits').textContent = fmtInt(nFactFmt.digits);
  el('grp-total-ways-inline').textContent = `${waysFmt.shortText} (${fmtInt(waysFmt.digits)} digit)`;

  // Tampilan waktu Iteratif
  el('res-iter-ms').textContent = fmtMs(res.iterativeMs);
  el('res-iter-us').textContent = `${(res.iterativeMs * 1000).toFixed(2)} µs per eksekusi`;
  el('res-iter-trials').textContent = `${res.trials}x rata-rata`;

  // Tampilan waktu Rekursif
  if (res.recursiveError) {
    el('res-rec-ms').textContent = 'Stack Overflow';
    el('res-rec-us').textContent = res.recursiveError;
    el('res-rec-frames').textContent = `Gagal pada ~${fmtInt(n + 1)} frame`;
    el('res-speed-ratio').textContent = 'Melebihi batas stack';
    el('res-parity-badge').textContent = 'Iteratif berhasil · Rekursif Stack Overflow';
    el('res-parity-badge').style.color = '#fbbf24';
  } else {
    el('res-rec-ms').textContent = fmtMs(res.recursiveMs);
    el('res-rec-us').textContent = `${(res.recursiveMs * 1000).toFixed(2)} µs per eksekusi`;
    el('res-rec-frames').textContent = `O(n) · ${fmtInt(res.recursiveStackFrames)} frame`;
    const ratio = res.iterativeMs > 0 ? (res.recursiveMs / res.iterativeMs) : 1;
    el('res-speed-ratio').textContent = `${ratio.toFixed(2)}x waktu iteratif`;
    el('res-parity-badge').textContent = res.exactMatch ? 'Identik 100% (Bit-for-Bit)' : 'Berbeda';
    el('res-parity-badge').style.color = '#6ee7b7';
  }

  el('res-full-digits').textContent = waysFmt.full;

  // Bangun pratinjau kelompok mahasiswa nyata dari kohort
  renderConcreteGroups(cohortInfo.cohort, k);
}

/* ============================================================================
 * 3. PRATINJAU PEMBENTUKAN KELOMPOK NYATA DARI DATASET KAGGLE
 * ============================================================================ */

function renderConcreteGroups(cohort, k) {
  const balanced = el('grp-strategy').value === 'balanced';
  const previewCount = Math.min(k <= 6 ? 9 : 6, Math.max(1, Math.ceil(cohort.length / k)));
  const groupData = buildConcreteStudentGroups(cohort, k, balanced, previewCount);

  el('concrete-groups-summary').textContent =
    `Total terbentuk ${fmtInt(groupData.totalGroups)} kelompok dari ${fmtInt(cohort.length)} mahasiswa ` +
    `(menampilkan ${groupData.previewGroups.length} kelompok pertama; strategi: ${balanced ? 'seimbang nilai ujian dengan Merge Sort iteratif' : 'urutan baris dataset asli'}).`;

  const container = el('concrete-groups-grid');
  container.innerHTML = '';

  for (let i = 0; i < groupData.previewGroups.length; i += 1) {
    const g = groupData.previewGroups[i];
    const card = document.createElement('article');
    card.className = 'wb-group-card';

    const membersHtml = g.members.slice(0, 8).map((m) =>
      `<li>
        <span class="wb-member-id">${m.id} <span style="color:var(--p-muted);font-weight:400">(${m.gender === 'female' ? 'P' : 'L'}, ${m.group.replace('group ', '')})</span></span>
        <span class="wb-member-score">M:${m.math} R:${m.reading} W:${m.writing} &middot; <b>${m.avg.toFixed(1)}</b></span>
      </li>`
    ).join('');

    const moreLine = g.members.length > 8
      ? `<li style="justify-content:center;color:var(--p-muted)">+ ${g.members.length - 8} anggota lainnya</li>`
      : '';

    card.innerHTML = `
      <div class="wb-group-card__head">
        <h3>Kelompok ${g.groupNumber}${g.isRemainder ? ' (Sisa)' : ''}</h3>
        <span class="wb-chip">Rerata ${g.meanScore}</span>
      </div>
      <ul class="wb-member-list">${membersHtml}${moreLine}</ul>
    `;
    container.appendChild(card);
  }
}

/* ============================================================================
 * 4. BENCHMARK MULTI-UKURAN MASUKAN & GRAFIK SVG + EKSPOR PNG / CSV
 * ============================================================================ */

function parseSizesInput(raw, mode) {
  const maxAllowed = mode === 'bigint' ? 12000 : 250000;
  const parts = raw.split(/[,;\s]+/).map((s) => Math.floor(Number(s.trim()))).filter((v) => Number.isFinite(v) && v >= 1 && v <= maxAllowed);
  const unique = [];
  const sorted = sortNumbersAsc(parts);
  for (let i = 0; i < sorted.length; i += 1) {
    if (i === 0 || sorted[i] !== sorted[i - 1]) {
      unique.push(sorted[i]);
    }
  }
  return unique.length >= 2 ? unique : [100, 500, 1000, 2500, 5000, 10000];
}

function runBenchmarkSuiteUI() {
  const mode = el('bench-mode').value;
  const scaleType = el('bench-scale').value;
  const sizes = parseSizesInput(el('bench-sizes').value, mode);
  el('bench-sizes').value = sizes.join(', ');

  const baseCount = activeDataset.length;
  const rows = runFactorialBenchmarkSuite(sizes, mode, baseCount);
  lastBenchmarkRows = rows;

  const overflowRow = rows.find((r) => r.recursiveMs === null);
  el('bench-summary-chip').textContent = overflowRow
    ? `${rows.length} ukuran diuji · Rekursif Stack Overflow mulai n = ${fmtInt(overflowRow.n)}`
    : `${rows.length} ukuran diuji · Seluruh hasil Iteratif & Rekursif identik`;

  renderBenchmarkTable(rows);
  renderBenchmarkSvgChart(rows, scaleType, mode);
}

function renderBenchmarkTable(rows) {
  const tbody = el('bench-table-body');
  tbody.innerHTML = rows.map((r, idx) => {
    const recCell = r.recursiveMs !== null
      ? fmtMs(r.recursiveMs)
      : '<span style="color:#c2410c;font-weight:600">Stack Overflow</span>';
    const ratioCell = r.ratio !== null ? `${r.ratio.toFixed(2)}x` : '&mdash;';
    const statusBadge = r.recursiveMs !== null
      ? `<span class="wb-chip wb-chip--ok" style="padding:2px 8px;font-size:12px">Valid (${r.verifiedEqual ? 'Identik' : 'Cek'})</span>`
      : `<span class="wb-chip wb-chip--warn" style="padding:2px 8px;font-size:12px">RangeError (Call Stack)</span>`;

    return `
      <tr>
        <td class="mono">${idx + 1}</td>
        <td class="mono"><strong>${fmtInt(r.n)}</strong></td>
        <td>${r.dataMethod}</td>
        <td class="mono" style="color:#1941ad;font-weight:500">${fmtMs(r.iterativeMs)}</td>
        <td class="mono">${recCell}</td>
        <td class="mono">${ratioCell}</td>
        <td class="mono">1 frame</td>
        <td class="mono">${fmtInt(r.recursiveStack)} frame</td>
        <td>${statusBadge}</td>
      </tr>
    `;
  }).join('');
}

function renderBenchmarkSvgChart(rows, scaleType, mode) {
  const container = el('chart-svg-container');
  const tooltip = el('chart-tooltip');

  const W = 940;
  const H = 400;
  const padL = 78;
  const padR = 34;
  const padT = 32;
  const padB = 62;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const allPositive = [];
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].iterativeMs > 0) allPositive.push(rows[i].iterativeMs);
    if (rows[i].recursiveMs !== null && rows[i].recursiveMs > 0) allPositive.push(rows[i].recursiveMs);
  }
  const minVal = allPositive.length ? Math.min(...allPositive) * 0.7 : 0.0001;
  const maxVal = allPositive.length ? Math.max(...allPositive) * 1.24 : 1;

  const useLog = scaleType === 'log';
  const logMin = Math.log10(Math.max(minVal, 1e-6));
  const logMax = Math.log10(Math.max(maxVal, 1e-4));

  const xForIndex = (idx) => {
    if (rows.length <= 1) return padL + plotW / 2;
    if (useLog) {
      return padL + (idx / (rows.length - 1)) * plotW;
    }
    const minN = rows[0].n;
    const maxN = rows[rows.length - 1].n;
    if (maxN === minN) return padL + plotW / 2;
    return padL + ((rows[idx].n - minN) / (maxN - minN)) * plotW;
  };

  const yForMs = (ms) => {
    if (useLog) {
      const lv = Math.log10(Math.max(ms, 1e-6));
      const ratio = (lv - logMin) / Math.max(1e-9, logMax - logMin);
      return padT + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
    }
    const ratio = ms / Math.max(1e-9, maxVal);
    return padT + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  };

  // Garis grid horizontal (5 langkah)
  let yGridSvg = '';
  const ticks = 5;
  for (let t = 0; t <= ticks; t += 1) {
    const frac = t / ticks;
    const y = padT + plotH - frac * plotH;
    const val = useLog
      ? Math.pow(10, logMin + frac * (logMax - logMin))
      : frac * maxVal;
    const label = val < 0.01 ? val.toFixed(4) : val < 1 ? val.toFixed(3) : val.toFixed(2);
    yGridSvg += `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(38,37,30,0.12)" stroke-dasharray="4 4"/>
      <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="DM Mono, monospace" font-size="11.5" fill="#5a5951">${label}</text>
    `;
  }

  // Label sumbu X
  let xGridSvg = '';
  for (let i = 0; i < rows.length; i += 1) {
    const x = xForIndex(i);
    // Hindari tumpang tindih label pada skala linear rapat
    const prevX = i > 0 ? xForIndex(i - 1) : -999;
    const showLabel = (x - prevX >= 46) || i === rows.length - 1;
    xGridSvg += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${padT + plotH}" stroke="rgba(38,37,30,0.06)"/>`;
    if (showLabel) {
      const shortN = rows[i].n >= 1000 ? `${(rows[i].n / 1000).toFixed(rows[i].n % 1000 === 0 ? 0 : 1)}k` : String(rows[i].n);
      xGridSvg += `<text x="${x.toFixed(1)}" y="${padT + plotH + 22}" text-anchor="middle" font-family="DM Mono, monospace" font-size="11.5" fill="#26251e">${shortN}</text>`;
    }
  }

  // Polyline Iteratif & Rekursif
  const iterPts = rows.map((r, idx) => `${xForIndex(idx).toFixed(1)},${yForMs(r.iterativeMs).toFixed(1)}`).join(' ');
  const recValid = [];
  for (let i = 0; i < rows.length; i += 1) {
    if (rows[i].recursiveMs !== null) {
      recValid.push({ idx: i, x: xForIndex(i), y: yForMs(rows[i].recursiveMs), row: rows[i] });
    }
  }
  const recPts = recValid.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  // Penanda batas Stack Overflow pertama
  const firstOverflowIdx = rows.findIndex((r) => r.recursiveMs === null);
  let overflowSvg = '';
  if (firstOverflowIdx >= 0) {
    const ox = xForIndex(firstOverflowIdx);
    overflowSvg = `
      <line x1="${ox.toFixed(1)}" y1="${padT}" x2="${ox.toFixed(1)}" y2="${padT + plotH}" stroke="#dc2626" stroke-width="1.6" stroke-dasharray="6 4"/>
      <rect x="${Math.min(ox + 6, W - padR - 196).toFixed(1)}" y="${padT + 8}" width="190" height="24" rx="5" fill="#fee2e2" stroke="#dc2626"/>
      <text x="${Math.min(ox + 14, W - padR - 188).toFixed(1)}" y="${padT + 24}" font-family="DM Mono, monospace" font-size="11" font-weight="500" fill="#991b1b">Stack Overflow (n &ge; ${fmtInt(rows[firstOverflowIdx].n)})</text>
    `;
  }

  // Titik data interaktif
  let circlesSvg = '';
  for (let i = 0; i < rows.length; i += 1) {
    const ix = xForIndex(i);
    const iy = yForMs(rows[i].iterativeMs);
    circlesSvg += `<circle class="wb-pt" data-idx="${i}" cx="${ix.toFixed(1)}" cy="${iy.toFixed(1)}" r="5" fill="#2456d6" stroke="#ffffff" stroke-width="1.8" style="cursor:pointer"/>`;
    if (rows[i].recursiveMs !== null) {
      const ry = yForMs(rows[i].recursiveMs);
      circlesSvg += `<circle class="wb-pt" data-idx="${i}" cx="${ix.toFixed(1)}" cy="${ry.toFixed(1)}" r="5" fill="#c2410c" stroke="#ffffff" stroke-width="1.8" style="cursor:pointer"/>`;
    } else {
      const oy = padT + 14;
      circlesSvg += `<circle class="wb-pt" data-idx="${i}" cx="${ix.toFixed(1)}" cy="${oy.toFixed(1)}" r="5.5" fill="#dc2626" stroke="#ffffff" stroke-width="1.8" style="cursor:pointer"/>`;
    }
  }

  const modeTitle = mode === 'bigint'
    ? 'Mode Presisi Penuh BigInt (Kombinatorika Eksak)'
    : 'Mode Model RAM Uniform-Cost O(1) (Sampling & Bootstrap s.d. 100.000)';

  container.innerHTML = `
    <svg id="runtime-chart-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Grafik perbandingan running time Faktorial Iteratif dan Rekursif">
      <rect width="${W}" height="${H}" fill="#f4f3f0" rx="8"/>
      <text x="${padL}" y="20" font-family="Funnel Sans, system-ui, sans-serif" font-size="13" font-weight="600" fill="#26251e">${modeTitle}</text>
      ${yGridSvg}
      ${xGridSvg}
      <line x1="${padL}" y1="${padT + plotH}" x2="${W - padR}" y2="${padT + plotH}" stroke="#26251e" stroke-width="1.3"/>
      <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + plotH}" stroke="#26251e" stroke-width="1.3"/>
      ${overflowSvg}
      <polyline fill="none" stroke="#2456d6" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${iterPts}"/>
      ${recValid.length >= 2 ? `<polyline fill="none" stroke="#c2410c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="${recPts}"/>` : ''}
      ${circlesSvg}
      <text x="${padL + plotW / 2}" y="${H - 14}" text-anchor="middle" font-family="Funnel Sans, system-ui, sans-serif" font-size="13" font-weight="500" fill="#26251e">Ukuran Masukan n (Jumlah Mahasiswa dari Dataset Kaggle)</text>
      <text transform="translate(20, ${padT + plotH / 2}) rotate(-90)" text-anchor="middle" font-family="Funnel Sans, system-ui, sans-serif" font-size="13" font-weight="500" fill="#26251e">Running Time (${useLog ? 'Skala Log ms' : 'ms'})</text>
    </svg>
  `;

  container.querySelectorAll('.wb-pt').forEach((pt) => {
    pt.addEventListener('mouseenter', (ev) => {
      const idx = Number(pt.dataset.idx);
      const r = rows[idx];
      if (!r) return;
      tooltip.hidden = false;
      tooltip.innerHTML = `
        <div><strong>n = ${fmtInt(r.n)} mahasiswa</strong></div>
        <div style="color:#a8b3cf">${r.dataMethod}</div>
        <div style="margin-top:4px;color:#93c5fd">Iteratif : ${fmtMs(r.iterativeMs)} (1 frame)</div>
        <div style="color:#fdba74">Rekursif : ${r.recursiveMs !== null ? fmtMs(r.recursiveMs) + ' (' + fmtInt(r.recursiveStack) + ' frame)' : 'Stack Overflow'}</div>
        ${r.ratio !== null ? `<div>Rasio    : ${r.ratio.toFixed(2)}x</div>` : ''}
      `;
      const rect = container.closest('.wb-chart-wrap').getBoundingClientRect();
      const left = Math.min(rect.width - 270, Math.max(12, ev.clientX - rect.left + 14));
      const top = Math.max(12, ev.clientY - rect.top - 36);
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    });
    pt.addEventListener('mouseleave', () => {
      tooltip.hidden = true;
    });
  });
}

function exportChartPng() {
  const svgEl = el('runtime-chart-svg');
  if (!svgEl) return;
  const serializer = new XMLSerializer();
  const svgStr = serializer.serializeToString(svgEl);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1880;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f4f3f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const a = document.createElement('a');
    a.download = `grafik-running-time-faktorial-topik195-${el('bench-mode').value}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };
  img.src = url;
}

function exportTableCsv() {
  if (!lastBenchmarkRows.length) return;
  const header = 'No,Ukuran_Input_n,Metode_Data,Mode_Aritmetika,Iteratif_ms,Rekursif_ms,Rasio_Rek_Iter,Stack_Iteratif,Stack_Rekursif,Status\n';
  const body = lastBenchmarkRows.map((r, i) => [
    i + 1,
    r.n,
    `"${r.dataMethod}"`,
    r.arithmeticMode,
    r.iterativeMs.toFixed(6),
    r.recursiveMs !== null ? r.recursiveMs.toFixed(6) : 'STACK_OVERFLOW',
    r.ratio !== null ? r.ratio.toFixed(4) : '',
    r.iterativeStack,
    r.recursiveStack,
    r.status
  ].join(',')).join('\n');

  const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.download = `hasil-benchmark-faktorial-topik195-${el('bench-mode').value}.csv`;
  a.href = url;
  a.click();
  URL.revokeObjectURL(url);
}

/* ============================================================================
 * 5. INISIALISASI EVENT LISTENER
 * ============================================================================ */

function initWorkbench() {
  updateFilterSummary();

  ['flt-gender', 'flt-group', 'flt-prep', 'flt-min-score'].forEach((id) => {
    el(id).addEventListener('change', updateFilterSummary);
    el(id).addEventListener('input', updateFilterSummary);
  });

  el('btn-apply-filter').addEventListener('click', () => {
    updateFilterSummary();
    if (filteredDataset.length > 0) {
      el('inp-n').value = String(filteredDataset.length);
      if (Number(el('inp-k').value) > filteredDataset.length) {
        el('inp-k').value = String(Math.max(1, Math.min(4, filteredDataset.length)));
      }
      runCalculator();
    }
  });

  el('btn-reset-filter').addEventListener('click', () => {
    el('flt-gender').value = 'all';
    el('flt-group').value = 'all';
    el('flt-prep').value = 'all';
    el('flt-min-score').value = '0';
    updateFilterSummary();
    el('inp-n').value = String(activeDataset.length);
    el('inp-k').value = '4';
    runCalculator();
  });

  el('csv-upload-input').addEventListener('change', async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseStudentsPerformanceCsv(text);
      activeDataset = parsed;
      el('dataset-source-badge').textContent = `${file.name} (${fmtInt(parsed.length)} baris diunggah)`;
      updateFilterSummary();
      el('inp-n').value = String(parsed.length);
      runCalculator();
      runBenchmarkSuiteUI();
    } catch (err) {
      alert(`Gagal membaca file CSV: ${err.message}`);
    }
  });

  document.querySelectorAll('.wb-preset-btn[data-n]').forEach((btn) => {
    btn.addEventListener('click', () => {
      el('inp-n').value = btn.dataset.n;
      runCalculator();
    });
  });

  el('btn-run-calc').addEventListener('click', runCalculator);
  el('inp-mode').addEventListener('change', runCalculator);
  el('grp-strategy').addEventListener('change', () => {
    const n = Math.max(1, Math.floor(Number(el('inp-n').value) || 1000));
    const k = Math.max(1, Math.min(n, Math.floor(Number(el('inp-k').value) || 4)));
    const sourcePool = filteredDataset.length > 0 ? filteredDataset : activeDataset;
    const cohortInfo = buildCohortFromDataset(sourcePool, n);
    renderConcreteGroups(cohortInfo.cohort, k);
  });

  el('btn-copy-bigint').addEventListener('click', async () => {
    if (!lastBigIntFullString) return;
    try {
      await navigator.clipboard.writeText(lastBigIntFullString);
      const old = el('btn-copy-bigint').textContent;
      el('btn-copy-bigint').textContent = 'Tersalin!';
      setTimeout(() => { el('btn-copy-bigint').textContent = old; }, 1400);
    } catch {
      // Fallback seleksi teks
    }
  });

  el('bench-mode').addEventListener('change', () => {
    const mode = el('bench-mode').value;
    el('bench-sizes').value = PRESET_SIZES[mode];
    runBenchmarkSuiteUI();
  });
  el('bench-scale').addEventListener('change', runBenchmarkSuiteUI);
  el('btn-run-suite').addEventListener('click', runBenchmarkSuiteUI);
  el('btn-export-png').addEventListener('click', exportChartPng);
  el('btn-export-csv').addEventListener('click', exportTableCsv);

  // Dukung parameter URL opsional (?n=..., ?k=..., ?mode=ram|bigint, ?scale=linear|log, ?only=kalkulator|benchmark|chart|kelompok|algoritma)
  const params = new URLSearchParams(window.location.search);
  if (params.get('n')) el('inp-n').value = params.get('n');
  if (params.get('k')) el('inp-k').value = params.get('k');
  if (params.get('mode') === 'bigint' || params.get('mode') === 'ram') {
    el('bench-mode').value = params.get('mode');
    el('bench-sizes').value = PRESET_SIZES[params.get('mode')];
  }
  if (params.get('scale') === 'log' || params.get('scale') === 'linear') {
    el('bench-scale').value = params.get('scale');
  }

  // Eksekusi kalkulasi & benchmark awal saat halaman dimuat
  runCalculator();
  runBenchmarkSuiteUI();

  const only = params.get('only');
  if (only === 'chart') {
    document.querySelector('header.nav').style.display = 'none';
    document.body.style.paddingTop = '0';
    document.querySelector('.wb-main').style.padding = '16px 0';
    document.querySelector('.wb-hero-head').style.display = 'none';
    ['dataset', 'kalkulator', 'kelompok', 'algoritma'].forEach((id) => { el(id).style.display = 'none'; });
    el('benchmark').style.marginTop = '0';
    el('benchmark').querySelector('.wb-block__head').style.display = 'none';
    el('benchmark').querySelector('.wb-form-grid').style.display = 'none';
    el('benchmark').querySelector('.wb-table-wrap').style.display = 'none';
  } else if (only && el(only)) {
    document.querySelector('.wb-hero-head').style.display = 'none';
    ['dataset', 'kalkulator', 'benchmark', 'kelompok', 'algoritma'].forEach((id) => {
      if (id !== only) el(id).style.display = 'none';
    });
    el(only).style.marginTop = '0';
  }
}

initWorkbench();
