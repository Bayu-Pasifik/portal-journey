# Prompt ComfyUI

Model: Z-Image Turbo (`z_image_turbo_bf16.safetensors`) + `qwen_3_4b_fp8_mixed` (CLIP, type `lumina2`) + `ae.safetensors`.
Workflow: `comfy/workflows/zimage-txt2img.json`. Jalankan: `node comfy/run.mjs <prefix> <seed> <lebar> <tinggi> "<prompt>"`.
Setelan: 8 langkah, cfg 1, `res_multistep` / `simple`, shift 3. Tidak ada LoRA gaya, jadi konsistensi dijaga dengan awalan gaya yang sama.

## Awalan gaya (dipakai di semua prompt)

`wide anime-style concept art, cel shaded, high contrast, cinematic, clean lines,`

## Log

| Tanggal | Prefix | Seed | Ukuran | Prompt (setelah awalan) |
|---------|--------|------|--------|-------------------------|
| 2026-12-03 | void-test | 7 | 1344×768 | a vast dark void with a giant glowing cyan ring portal floating in the center, drifting star dust, thin cyan grid lines fading on a circular floor, deep purple and black palette |
| 2026-12-03 | neon-c (8 varian) | 11–18 | 896×512 | a narrow cyberpunk night street seen from the middle of the road, low-poly stylized buildings on both sides, glowing magenta and cyan neon signs, hanging cables, wet asphalt reflecting neon, vertical rain streaks, deep purple dark sky, an elliptical glowing portal at the far end of the street. **Dipilih seed 12** (`docs/concepts/neon-district.webp`) |
| 2026-12-03 | neon-sky | 21 | 2048×1024 | equirectangular 360 degree panorama, night sky above a distant cyberpunk city skyline, magenta and cyan neon glow on low purple rain clouds, dark deep purple sky, stars, no ground details, seamless horizontal wrap. Hasilnya bukan equirectangular sejati; di three dipakai `MirroredRepeatWrapping` |
| 2026-12-03 | neon-asphalt | 31 | 1024×1024 | seamless tileable texture, top-down flat view, wet dark asphalt road with faint magenta and cyan neon reflections, small puddles, stylized cel shaded, no perspective |
| 2026-12-03 | neon-wall | 32 | 1024×1024 | seamless tileable texture, flat front view, dark concrete building facade with rows of small windows, a few lit magenta windows, stylized cel shaded, no perspective, no sky |
| 2026-12-03 | neon-metal | 33 | 1024×1024 | seamless tileable texture, flat front view, dark corrugated metal shutter with thin glowing magenta stripe lines, stylized cel shaded, no perspective |

Normal dan roughness map dibuat dari albedo oleh `tools/maps.mjs` (Sobel pada luminansi); file normal tidak di-commit karena bisa dibuat ulang.
| 2026-12-03 | void-sky | 41 | 2048×1024 | empty deep space nebula sky, dark violet and black, soft cyan glow clouds, many tiny stars and drifting star dust, a faint distant galaxy band, no ground, no objects |
| 2026-12-03 | crystal-sky | 42 | 2048×1024 | dark underground cavern far wall panorama, deep teal darkness, distant glowing aqua crystal clusters, faint mist, rocky cave ceiling silhouettes, no ground details |
| 2026-12-03 | crystal-rock | 43 | 1024×1024 | seamless tileable texture, flat view, dark blue-teal cave rock wall, faceted stylized cel shaded stone, subtle cyan mineral veins, no perspective |
| 2026-12-03 | final-sky | 44 | 2048×1024 | golden hour heavenly sky panorama, warm gold and cream clouds, soft god rays, radiant light on the horizon, dark amber upper sky, no ground, no objects |
| 2026-12-03 | final-marble | 45 | 1024×1024 | seamless tileable texture, top-down flat view, dark warm marble floor tiles with thin gold inlay lines, stylized cel shaded, no perspective |
