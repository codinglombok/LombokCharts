# FEEDBACK LOMBOKCHARTS

> **Catatan penyuntingan (2026-12-05):** sesuai kebijakan penamaan owner, nama framework dan
> proyek spesifik pada dokumen ini digeneralisasi ("framework integrator", "proyek ERP"); nama
> repo LombokCharts, ID item (LC-Dxx), dan istilah generik laporan dipertahankan apa adanya.
> **Untuk:** Tim pengembang LombokCharts (github.com/codinglombok/LombokCharts)
> **Dari:** Framework integrator (nama digeneralisasi) + Proyek ERP — sistem operasional & pelaporan dana publik (pola aplikasi contoh)
> **Versi diuji:** `lombok-charts.umd.min.js` **v0.1.0** (Apache-2.0) — vendored self-hosted di folder `resources/lombokcharts/` framework, dipakai halaman `/dashboard` starter-kit (bar + arc dari data widget nyata)
> **Lingkungan uji:** Debian 13, PHP 8.4, boot tanpa npm/CDN (sandbox tanpa Packagist & tanpa internet runtime), embed server-side JSON
> **Tanggal:** 2026-12-04
>
> **Metode:** temuan di bawah berasal dari (a) integrasi nyata di framework integrator (ter-audit XSS, embed terverifikasi), (b) kebutuhan vertikal proyek ERP untuk laporan operasional. Item bertanda **[perlu verifikasi]** adalah pertanyaan/uji yang kami minta tim konfirmasi pada build v0.1.0 — bukan klaim bug.

---

## 0. Ringkasan eksekusi

LombokCharts **layak jadi chart engine default ekosistem**: satu UMD tanpa dependensi, 13 jenis mark (bar, arc, line, area, point, histogram, boxplot, candlestick, funnel, heatmap, radar, sankey, treemap), dua renderer (SVG + Canvas), utility decimation (`lttb`, `minMaxDecimate`), theme light/dark, dan API satu pintu `LombokCharts.chart(el, { data, mark, title })` yang bisa dijelaskan dalam satu paragraf. Audit keamanan integrasi di framework kami **bersih**: bundle v0.1.0 memuat **nol** panggilan `eval(` / `new Function` (di-grep dari artefak yang kami vendor), sehingga pola embed `JSON_HEX_*` + `Safe::mark()` server-side aman tanpa kejutan. Header versi di baris pertama UMD (`/* LombokCharts v0.1.0 | Apache-2.0 | github.com/codinglombok/LombokCharts */`) membuat penomoran artefak vendored bisa diaudit — pertahankan.

Prioritas perbaikan kami (untuk aplikasi dana-publik Indonesia seperti proyek ERP): **(1) katalog locale/formatter** — saat ini bundle hanya memuat satu `toLocaleTimeString` insidental dan tidak mengekspor API locale apa pun, padahal semua laporan butuh tanggal & uang format Indonesia; **(2) kontrak `data` yang didokumentasikan** — bentuk data yang diterima tiap mark belum ada error yang bisa ditunjuk ke developer; **(3) jalur ekspor statis** (SVG/PNG) untuk lampiran PDF laporan.

| ID | Judul | Jenis | Prioritas |
|---|---|---|---|
| LC-D01 | Tidak ada API locale/formatter (axis, tooltip, legend) | Fitur | **Tinggi** |
| LC-D02 | Kontrak `data` per mark tidak didokumentasikan / tanpa error yang jelas | DX | **Tinggi** |
| LC-D03 | Tidak ada jalur ekspor SVG/PNG satu panggilan untuk lampiran laporan | Fitur | Sedang |
| LC-D04 | Pin versi + CHANGELOG untuk konsumen vendored | Proses | Sedang |
| LC-D05 | Aksesibilitas & print (komposisi hitam-putih, tabel alternatif) | Fitur | Sedang |
| LC-D06 | Ukuran bundle vs penggunaan parsial (subset mark) | DX minor | Rendah |
| LC-E01 | Streaming/update data untuk dashboard live | Ide | Rendah |

---

## 1. Temuan & permintaan (dengan bukti)

### LC-D01 — Katalog locale/formatter (priotitas tertinggi)

**Bukti:** di bundle yang kami vendor, grep `toLocale*`/`Intl.*` menghasilkan **satu** `toLocaleTimeString` dan **nol** simbol locale yang diekspor (`locale*` tidak ada di daftar export UMD). Padahal komitmen "Core-20 + Nusantara" sudah dijanjikan untuk lini produk ini (dicatat juga di feedback proyek ERP §4 poin 8).

**Kebutuhan nyata proyek ERP:** semua laporan operasional (SPJ, rekap anggaran, grafik penyerapan) menampilkan `Rp1.234.567` dan `04/12/2026` / `4 Desember 2026`. Saat ini satu-satunya jalan kami adalah **pre-format di server PHP** dan mengirim string jadi — yang merusak sumbu numerik (chart menerima string, skala `linearScale` tidak bisa bekerja benar atas nilai terformat).

**Saran:**

1. Hook formatter eksplisit per chart: `{ format: { value: fn, axisX: fn, axisY: fn, tooltip: fn } }` — formatter callback murni (fungsi) cukup; katalog locale adalah lapisan kedua.
2. Preset locale: `LombokCharts.locale('id-ID')` memetakan pemisah ribuan/desimal, simbol mata uang, urutan tanggal, dan nama bulan. Katalognya persis pola yang sudah jalan di paket validasi internal framework (24 locale) — pola yang sama bisa dipakai.
3. **[perlu verifikasi]** Pastikan default (tanpa locale) tidak mengubah perilaku v0.1.0 eksisting — pengguna vendored kami tidak boleh melihat perubahan format diam-diam.

### LC-D02 — Kontrak `data` per mark

**Bukti:** integrasi kami memanggil `LombokCharts.chart('#chart-prices', { data: data, mark: 'bar', title: '...' })` dengan `data` = array baris hasil query (diparse server, di-embed via `Safe::mark`). API menerima apapun; ketika bentuk salah, perilakunya **[perlu verifikasi]** — kami belum menemukan pesan error yang menunjuk developer ke field yang salah, dan halaman hanya berhenti di container kosong.

**Saran:** (1) satu halaman dokumen "data schema per mark" (bar: `{ label, value }[]`; arc: normalisasi share; heatmap: matriks…) dengan contoh 5 baris per mark; (2) `console.error` yang menyebut mark + field pertama yang tidak valid (di dev build), bukan blank container; (3) opsional: `LombokCharts.validate(data, mark) → list<string>` agar server-side toolkit bisa memvalidasi SEBELUM embed — cocok dengan filosofi fail-loud di framework.

### LC-D03 — Ekspor statis SVG/PNG

Laporan fisik (SPJ dicetak, ditandatangani) butuh grafik sebagai **gambar**, bukan elemen interaktif. SVG renderer sudah ada — saran: `LombokCharts.toSvg(el) → string` dan/atau `toPng(el, { scale })` satu panggilan, sehingga halaman laporan bisa menyediakan tombol "unduh grafik" tanpa dependensi tambahan. **[perlu verifikasi]** apakah SVG keluaran sudah tanpa ID/klip yang bentrok saat dua chart diekspor di satu halaman.

### LC-D04 — Pin versi + CHANGELOG

Kami vendor v0.1.0 dengan nama file ber-versi dan LICENSE terpisah (`LICENSE-lombokcharts`) — jejak audit kami butuh itu. Yang belum ada: **CHANGELOG.md** per rilis npm `lombok-charts` + kebijakan semver yang tegas (breaking = major). Tanpa itu, konsumen vendored tidak bisa menilai "apakah aman naik ke v0.2.0" tanpa diff manual. Tambahkan juga versi yang bisa dibaca runtime (`version` sudah diekspor — pertahankan) di dokumen.

### LC-D05 — Aksesibilitas & print

Laporan pemerintah sering dicetak hitam-putih dan dibaca screen reader. Saran: (1) palet print-safe atau opsi `theme: 'print'` (tekstur/hatch pattern pengganti warna pada bar/arc); (2) opsi `ariaLabel` + tabel data alternatif (visually-hidden) per chart — ini juga menutup review aksesibilitas yang mulai jadi standar di aplikasi dana publik.

### LC-D06 — Subset mark untuk bundle lebih kecil

13 mark + 2 renderer dalam satu UMD besar. Untuk halaman yang hanya perlu bar+arc (kasus dashboard kami), sarankan build per-paket atau pohon `mark` yang tree-shakeable via ESM, dengan UMD penuh tetap tersedia untuk pemakaian vendored. **[perlu verifikasi]** ukuran gzip aktual mungkin sudah kecil — kalau < 40 kB gzip, item ini bisa diabaikan.

---

## 2. Yang sudah bagus (pertahankan)

1. **Nol dependensi + UMD tunggal** — satu file, satu tag `<script>`, bekerja di sandbox tanpa npm; menyelamatkan lingkungan offline kami.
2. **Nol `eval` / `new Function`** — permukaan eksekusi kode bersih; pattern embed aman (JSON_HEX_* + marker escape) bisa diandalkan tanpa kejutan parser.
3. **Decimation bawaan** (`lttb`, `minMaxDecimate` diekspor) — jarang ada di library chart kecil; pas untuk data penyerapan harian ribuan baris.
4. **Dua renderer (SVG + Canvas)** — SVG untuk laporan cetak/crisp, Canvas untuk volume besar; arsitektur yang benar.
5. **`registerMark` + `listMarks`** — ekstensi tanpa fork; kami bisa menambah mark khusus (mis. bar "pagu vs realisasi" dua-warna) di level aplikasi.
6. **Header versi di artefak** — audit vendored jadi satu grep.

---

## 3. Ide untuk v0.2+ (dari kebutuhan proyek ERP)

1. **Mark komposit "pagu vs realisasi"** — bar berpasangan + garis % penyerapan; komposisi 3 warna dengan legenda gabungan. Kebutuhan semua laporan operasional.
2. **Watermark kepatuhan** — opsi `watermark: 'DOKUMEN RESMI — <unit kerja> …'` di level chart (bukan CSS overlay) agar ikut ke ekspor LC-D03.
3. **Animasi diskrit** untuk perbandingan periode (bulan-ke-bulan) dengan `prefers-reduced-motion` dihormati.
4. **Tema "Nusantara"** — palet warna yang kontras-aman untuk laporan formal (bukan palet dashboard SaaS) dipasangkan dengan locale id-ID (LC-D01).

---

## 4. Log pembaruan

| Tanggal | Catatan |
|---|---|
| 2026-12-04 | Feedback pertama: integrasi v0.1.0 di framework integrator (dashboard starter-kit, embed XSS-safe) + kebutuhan laporan proyek ERP (LC-D01…D06, LC-E01) |

*(Diperbarui setiap rilis LombokCharts yang kami vendor ke framework atau proyek ERP.)*
