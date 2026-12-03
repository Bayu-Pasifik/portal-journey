# Portal Journey — Tasks

Legenda: `[ ]` belum, `[~]` berjalan, `[x]` selesai, `[-]` ditunda/dibatalkan. Estimasi dalam jam (jam kerja efektif).
Bagian yang bergantung pada keputusan terbuka (lihat `PLAN.md` §11) ditandai **(blokir)**.

## Fase 0 — Persiapan

- [x] T0.1 Putuskan tema/brand, nama proyek, jumlah dunia MVP — keputusan di `PLAN.md` §11 (4 dunia, GitHub Pages)
- [x] T0.2 Blender MCP terhubung (Blender 5.3.0, `execute_code` jalan). Addon protokol 16 vs 17 hanya peringatan; update opsional lewat `uvx mcp-for-blender install-addon`
- [x] T0.3 Scaffold Vite + React + TypeScript + R3F + drei + postprocessing + zustand (build lulus)
- [x] T0.4 Init git, `.gitignore`, repo GitHub `Bayu-Pasifik/portal-journey` (kosong, publik)
- [x] T0.5 ComfyUI siap: Z-Image Turbo (tidak ada checkpoint SD/LoRA), workflow `comfy/workflows/zimage-txt2img.json`, runner `comfy/run.mjs`, tes gambar lulus. Konsistensi gaya lewat awalan prompt di `docs/prompts.md`

## Fase 1 — Prototype Mekanik

- [x] T1.1 Komponen `Experience` dengan `Canvas`, layer scroll native `ScrollLayer` (drei `ScrollControls` diganti: event scroll tidak sampai di setup ini)
- [x] T1.2 `CameraRail`: `CatmullRomCurve3` melewati portal, kamera mengikuti scroll dengan damping, arah pandang dari kurva, FOV melebar dekat portal
- [x] T1.3 `Portal` placeholder (cincin emisif berdenyut + `Mask` stencil)
- [x] T1.4 Dua dunia placeholder dari primitif geometri, terlihat hanya lewat portal sampai ditembus — 3 jam
- [x] T1.5 Hook `useWorldTheme`: lerp fog, warna latar, bloom berdasarkan jarak ke portal — 2 jam
- [x] T1.6 Uji stencil bersama `EffectComposer`; solusi: `stencilBuffer` + `multisampling={0}`, langit dunia tanpa depthWrite
- [x] T1.7 Zustand store: dunia aktif, progress, audio — 1 jam

**Selesai bila:** scroll membawa kamera menembus dua portal, warna dan fog berubah mulus, tanpa glitch stencil.

## Fase 2 — Dunia 1 (jalur aset penuh)

- [x] T2.1 Konsep Neon District: 8 varian, dipilih seed 12 (`docs/concepts/neon-district.webp`), prompt di `docs/prompts.md`
- [x] T2.2 Langit Neon District 2048×1024 (bukan equirect sejati; di three dicerminkan agar sambungan tersembunyi)
- [x] T2.3 Tekstur aspal, dinding, logam + normal + roughness lewat `tools/maps.mjs`
- [x] T2.4 Blockout dan modeling: `tools/blender/neon_district.py` (jalan 12 m, 2 sisi gedung, skala 1 unit = 1 m)
- [x] T2.5 Detail low-poly: atap, tangki, antena, kanopi, rolling shutter, papan neon, tiang lampu, marka; UV planar berskala meter, material digabung jadi 8 objek (±5,9k tri)
- [x] T2.6 Bake AO ke vertex color (`tools/blender/bake_ao.py`, Cycles, jarak 6 m); bukan lightmap atlas
- [x] T2.7 Export GLB, `tools/optimize-glb.mjs` (webp + meshopt + quantize): 8,2 MB menjadi 1,5 MB. KTX2 tidak dipakai karena `toktx` tidak ada; webp didukung three
- [x] T2.8 `NeonDistrict.tsx`: GLB dimuat, material jadi toon, stencil lewat portal, lampu global konstan (`ThemeLights`). Outline belum
- [x] T2.9 Hujan (`Rain`), kedip neon, langit bertekstur

**Selesai bila:** dunia 1 tampil di dalam portal dan terlihat sesuai `DESIGN.md`, GLB < 2 MB, > 60 fps di laptop menengah.

## Fase 3 — Dunia Lain dan Polish Visual

Ulangi T2.1–T2.9 per dunia. Estimasi per dunia: ± 20 jam, berkurang seiring workflow matang.

- [x] T3.1 Dunia 0 Void Hub: `tools/blender/void_hub.py` (lantai bergaris cyan, monolit, serpihan), langit nebula, debu melayang
- [-] T3.2 Dunia 2 Sky Ruins — ditunda pasca-MVP (PLAN §11)
- [x] T3.3 Dunia Crystal Cavern: terowongan gua prosedural, kristal emisif, stalaktit, AO bake, spora melayang
- [-] T3.4 Dunia 4 Ember Wastes — ditunda pasca-MVP (PLAN §11)
- [x] T3.5 Dunia Final Gate: plaza marmer emas, pilar, gerbang bercahaya, debu emas naik
- [x] T3.6 Postprocessing: Bloom (per tema), Vignette, Chromatic Aberration melonjak + flash putih saat tembus portal (`PostFx`, `.flash`)
- [x] T3.7 Shader riak di bidang portal (`PortalShimmer`, aditif, cincin riak + tepi bergelombang)
- [x] T3.8 Hanya dunia aktif + berikutnya yang dipasang, preload dunia setelahnya, lampu konstan (`Experience`)

Untuk MVP, kerjakan hanya dunia 0, 1, dan 5 (+ satu dunia tengah).

## Fase 4 — UI dan Konten

- [x] T4.1 Font self-host via `@fontsource` (Unbounded, DM Sans, JetBrains Mono, subset latin woff2) + token CSS dari DESIGN.md
- [x] T4.2 `Loader`: persen besar + garis progres (`useProgress`), wipe diagonal, pengaman 12 dtk
- [x] T4.3 `ProgressRail`: titik per dunia, isi garis mengikuti progres, klik untuk lompat (`jumpTo`)
- [x] T4.4 `TitleCard`: nomor, nama, tagline; masuk lalu menyusut ke HUD
- [x] T4.5 `WorldPanels`: panel teks menempel di titik 3D (`Html` drei) dengan garis penunjuk, memudar menurut jarak kamera
- [x] T4.6 `AudioToggle`, `SkipButton` (muncul setelah 3 dtk), `CTAButton` (tautan ke repo GitHub, muncul di akhir)
- [x] T4.7 Konten per dunia di `src/lib/content.ts` (teks contoh studio fiktif; ganti sesuai brand nyata)
- [x] T4.8 Audio sintetis WebAudio (`src/lib/audio.ts`): bed per dunia, whoosh portal, tick UI, crossfade 1,5 dtk. Tanpa berkas audio, jadi tanpa urusan lisensi

## Fase 5 — Optimasi dan Rilis

- [x] T5.1 Tiga tingkat kualitas (`high`/`medium`/`low`): tebakan awal dari layar sentuh/RAM/CPU, turun otomatis lewat drei `PerformanceMonitor`. `detect-gpu` tidak dipakai karena mengunduh data benchmark dari CDN pihak ketiga
- [x] T5.2 Mobile: partikel dikurangi per kualitas, panel 3D diganti bottom sheet, FOV dan offset kamera disesuaikan layar potret. Outline belum ada sehingga tidak ada yang dimatikan
- [x] T5.3 `prefers-reduced-motion`: tanpa parallax, lonjakan FOV, aberasi, partikel bergerak, flash, dan lompat halus. Kamera tetap mengikuti scroll karena itu gerak yang dikendalikan pengguna
- [x] T5.4 Fallback tanpa WebGL (`Fallback.tsx`, 4 gambar render) dan `Boundary` untuk kegagalan scene; diuji dengan WebGL dimatikan
- [x] T5.5 Fokus keyboard terlihat, label tombol, seluruh teks di DOM (`A11y`), live region, kontras diukur: semua ≥ 4,5:1 (teks utama 17:1, muted 6,3:1, aksen merah muda 5,4:1)
- [x] T5.6 SEO: title, description, canonical, Open Graph, Twitter card, `og.jpg` 1200×630, noscript
- [x] T5.7 Ukuran: GLB total 2,3 MB (batas 8 MB); muat awal sampai loader selesai 1,55 MB mentah (JS 1,3 MB sebelum gzip, ±0,38 MB sesudah), batas 2 MB. Dunia berikutnya dimuat setelah loader
- [~] T5.8 Diuji di Chromium desktop dan emulasi ponsel (390×844) dengan reduced-motion, serta tanpa WebGL. Firefox: uji otomatis gagal di tahap navigasi harness (bukan hasil aplikasi), Safari dan perangkat nyata belum diuji. Perlu dicek manual
- [x] T5.9 `.github/workflows/deploy.yml` (build `VITE_BASE=/portal-journey/`, deploy GitHub Pages), `README.md`, `docs/credits.md`
- [x] T5.10 Rilis dan verifikasi di https://bayu-pasifik.github.io/portal-journey/: 4 dunia terjangkau lewat scroll, CTA muncul, 0 error konsol, 0 respons 4xx

## Total Perkiraan

| Cakupan | Jam |
|---------|-----|
| MVP (3–4 dunia) | ± 110–130 |
| Penuh (6 dunia) | ± 170–190 |

## Urutan Eksekusi yang Disarankan

1. T0.1 → T0.2 → T0.3 (tidak ada yang berjalan tanpa ini)
2. Fase 1 penuh sebelum membuat aset apa pun. Mekanik portal adalah risiko terbesar.
3. Fase 2 sebagai uji pipeline. Semua pelajaran dicatat sebelum membuat dunia lain.
4. Fase 4 dapat berjalan paralel dengan Fase 3 setelah satu dunia selesai.
5. Fase 5 hanya setelah semua dunia MVP selesai.

## Definition of Done (per task aset)

- GLB lolos `gltf-transform inspect` tanpa peringatan besar.
- Ukuran dan poly dalam anggaran `PLAN.md` §4.3.
- Tampilan dibandingkan dengan konsep dan palet di `DESIGN.md`.
- Prompt, seed, dan workflow tersimpan di repo.
