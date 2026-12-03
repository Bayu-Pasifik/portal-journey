import { create } from 'zustand'

interface JourneyState {
  progress: number // 0..1
  active: number // jumlah portal yang sudah ditembus = indeks dunia aktif
  audio: boolean
  setProgress: (p: number) => void
  setActive: (a: number) => void
  toggleAudio: () => void
}

export const useJourney = create<JourneyState>((set) => ({
  progress: 0,
  active: 0,
  audio: false,
  setProgress: (progress) => set({ progress }),
  setActive: (active) => set({ active }),
  toggleAudio: () => set((s) => ({ audio: !s.audio })),
}))
