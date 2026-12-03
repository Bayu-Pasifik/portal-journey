import { create } from 'zustand'

interface JourneyState {
  progress: number // 0..1
  active: number // jumlah portal yang sudah ditembus = indeks dunia aktif
  audio: boolean
  ready: boolean // aset awal selesai dimuat
  setProgress: (p: number) => void
  setActive: (a: number) => void
  setReady: () => void
  toggleAudio: () => void
}

export const useJourney = create<JourneyState>((set) => ({
  progress: 0,
  active: 0,
  audio: false,
  ready: false,
  setProgress: (progress) => set({ progress }),
  setActive: (active) => set({ active }),
  setReady: () => set({ ready: true }),
  toggleAudio: () => set((s) => ({ audio: !s.audio })),
}))
