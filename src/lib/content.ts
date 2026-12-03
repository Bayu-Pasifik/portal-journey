export interface WorldContent {
  kicker: string
  title: string
  body: string
  /** posisi jangkar panel di ruang lokal dunia (x, y, z three). `side` = arah kartu dari jangkar. */
  anchor: [number, number, number]
  side: 'left' | 'right'
}

// Teks contoh untuk studio kreatif fiktif "Portal Journey". Ganti sesuai brand nyata.
export const CONTENT: Record<string, WorldContent> = {
  'void-hub': {
    kicker: '01 / Awal',
    title: 'Mulai dari ruang kosong',
    body: 'Setiap proyek dimulai dari satu pertanyaan. Kami merancang pengalaman web 3D yang membuat pengunjung ingin terus menggulir.',
    anchor: [-3.4, 0.6, -2],
    side: 'right',
  },
  'neon-district': {
    kicker: '02 / Kota',
    title: 'Desain yang hidup',
    body: 'Dunia 3D interaktif yang dibangun di Blender dan berjalan mulus di peramban, tanpa unduhan dan tanpa plugin.',
    anchor: [3.4, 0.6, -4],
    side: 'left',
  },
  'crystal-cavern': {
    kicker: '03 / Gua',
    title: 'Aset yang dibuat dengan AI',
    body: 'Tekstur, langit, dan konsep visual dihasilkan lewat ComfyUI, lalu dirapikan tangan agar gaya tetap konsisten.',
    anchor: [-3.4, 0.6, -2],
    side: 'right',
  },
  'final-gate': {
    kicker: '04 / Gerbang',
    title: 'Pintu terakhir terbuka',
    body: 'Proyek ini bersifat sumber terbuka. Lihat cara dunia-dunia ini dibangun, atau ambil dan ubah sesukamu.',
    anchor: [2.4, 1.4, -12],
    side: 'left',
  },
}
