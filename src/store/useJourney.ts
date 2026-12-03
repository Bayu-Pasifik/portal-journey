import { create } from 'zustand'
import { QUALITY_ORDER, initialQuality, type Quality } from '../lib/motion'

interface JourneyState {
  progress: number // 0..1
  active: number // jumlah portal yang sudah ditembus = indeks dunia aktif
  audio: boolean
  ready: boolean // aset awal selesai dimuat
  quality: Quality
  setProgress: (p: number) => void
  setActive: (a: number) => void
  setReady: () => void
  lowerQuality: () => void
  toggleAudio: () => void
}

export const useJourney = create<JourneyState>((set) => ({
  progress: 0,
  active: 0,
  audio: false,
  ready: false,
  quality: initialQuality(),
  setProgress: (progress) => set({ progress }),
  setActive: (active) => set({ active }),
  setReady: () => set({ ready: true }),
  lowerQuality: () => set((s) => ({ quality: QUALITY_ORDER[Math.min(QUALITY_ORDER.length - 1, QUALITY_ORDER.indexOf(s.quality) + 1)] })),
  toggleAudio: () => set((s) => ({ audio: !s.audio })),
}))
