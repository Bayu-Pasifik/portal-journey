# Portal Journey — Tasks

Legenda: `[ ]` belum, `[~]` berjalan, `[x]` selesai. Estimasi dalam jam (jam kerja efektif).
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

- [ ] T2.1 Konsep dunia 1 di ComfyUI (min. 8 varian, pilih 1), simpan prompt + seed ke `docs/prompts.md` — 2 jam
- [ ] T2.2 Panorama langit dunia 1, turunkan ke 2048×1024 — 2 jam
- [ ] T2.3 Tekstur tileable + normal + roughness (3–4 buah) — 3 jam
- [ ] T2.4 Blockout dunia 1 di Blender via MCP (skala 1 unit = 1 m) — 4 jam
- [ ] T2.5 Modeling detail low-poly, UV, material Principled sederhana — 6 jam
- [ ] T2.6 Bake AO + lightmap — 2 jam
- [ ] T2.7 Export GLB, jalankan `gltf-transform optimize` (meshopt + KTX2), cek ukuran — 1 jam
- [ ] T2.8 Muat di R3F (`useGLTF`), pasang material toon + outline, atur cahaya — 3 jam
- [ ] T2.9 Partikel/efek khas dunia 1 — 2 jam

**Selesai bila:** dunia 1 tampil di dalam portal dan terlihat sesuai `DESIGN.md`, GLB < 2 MB, > 60 fps di laptop menengah.

## Fase 3 — Dunia Lain dan Polish Visual

Ulangi T2.1–T2.9 per dunia. Estimasi per dunia: ± 20 jam, berkurang seiring workflow matang.

- [ ] T3.1 Dunia 0 Void Hub — 12 jam
- [ ] T3.2 Dunia 2 Sky Ruins — 18 jam
- [ ] T3.3 Dunia 3 Crystal Cavern — 18 jam
- [ ] T3.4 Dunia 4 Ember Wastes — 18 jam
- [ ] T3.5 Dunia 5 Final Gate — 14 jam
- [ ] T3.6 Postprocessing final: Bloom, Vignette, chromatic aberration saat tembus portal — 3 jam
- [ ] T3.7 Shader riak di bidang portal — 3 jam
- [ ] T3.8 Preload dunia berikutnya, unmount dunia yang jauh — 3 jam

Untuk MVP, kerjakan hanya dunia 0, 1, dan 5 (+ satu dunia tengah).

## Fase 4 — UI dan Konten

- [ ] T4.1 Setup font self-host (subset woff2) dan token CSS dari `DESIGN.md` — 1.5 jam
- [ ] T4.2 `Loader` dengan `useProgress` — 2 jam
- [ ] T4.3 `ProgressRail` + klik untuk lompat antar dunia — 3 jam
- [ ] T4.4 `TitleCard` animasi masuk/susut — 3 jam
- [ ] T4.5 `WorldPanel` dengan `Html` drei + leader line — 4 jam
- [ ] T4.6 `AudioToggle`, `SkipButton`, `CTAButton` — 3 jam
- [ ] T4.7 Tulis konten teks per dunia (judul, tagline, paragraf pendek, CTA) — 3 jam
- [ ] T4.8 Audio: ambient per dunia, SFX portal, crossfade — 4 jam

## Fase 5 — Optimasi dan Rilis

- [ ] T5.1 Deteksi tier GPU (`detect-gpu`) dan preset kualitas (tinggi / sedang / rendah) — 3 jam
- [ ] T5.2 Versi mobile: kurangi partikel, matikan outline, panel bottom sheet — 4 jam
- [ ] T5.3 `prefers-reduced-motion`: transisi fade tanpa fly-through — 2 jam
- [ ] T5.4 Fallback tanpa WebGL (halaman statis + gambar render) — 3 jam
- [ ] T5.5 Aksesibilitas: fokus keyboard, label tombol, teks di DOM, kontras terverifikasi — 3 jam
- [ ] T5.6 SEO dasar: title, meta description, Open Graph image — 1 jam
- [ ] T5.7 Audit ukuran: total GLB < 8 MB, first load < 2 MB — 2 jam
- [ ] T5.8 Uji lintas peramban (Chrome, Firefox, Safari) dan perangkat nyata — 3 jam
- [ ] T5.9 Workflow deploy (GitHub Actions → hosting) dan `docs/credits.md` — 2 jam
- [ ] T5.10 Rilis dan verifikasi di URL produksi — 1 jam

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
