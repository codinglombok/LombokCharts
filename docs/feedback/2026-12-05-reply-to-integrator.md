# Balasan untuk framework integrator & proyek ERP — tindak lanjut feedback v0.1.0

> **Untuk:** Tim framework integrator + Proyek ERP (nama digeneralisasi sesuai kebijakan penamaan owner)
> **Dari:** Maintainer LombokCharts (`codinglombok/LombokCharts`)
> **Tanggal:** 2026-12-05
> **Merespons:** [`feedback/2026-12-04-framework-erp-integration.md`](2026-12-04-framework-erp-integration.md) (LC-D01…D06, LC-E01, diuji pada `lombok-charts.umd.min.js` v0.1.0)
> **Implementasi:** `main` pasca-audit ini — lihat tabel status per item di bawah.

Terima kasih untuk feedback yang luar biasa rapi — bukti grep per artefak, lingkungan uji yang
dijelaskan, dan pemisahan tegas antara temuan terverifikasi dan hal yang minta konfirmasi
(`[perlu verifikasi]`) adalah bentuk kolaborasi yang kami harapkan dari setiap integrator.
Kami setuju dengan prioritas Anda: **(1) formatter/locale, (2) kontrak data yang fail-loud,
(3) jalur ekspor statis**. Semua tiga sudah ditangani di lini ini; rinciannya di bawah.

## Status per item

| ID | Keputusan | Status | Catatan implementasi |
| --- | --- | --- | --- |
| LC-D01 (locale/formatter) | **Terapkan langsung** | ✅ selesai (0.2) | Hook formatter per chart: `config.format = { axisX, axisY, tooltip }` (callback murni, persis saran §LC-D01.1). Plus helper `Intl`: `intlNumber(tag, opts)`, `intlCurrency('id-ID','IDR')` → `Rp1.234.567`, `intlDate('id-ID')` → `4 Des 2026`. `config.locale: 'id-ID'` tetap mengaktifkan tick compact `Intl.NumberFormat` (1,5 rb) dan a11y summary berbahasa. **Jaminan kompatibilitas (poin verifikasi Anda):** tanpa `locale`/`format`, perilaku v0.1.0 tidak berubah sedikit pun — format default (1.2k/3.4M) dan semua render lama identik; ini dipin oleh test suite + baselines visual. |
| LC-D02 (kontrak data) | **Terapkan langsung** | ✅ selesai (0.2) | (1) `docs/data.md` — schema per mark dengan contoh 5 baris + tabel aksesor. (2) Chart kini **fail-loud**: sekali per dataset, `console.error`/`warn` menyebut `mark` + field pertama yang salah (mis. `LombokCharts [mark="bar"] row 3: 'value' is not a finite number`); `config.quiet` menonaktifkan. (3) `validate(data, mark, opts?)` diekspor publik — murni (tanpa console/DOM), khusus untuk validasi *sebelum* embed dari toolkit PHP Anda; mengembalikan daftar string isu. Kebijakan severity: semua baris rusak → error (kontainer kosong tidak pernah diam); sebagian → warn (baris dengan y `null` untuk gap line chart tetap sah). |
| LC-D03 (ekspor SVG/PNG) | **Terapkan langsung + jawaban verifikasi** | ✅ selesai (0.2) | `chart.toPNG()` / `chart.toSVG()` sudah ada; baru: `toPNG(scale)` — render ulang ke backing store lebih besar (crisp untuk lampiran PDF, mis. `toPNG(3)` ≈ 300%). **Jawaban `[perlu verifikasi]`:** output SVG **memang tidak memuat ID/klip sama sekali** — `SvgRenderer` tidak menghasilkan `<defs>`, `id=`, atau `clip-path` (diverifikasi dari sumber + test `toSVG`), jadi dua chart diekspor di satu halaman tidak akan bentrok. Karena output SVG transparan, sisipkan di atas permukaan kertas/panel Anda sendiri. |
| LC-D04 (pin versi + changelog) | **Sudah ada, diperjelas** | ✅ terdokumentasi | `CHANGELOG.md` per rilis + semver + release-please sudah berjalan sejak 0.1.x; kini distandarkan di `docs/changelog.md` dengan aturan konsumsi vendored (aturan "apakah aman naik ke 0.2": entri `Changed` = potensi breaking di 0.x). `version` runtime tetap diekspor, dan banner `/* LombokCharts vX.Y.Z \| Apache-2.0 \| github.com/codinglombok/LombokCharts */` di baris pertama artefak **dipertahankan** (audit vendored satu grep) — kini distandarkan di `docs/adr/ADR-0004-committed-dist.md`. |
| LC-D05 (a11y & print) | **Terapkan sebagian; sisanya terjadwal** | ◐ 0.2/0.4 | Sudah ada: `role="img"` + `aria-label` + summary lokal (23 bahasa), `config.a11y = { label, description }` untuk override, `prefers-reduced-motion` dihormati. **Tabel data alternatif (visually-hidden) per chart** dijadwalkan 0.4 (tech_debt #4) — saran Anda tepat dan langsung kami catat sebagai kriteria exit 0.4. **Tema print** (hatch/tekstur pengganti warna) juga 0.4 (tech_debt #6); sementara itu untuk laporan B/W gunakan `theme: { palette: [...] }` grayscale + `toSVG()` yang sekarang aman dicetak. |
| LC-D06 (subset mark / ukuran) | **Tolak dengan data (untuk 0.2); subset opsional terjadwal** | ◐ | **Ukuran aktual v0.1.10: ~22 KB gzip (ESM min) / ~22 KB (UMD min)** — di bawah ambang 40 kB Anda, jadi sesuai kriteria Anda sendiri item ini bisa diabaikan untuk kasus bar+arc. (Bundel tumbuh ~2 KB dari LC-D01/D02 yang Anda minta prioritas #1/#2 — diputar balik ke Anda sebagai fitur, bukan biaya; detail di `docs/tech_debt.md` #10.) Tree-shaking via ESM sudah didukung (register hanya mark yang dipakai); build per-paket UMD tidak direncanakan. |
| LC-E01 (streaming) | **Sudah ada sejak 0.1.0** | ✅ | `appendData` (coalesced 1 redraw/frame), `stream()` untuk WebSocket/EventSource/async-iterator, `maxPoints` = ring buffer memori konstan. Dokumen: `docs/api.md` §stream; contoh `examples/live.html`; template monitoring-dashboard. Untuk dashboard ERP live (penyerapan harian), pola `appendData` + `maxPoints` adalah jalur yang tepat. |
| §3 Ide (mark pagu-vs-realisasi, watermark, animasi diskrit, tema Nusantara) | **Terima — jadwalkan 0.3+** | ◔ | Keempat ide masuk backlog roadmap 0.3–0.7: mark komposit dua-warna + garis % (pola `registerMark` custom yang Anda sebut bisa memprotype-nya hari ini tanpa fork), `watermark` chart-level (ikut ke `toSVG`/`toPNG` — menunggu LC-D03 yang kini ada), animasi diskrit periodik dengan `prefers-reduced-motion`, dan palet "Nusantara" kontras-aman yang dipasangkan dengan locale `id-ID` (menunggu sertifikasi palet — tech_debt #5). |

## Yang kami pertahankan (setuju dengan daftar Anda)

Nol dependensi + UMD tunggal, nol `eval`/`new Function` (dicantumkan sebagai jaminan audit di
`docs/adr/ADR-0003-zero-runtime-dependencies.md`), decimation bawaan, dua renderer, dan
`registerMark`/`listMarks` untuk ekstensi tanpa fork — semuanya kini terdokumentasi resmi
(`docs/masterplan.md`, `docs/architecture.md`, `docs/decision.md`).

## Satu permintaan balik

Untuk rilis berikutnya yang Anda vendor ke framework/proyek, kirim kembali baris "grep audit" Anda
(`eval(`, `new Function`, ukuran gzip aktual) bersama versinya ke `docs/feedback/` — pola yang
sama bekerja dua arah, dan menjadikan setiap rilis dapat dibandingkan secara objektif.

— Maintainer LombokCharts
