// Audio sintetis (WebAudio): tanpa berkas audio, jadi tidak ada urusan lisensi dan tidak menambah ukuran unduhan.
let ctx: AudioContext | null = null
let master: GainNode
let noise: AudioBuffer
const beds: GainNode[] = []
let pingTimer: number | undefined
let currentWorld = 0
let enabled = false

const osc = (type: OscillatorType, freq: number, gain: number, dest: AudioNode, detune = 0) => {
  const o = ctx!.createOscillator()
  o.type = type
  o.frequency.value = freq
  o.detune.value = detune
  const g = ctx!.createGain()
  g.gain.value = gain
  o.connect(g).connect(dest)
  o.start()
  return { o, g }
}

const noiseSrc = (dest: AudioNode, type: BiquadFilterType, freq: number, gain: number) => {
  const s = ctx!.createBufferSource()
  s.buffer = noise
  s.loop = true
  const f = ctx!.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  const g = ctx!.createGain()
  g.gain.value = gain
  s.connect(f).connect(g).connect(dest)
  s.start()
}

const lfo = (target: AudioParam, rate: number, depth: number) => {
  const o = ctx!.createOscillator()
  o.frequency.value = rate
  const g = ctx!.createGain()
  g.gain.value = depth
  o.connect(g).connect(target)
  o.start()
}

function build() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1

  const bed = () => {
    const g = ctx!.createGain()
    g.gain.value = 0
    g.connect(master)
    beds.push(g)
    return g
  }
  const lp = (dest: AudioNode, f: number) => {
    const b = ctx!.createBiquadFilter()
    b.type = 'lowpass'
    b.frequency.value = f
    b.connect(dest)
    return b
  }

  // 0 Void Hub: drone rendah + desis tipis
  {
    const g = bed(), f = lp(g, 420)
    osc('sine', 55, 0.5, f); osc('sine', 82.4, 0.3, f, 6); osc('triangle', 110, 0.12, f, -8)
    noiseSrc(g, 'highpass', 6000, 0.012)
    lfo(g.gain, 0.08, 0.0)
  }
  // 1 Neon District: hujan + dengung listrik
  {
    const g = bed()
    noiseSrc(g, 'bandpass', 3200, 0.2)
    noiseSrc(g, 'highpass', 5000, 0.05)
    const f = lp(g, 320)
    osc('sawtooth', 55, 0.1, f); osc('sawtooth', 110.5, 0.06, f)
  }
  // 2 Crystal Cavern: drone dingin + gema dentingan
  {
    const g = bed(), f = lp(g, 600)
    osc('sine', 73.4, 0.4, f); osc('sine', 110, 0.22, f, 5)
    const delay = ctx!.createDelay(1.5)
    delay.delayTime.value = 0.46
    const fb = ctx!.createGain()
    fb.gain.value = 0.5
    delay.connect(fb).connect(delay)
    delay.connect(g)
    ;(g as GainNode & { _ping?: AudioNode })._ping = delay
  }
  // 3 Final Gate: pad hangat A mayor
  {
    const g = bed(), f = lp(g, 1400)
    for (const [hz, v] of [[110, 0.3], [164.8, 0.22], [220, 0.2], [277.2, 0.12], [329.6, 0.08]] as const) {
      const { o } = osc('triangle', hz, v, f, (Math.random() - 0.5) * 10)
      lfo(o.detune, 0.15 + Math.random() * 0.2, 6)
    }
  }
}

function ping() {
  if (!ctx || !enabled || currentWorld !== 2) return
  const delay = (beds[2] as GainNode & { _ping?: AudioNode })._ping!
  const o = ctx.createOscillator()
  o.type = 'sine'
  o.frequency.value = [1174.7, 1568, 1760, 2093][Math.floor(Math.random() * 4)]
  const g = ctx.createGain()
  const t = ctx.currentTime
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.09, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2)
  o.connect(g).connect(delay)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 1.3)
}

export function setEnabled(on: boolean) {
  enabled = on
  if (on && !ctx) build()
  if (!ctx) return
  if (on) void ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.linearRampToValueAtTime(on ? 0.55 : 0, ctx.currentTime + 0.6)
  window.clearInterval(pingTimer)
  if (on) pingTimer = window.setInterval(ping, 3200)
  if (on) setWorld(currentWorld)
}

export function setWorld(i: number) {
  currentWorld = i
  if (!ctx) return
  beds.forEach((g, k) => {
    g.gain.cancelScheduledValues(ctx!.currentTime)
    g.gain.linearRampToValueAtTime(k === i ? 1 : 0, ctx!.currentTime + 1.5)
  })
}

export function whoosh() {
  if (!ctx || !enabled) return
  const s = ctx.createBufferSource()
  s.buffer = noise
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.Q.value = 1.2
  const g = ctx.createGain()
  const t = ctx.currentTime
  f.frequency.setValueAtTime(250, t)
  f.frequency.exponentialRampToValueAtTime(3400, t + 0.55)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(0.7, t + 0.12)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8)
  s.connect(f).connect(g).connect(master)
  s.start(t)
  s.stop(t + 0.9)
}

export function tick() {
  if (!ctx || !enabled) return
  const o = ctx.createOscillator()
  o.type = 'square'
  o.frequency.value = 1400
  const g = ctx.createGain()
  const t = ctx.currentTime
  g.gain.setValueAtTime(0.08, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + 0.06)
}
