# Portal Journey

Landing page 3D interaktif. Gulir untuk menembus portal dan menjelajahi empat dunia bergaya anime: **Void Hub**, **Neon District**, **Crystal Cavern**, dan **Final Gate**.

Dibangun dengan React Three Fiber, aset 3D dari Blender, dan tekstur/langit dari ComfyUI. Semua dunia, karakter, dan teks adalah karya orisinal; gayanya hanya terinspirasi estetika gacha anime.

Demo: https://bayu-pasifik.github.io/portal-journey/

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # hasil di dist/
```

Butuh Node 22+.

## Struktur

```
src/
  lib/            konfigurasi dunia, rail kamera, audio sintetis, input, konten
  scenes/         kamera, portal, tema, partikel, postprocessing, dunia (worlds/)
  ui/             loader, HUD, rail progres, kartu judul, kontrol, fallback
  store/          zustand (progres, dunia aktif, audio, kualitas)
public/
  models/         GLB hasil optimasi (meshopt + webp)
  textures/       langit tiap dunia
  fallback/       gambar versi statis tanpa WebGL
blender/          skrip sumber (.blend) dan tekstur sumber
tools/            skrip Blender (tools/blender), optimasi GLB, pembuat normal map
comfy/            workflow ComfyUI dan runner
docs/             PLAN, DESIGN, TASKS, prompts, credits
```

## Pipeline aset

1. **ComfyUI** (`comfy/run.mjs`, workflow Z-Image Turbo): konsep, langit, tekstur. Prompt dan seed ada di `docs/prompts.md`.
2. `tools/maps.mjs` membuat normal dan roughness map dari albedo.
3. **Blender** (`tools/blender/*.py`, dijalankan lewat Blender MCP): membangun dunia, bake AO ke vertex color, export GLB.
4. `tools/optimize-glb.mjs`: menyisakan satu scene, mengompres tekstur (webp) dan mesh (meshopt).

Contoh membangun ulang satu dunia: jalankan `tools/blender/neon_district.py` lalu `bake_ao.py` di Blender, export, lalu
`node tools/optimize-glb.mjs blender/export/neon-district.raw.glb public/models/neon-district.glb NeonDistrict`.

## Performa dan aksesibilitas

- Hanya dunia aktif dan berikutnya yang dipasang; dunia setelahnya dimuat di latar.
- Tiga tingkat kualitas (`high`/`medium`/`low`) dengan penurunan otomatis lewat `PerformanceMonitor`.
- `prefers-reduced-motion`: tanpa parallax, lonjakan FOV, aberasi, dan partikel bergerak.
- Tanpa WebGL atau saat scene gagal: halaman statis berisi ringkasan.
- Seluruh teks tetap ada di DOM; perubahan dunia diumumkan ke pembaca layar.

## Deploy

GitHub Actions (`.github/workflows/deploy.yml`) membangun dengan `VITE_BASE=/portal-journey/` dan menerbitkan ke GitHub Pages pada setiap push ke `main`.
