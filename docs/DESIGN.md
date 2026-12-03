# Portal Journey — Design

Dokumen desain visual, gerak, suara, dan UI. Rencana umum ada di `PLAN.md`; daftar kerja ada di `TASKS.md`.

## 1. Arah Visual

**Kata kunci:** anime gacha, cel-shaded, kontras tinggi, neon di atas gelap, UI tajam dan teknis.

**Referensi gaya (hanya estetika, bukan aset):** UI gacha modern, game aksi bergaya anime, poster sinematik dengan tipografi besar.

**Yang dihindari:** gradien ungu-biru generik, kartu bersudut bulat dengan bayangan lembut, ikon emoji, teks rata tengah semua, font default sistem.

### Prinsip
1. Gelap sebagai kanvas, warna hanya sebagai aksen yang menyala.
2. Satu dunia = satu warna dominan + satu warna aksen. Tidak lebih.
3. Bentuk tegas: sudut tajam, garis tipis, potongan diagonal.
4. Gerak punya bobot: akselerasi cepat, perlambatan panjang.
5. Detail kecil di pinggir (kode, koordinat, label mono) memberi kesan "sistem".

## 2. Palet Warna

### Global (UI)
| Token | Hex | Pakai untuk |
|-------|-----|-------------|
| `--bg` | `#07070C` | latar utama |
| `--surface` | `#10111A` | panel |
| `--line` | `#2A2D3E` | garis tipis |
| `--text` | `#ECEEF6` | teks utama |
| `--muted` | `#8A8FA8` | teks sekunder |

### Per Dunia
| Dunia | Dominan | Aksen | Fog | Bloom |
|-------|---------|-------|-----|-------|
| 0 Void Hub | `#120B26` | `#38E8FF` | `#0A0615` | 0.6 |
| 1 Neon District | `#1A0A24` | `#FF2E93` | `#14061C` | 1.1 |
| 2 Sky Ruins | `#BFD8F2` | `#F2C14E` | `#DCEBFA` | 0.3 |
| 3 Crystal Cavern | `#07242B` | `#5CF2D6` | `#041A20` | 0.9 |
| 4 Ember Wastes | `#1C0905` | `#FF6A1F` | `#150704` | 0.8 |
| 5 Final Gate | `#17120A` | `#FFD56B` | `#100C06` | 1.0 |

Kontras teks dicek per dunia: teks `--text` di atas panel `--surface` dengan opasitas 85% minimal rasio 4.5:1. Dunia terang (Sky Ruins) memakai panel gelap, bukan teks gelap di atas langit.

## 3. Tipografi

| Peran | Font (usulan) | Gaya |
|-------|---------------|------|
| Display | Unbounded atau Syne (ExtraBold) | huruf besar, tracking sempit |
| Body | Inter Tight atau DM Sans | 16–18 px, line-height 1.5 |
| Mono / label | JetBrains Mono atau Space Mono | 11–12 px, huruf kapital, tracking lebar |

Skala: 12 / 14 / 18 / 28 / 56 / 120 px (hero). Judul dunia memakai ukuran 120 px dengan `clamp()` agar responsif.

Muat font lewat self-host (woff2, subset latin) untuk menghindari FOUT dan permintaan pihak ketiga.

## 4. Layout dan Komposisi

- **Grid UI:** 12 kolom, margin 24 px mobile, 64 px desktop.
- **Panel teks di dalam dunia:** posisi asimetris (kiri atau kanan, bergantian per dunia), lebar maks 420 px, dihubungkan ke objek 3D dengan garis tipis (leader line).
- **Hero:** judul besar di kiri bawah, portal di tengah-kanan, indikator scroll di kanan bawah. Tidak ada navbar tebal; hanya logo kecil dan tombol mute.
- **Title card dunia:** nomor besar (`01`), nama dunia, satu kalimat tagline, muncul 1,2 detik lalu menyusut ke pojok kiri atas.
- **CTA akhir:** satu tombol besar berbentuk potongan diagonal, dengan portal sebagai latar.

## 5. Desain Portal

- **Bentuk:** cincin elips vertikal (rasio 3:4), ketebalan 0.25 unit, emisif warna aksen dunia berikutnya.
- **Isi:** bidang mask yang menampilkan dunia berikutnya (stencil), dengan distorsi tepi (shader riak halus).
- **Aksesori:** 3–5 pecahan melayang mengitari cincin, rotasi lambat berbeda arah.
- **Idle:** cincin berdenyut (emission ±15%), partikel kecil ditarik ke tengah.
- **Saat didekati:** denyut mempercepat, kamera FOV melebar 50° → 70°.
- **Saat ditembus:** flash putih 120 ms, chromatic aberration naik lalu turun, suara "whoosh" dengan low-pass sweep.

## 6. Desain Dunia

### 0 — Void Hub
- Ruang kosong dengan debu bintang dan satu portal besar.
- Lantai tipis berbentuk lingkaran dengan grid garis cyan yang memudar.
- Teks: judul proyek, satu kalimat pembuka, ajakan "Scroll".

### 1 — Neon District
- Jalan sempit dengan gedung low-poly di kedua sisi, papan neon, kabel menggantung.
- Hujan garis vertikal (instanced lines), genangan memantulkan neon (fake reflection lewat plane transparan).
- Kamera sedikit goyang seperti handheld.

### 2 — Sky Ruins
- Pulau melayang dan reruntuhan lengkungan, awan volumetrik palsu (billboard).
- Cahaya hangat dari satu arah, bayangan toon tegas.
- Ritme paling lambat; kamera naik perlahan.

### 3 — Crystal Cavern
- Kristal emisif besar dengan refleksi palsu, kabut rendah.
- Partikel mengambang pelan, suara gema.
- Aksen teal berdenyut mengikuti musik.

### 4 — Ember Wastes
- Batu vulkanik, retakan berpendar oranye, bara beterbangan ke atas.
- Efek panas (distorsi udara) di dekat retakan.
- Ritme paling agresif; kamera bergetar halus.

### 5 — Final Gate
- Portal terbesar, emas dan putih, partikel dari semua dunia sebelumnya konvergen.
- Panel CTA di sisi kanan; latar tenang agar fokus pada tombol.

## 7. Gerak

| Elemen | Durasi | Easing |
|--------|--------|--------|
| Title card masuk | 600 ms | `power4.out` |
| Title card menyusut | 800 ms | `power3.inOut` |
| Panel teks muncul | 500 ms + stagger 60 ms | `power2.out` |
| Fog/warna antar dunia | mengikuti scroll (lerp 0.08) | linear terhadap jarak |
| Flash portal | 120 ms naik, 400 ms turun | `expo.out` |
| Hover tombol | 180 ms | `power2.out` |

Kamera mengikuti nilai scroll yang di-damp (`damping: 0.25`) agar terasa berat, bukan kaku. Dengan `prefers-reduced-motion`: tanpa fly-through, transisi berupa fade 300 ms antar dunia.

## 8. Suara

- Satu loop ambient per dunia, crossfade 1,5 detik saat berpindah.
- SFX: portal hum (loop, volume naik saat dekat), whoosh tembus, klik UI.
- Default mati; tombol mute/unmute jelas di pojok. Simpan pilihan di `localStorage`.
- Semua audio berlisensi bebas atau dibuat sendiri; catat sumber di `docs/credits.md`.

## 9. Komponen UI

| Komponen | Keterangan |
|----------|------------|
| `Loader` | persentase besar + garis progres tipis, hilang dengan wipe diagonal |
| `ProgressRail` | garis vertikal kanan, titik per dunia, titik aktif menyala warna aksen |
| `TitleCard` | nomor, nama, tagline |
| `WorldPanel` | panel teks 3D-anchored, leader line, label mono di atasnya |
| `AudioToggle` | ikon bar equalizer, animasi saat aktif |
| `SkipButton` | "Lompat ke akhir", muncul setelah 3 detik |
| `CTAButton` | potongan diagonal, hover menggeser fill |
| `Fallback` | halaman statis bila WebGL gagal |

Fokus keyboard terlihat jelas (outline aksen 2 px). Semua tombol punya label aksesibel.

## 10. Responsif

| Breakpoint | Perubahan |
|-----------|-----------|
| ≥ 1024 px | pengalaman penuh |
| 640–1023 px | panel teks di bawah layar, ukuran judul 80 px, outline dimatikan |
| < 640 px | satu kolom, partikel dikurangi 50%, postprocessing minimal, panel jadi bottom sheet |

Orientasi lanskap di ponsel disarankan lewat petunjuk kecil, tidak dipaksa.

## 11. Aset yang Dibutuhkan

| Aset | Sumber | Format akhir |
|------|--------|--------------|
| Panorama langit × 6 | ComfyUI | KTX2 / webp 2048×1024 |
| Model dunia × 6 | Blender | GLB meshopt |
| Tekstur tileable × ~12 | ComfyUI | KTX2 512–1024 |
| Gradient map toon | buat sendiri | PNG 256×1 |
| Font | self-host | woff2 |
| Audio ambient × 6 + SFX × 4 | bebas lisensi / buat sendiri | ogg + mp3 |
| Gambar fallback × 3 | render Blender | webp |

## 12. Kriteria Visual "Selesai"

- [ ] Setiap dunia dapat dikenali dari satu screenshot tanpa teks.
- [ ] Transisi antar dunia terasa seperti satu perjalanan, bukan potongan.
- [ ] Teks terbaca di semua dunia (kontras terverifikasi).
- [ ] 60 fps di laptop menengah, minimal 30 fps di ponsel menengah.
- [ ] Tidak ada elemen yang terlihat seperti template generik.
