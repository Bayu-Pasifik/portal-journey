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
