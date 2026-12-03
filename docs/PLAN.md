# Portal Journey — Rencana Proyek

Landing page 3D interaktif. Pengunjung scroll dan "menembus" serangkaian portal. Tiap portal membuka dunia dengan mood, palet warna, dan musik yang berbeda. Gaya visual terinspirasi anime gacha (Wuthering Waves / Zenless Zone Zero): cel-shaded, kontras tinggi, UI tajam, efek partikel.

## 1. Konsep

**Tagline sementara:** "Satu scroll. Banyak dunia."

**Pengalaman inti:**
1. Hero: satu portal besar melayang di ruang gelap, bergetar pelan.
2. Scroll: kamera bergerak maju dan menembus portal.
3. Dunia 1 muncul di dalam portal (stencil mask), lalu melebar memenuhi layar.
4. Di ujung dunia ada portal berikutnya. Ulangi.
5. Dunia terakhir: CTA (kontak / daftar / download).

**Prinsip:** setiap dunia adalah satu "section" landing page. Konten teks muncul sebagai panel `Html` di dalam dunia, bukan overlay datar.

## 2. Aturan IP (penting)

Gaya Wuthering Waves / ZZZ hanya jadi **referensi estetika**. Dunia, karakter, dan logo dibuat orisinal.

- Jangan memakai model, tekstur, atau logo milik Kuro Games / miHoYo.
- Jangan commit aset game ke repo publik.
- Jika proyek dibuat sebagai fan project, beri disclaimer non-komersial dan pisahkan aset game dari repo (`.gitignore`), seperti pada Solaris Museum.
- Rekomendasi: bangun dunia orisinal dengan palet dan mood terinspirasi, supaya aman dipublikasikan.

## 3. Daftar Dunia (draft)

| # | Dunia | Mood | Palet | Elemen kunci |
|---|-------|------|-------|--------------|
| 0 | Void Hub | misterius, tenang | hitam, ungu tua, cyan | portal utama, debu bintang |
| 1 | Neon District | padat, energik | magenta, cyan, kuning | gedung low-poly, neon sign, hujan |
| 2 | Sky Ruins | luas, melankolis | putih, emas, biru langit | pulau melayang, reruntuhan, awan |
| 3 | Crystal Cavern | dingin, sakral | teal, biru es, putih | kristal emisif, kabut, refleksi |
| 4 | Ember Wastes | keras, dramatis | oranye, merah, hitam | batu vulkanik, bara beterbangan |
| 5 | Final Gate | klimaks, hangat | emas, putih | portal CTA, partikel konvergen |

Jumlah dunia bisa dikurangi menjadi 3–4 untuk MVP.

## 4. Pipeline Aset

```
ComfyUI ──► konsep, panorama, tekstur, (opsional) image-to-3D
   │
Blender ──► modeling, UV, bake, rig sederhana, export GLB
   │
gltf-transform ──► meshopt + KTX2 + dedup + prune
   │
React Three Fiber ──► render, scroll, shader, UI
```

### 4.1 ComfyUI

- **Konsep dunia:** satu gambar konsep per dunia. Pakai satu checkpoint + satu LoRA gaya yang sama agar konsisten. Simpan prompt dan seed di `docs/prompts.md`.
- **Panorama 360:** equirectangular untuk langit tiap dunia (workflow panorama / outpainting). Resolusi 4096×2048, lalu turunkan ke 2048×1024 untuk web.
- **Tekstur tileable:** batu, logam, kristal, aspal. Gunakan node seamless/tiling, lalu generate normal dan roughness map.
- **Image-to-3D (opsional):** props kecil (kristal, lentera, patung) lewat Hunyuan3D / TRELLIS. Selalu retopo di Blender; jangan pakai mesh mentah.
- Simpan workflow JSON di `comfy/workflows/` agar bisa diulang.

### 4.2 Blender

- Satu file `.blend` per dunia, satu collection per dunia.
- Skala: 1 unit = 1 meter. Terapkan scale dan rotation sebelum export.
- Modeling low-poly; detail dari tekstur dan normal map.
- Bake: ambient occlusion + lightmap ke texture, supaya runtime tidak butuh banyak light.
- Material: Principled BSDF sederhana (base color, emission, normal). Hindari node yang tidak bisa di-export ke glTF.
- Portal frame: mesh torus/ring dengan emission, plus mesh bidang "mask" terpisah bernama `PortalMask`.
- Export: GLB, Draco/meshopt dimatikan di Blender (kompresi dilakukan di gltf-transform).
- Cek lewat Blender MCP: `get_scene_info`, `look`, dan `execute_blender_code` untuk batch rename, apply modifier, dan export.

### 4.3 Optimasi

```bash
npx gltf-transform optimize world1.glb world1.opt.glb \
  --compress meshopt --texture-compress ktx2
```

Target anggaran:

| Item | Batas |
|------|-------|
| Total GLB semua dunia | < 8 MB |
| Poly per dunia | < 80k |
| Texture per dunia | < 4 buah, maks 2048 px |
| Draw call per dunia | < 150 |
| First load (hero saja) | < 2 MB |

## 5. Stack Teknis

- **Build:** Vite + React + TypeScript
- **3D:** `three`, `@react-three/fiber`, `@react-three/drei`
- **Postprocessing:** `@react-three/postprocessing` (Bloom, Vignette, ChromaticAberration ringan)
- **Scroll:** drei `ScrollControls` (MVP). Opsi lanjut: Lenis + GSAP ScrollTrigger.
- **State:** `zustand` (dunia aktif, progress, audio on/off)
- **Audio:** `howler` atau drei `PositionalAudio`, satu loop ambient per dunia
- **Hosting:** statis (IDWebhost via FTP Action, atau Vercel/Netlify)

## 6. Teknik Utama

### 6.1 Portal dengan stencil

Gunakan `Mask` dan `useMask` dari drei. Dunia berikutnya hanya terlihat lewat lubang portal sampai kamera melewatinya.

```tsx
<Mask id={1} position={[0, 0, -20]}>
  <circleGeometry args={[3, 64]} />
</Mask>

<group>
  <WorldNext stencilId={1} />
</group>
```

Saat kamera melewati bidang portal, matikan stencil dan render dunia berikutnya penuh.

### 6.2 Kamera di rel (rail)

- Definisikan `CatmullRomCurve3` yang melewati semua portal.
- `scroll.offset` (0..1) dipetakan ke posisi di kurva (`getPointAt`) dan arah pandang (`getTangentAt`).
- Tambahkan sedikit parallax dari posisi kursor / giroskop.

### 6.3 Transisi antar dunia

- Fog, warna latar, dan intensitas Bloom di-lerp berdasarkan jarak ke portal terdekat.
- Satu `useWorldTheme()` hook mengembalikan nilai interpolasi (warna, fog, musik).
- Flash putih singkat + chromatic aberration saat menembus portal.

### 6.4 Gaya anime

- Cel shading: `MeshToonMaterial` dengan gradient map 3–4 tingkat, atau shader kustom.
- Outline: inverted hull (mesh digandakan, di-scale, backface) untuk karakter dan props utama.
- Partikel: `Sparkles`, plus `Points` kustom untuk bara dan hujan.
- Tipografi: font display tebal + font mono kecil untuk label, ala UI gacha.

### 6.5 UI overlay

- Progress bar vertikal di sisi kanan dengan penanda tiap dunia (klik untuk lompat).
- Judul dunia muncul bergaya "title card" saat masuk.
- Tombol mute, tombol "Skip ke CTA", dan indikator scroll di hero.

## 7. Performa dan Aksesibilitas

- Hanya render dunia aktif dan tetangganya. Sisanya `visible={false}` atau unmount.
- Lazy-load GLB per dunia dengan `useGLTF.preload` untuk dunia berikutnya.
- Loader awal dengan `useProgress`.
- `dpr={[1, 1.5]}`, `frameloop="demand"` saat idle bila memungkinkan.
- Deteksi GPU lemah (`detect-gpu`): matikan postprocessing, kurangi partikel.
- Mobile: turunkan resolusi tekstur, nonaktifkan outline.
- `prefers-reduced-motion`: kamera pindah dengan transisi fade, bukan fly-through.
- Fallback: jika WebGL gagal, tampilkan versi statis (gambar konsep + teks).
- Semua teks penting tetap ada di DOM untuk SEO dan screen reader.
- Audio tidak autoplay; mulai setelah interaksi pertama.

## 8. Struktur Repo

```
portal-journey/
├─ public/
│  ├─ models/          # GLB hasil optimasi
│  ├─ textures/        # KTX2 / webp
│  └─ audio/
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ scenes/
│  │  ├─ Experience.tsx
│  │  ├─ CameraRail.tsx
│  │  ├─ Portal.tsx
│  │  └─ worlds/       # VoidHub.tsx, NeonDistrict.tsx, ...
│  ├─ shaders/
│  ├─ hooks/           # useWorldTheme, useDeviceTier
│  ├─ store/           # zustand
│  └─ ui/              # overlay, loader, title cards
├─ blender/            # .blend sumber (jangan commit file besar bila tidak perlu)
├─ comfy/
│  └─ workflows/       # JSON workflow
├─ docs/
│  └─ prompts.md
└─ PLAN.md
```

## 9. Roadmap

**Fase 0 — Persiapan (0.5 hari)**
- [ ] Putuskan nama, tema, dan jumlah dunia MVP
- [ ] Perbaiki versi addon Blender MCP bila masih mismatch
- [ ] Scaffold Vite + R3F + TypeScript

**Fase 1 — Prototype mekanik (1–2 hari)**
- [ ] Kamera di rel + `ScrollControls`
- [ ] 2 portal placeholder (primitif geometri)
- [ ] Stencil mask berfungsi, transisi fog dan warna

**Fase 2 — Aset dunia 1 (2–3 hari)**
- [ ] Konsep + panorama dari ComfyUI
- [ ] Blockout dan modeling di Blender
- [ ] Bake, export, optimasi, load di R3F

**Fase 3 — Dunia 2–3 + polish visual (3–4 hari)**
- [ ] Ulangi pipeline untuk dunia berikutnya
- [ ] Bloom, partikel, toon shading, outline
- [ ] Audio ambient dan SFX portal

**Fase 4 — UI dan konten (1–2 hari)**
- [ ] Title card, progress bar, panel teks per dunia
- [ ] CTA dunia terakhir

**Fase 5 — Optimasi dan rilis (1–2 hari)**
- [ ] Anggaran ukuran file, deteksi GPU, fallback mobile
- [ ] Test Lighthouse, reduced motion, tanpa WebGL
- [ ] Deploy (GitHub Actions + hosting)

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| File GLB terlalu besar | load lambat | gltf-transform, KTX2, batasi poly |
| Stencil bermasalah dengan postprocessing | portal glitch | uji lebih awal; fallback render target per dunia |
| Gaya antar dunia tidak konsisten | terlihat acak | satu LoRA, palet terkunci di tabel dunia |
| Image-to-3D menghasilkan mesh kotor | waktu retopo besar | pakai hanya untuk props kecil |
| Mobile patah-patah | pengunjung pergi | tier GPU, versi ringan, fallback statis |
| Masalah IP | repo diturunkan | semua aset orisinal, disclaimer jelas |

## 11. Keputusan (T0.1)

Pertanyaan terbuka dijawab dengan default berikut. Bisa diubah kapan saja.

- **Tema:** showcase studio kreatif orisinal bernama "Portal Journey". Teks bisa diganti ke brand nyata nanti.
- **Dunia MVP: 4.** Void Hub (0), Neon District (1), Crystal Cavern (3), Final Gate (5). Sky Ruins dan Ember Wastes jadi opsional pasca-MVP.
- **Maskot:** tidak ada pada MVP. Cukup lingkungan.
- **Hosting:** GitHub Pages lewat GitHub Actions (`base` Vite = `/portal-journey/`).
- **Audio:** track bebas lisensi atau buatan sendiri, dicatat di `docs/credits.md`.
