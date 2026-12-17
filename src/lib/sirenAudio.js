// Synthesizes crisp offline WAV data URIs for emergency sirens and ringtones
// so alerts work 100% reliably offline without external CDN audio dependencies.

const SAMPLE_RATE = 22050

function encodeWavDataUri(samples) {
  const numSamples = samples.length
  const buffer = new ArrayBuffer(44 + numSamples * 2)
  const view = new DataView(buffer)

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + numSamples * 2, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true) // PCM chunk size
  view.setUint16(20, 1, true)  // PCM format
  view.setUint16(22, 1, true)  // mono
  view.setUint32(24, SAMPLE_RATE, true)
  view.setUint32(28, SAMPLE_RATE * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  writeStr(36, 'data')
  view.setUint32(40, numSamples * 2, true)

  for (let i = 0; i < numSamples; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }

  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunk = 8192
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk))
  }
  return `data:audio/wav;base64,${btoa(binary)}`
}

function synth(seconds, fn) {
  const len = Math.floor(SAMPLE_RATE * seconds)
  const out = new Float32Array(len)
  let phase = 0
  for (let i = 0; i < len; i += 1) {
    const t = i / SAMPLE_RATE
    const env = Math.min(1, t / 0.015) * Math.min(1, (seconds - t) / 0.025)
    const { freq, gain = 0.72, harmonic = 0.25 } = fn(t, seconds)
    phase += (2 * Math.PI * freq) / SAMPLE_RATE
    const wave = Math.sin(phase) + harmonic * Math.sin(phase * 2) + 0.1 * Math.sin(phase * 3)
    out[i] = Math.max(-0.92, Math.min(0.92, wave * 0.65 * gain * env))
  }
  return encodeWavDataUri(out)
}

// 1) Classic alternating high-low emergency siren
export const CLASSIC_SIREN_URI = synth(1.6, (t) => {
  const hi = (t % 0.8) < 0.4
  return { freq: hi ? 920 : 660, gain: 0.78, harmonic: 0.35 }
})

// 2) Air-raid continuous sweep wail
export const WAIL_SIREN_URI = synth(2.2, (t, dur) => {
  const half = dur / 2
  const tri = t < half ? t / half : (dur - t) / half
  return { freq: 440 + tri * 760, gain: 0.76, harmonic: 0.3 }
})

// 3) Rapid electronic pulse beep
export const BEEP_SIREN_URI = synth(1.2, (t) => {
  const step = Math.floor(t / 0.2)
  const inStep = (t % 0.2) < 0.12
  return { freq: step % 2 === 0 ? 1320 : 980, gain: inStep ? 0.78 : 0.02, harmonic: 0.2 }
})

// 4) Heavy dual-tone klaxon horn
export const KLAXON_SIREN_URI = synth(1.5, (t) => {
  const on = (t % 0.5) < 0.36
  return { freq: 410 + 18 * Math.sin(2 * Math.PI * 16 * t), gain: on ? 0.82 : 0.02, harmonic: 0.55 }
})

// 5) High-pitched rescue whistle
export const WHISTLE_SIREN_URI = synth(1.4, (t) => {
  const on = (t % 0.7) < 0.52
  const trill = 2450 + 180 * Math.sin(2 * Math.PI * 22 * t)
  return { freq: trill, gain: on ? 0.72 : 0.02, harmonic: 0.12 }
})

// Incoming direct call ringtone (gentle warm double ring)
export const RING_TONE_URI = synth(2.0, (t) => {
  const pulse = (t >= 0.05 && t <= 0.42) || (t >= 0.54 && t <= 0.91)
  const freq = (Math.floor(t * 16) % 2 === 0) ? 740 : 880
  return { freq, gain: pulse ? 0.6 : 0.0, harmonic: 0.18 }
})

const SILENT_WAV_URI = encodeWavDataUri(new Float32Array(256))

let audioCtx = null
let ctxUnlocked = false
let sharedEl = null
let sharedElBusy = false
let elUnlocked = false
let unlockHooksBound = false
let activeLoopCount = 0

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    try {
      audioCtx = new Ctx()
    } catch {
      return null
    }
  }
  return audioCtx
}

function getSharedAudioEl() {
  if (typeof Audio === 'undefined') return null
  if (!sharedEl) {
    sharedEl = new Audio()
    sharedEl.preload = 'auto'
    sharedEl.setAttribute('playsinline', '')
  }
  return sharedEl
}

function unlockFromGesture() {
  const ctx = getAudioContext()
  if (ctx) {
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          if (ctx.state === 'running') ctxUnlocked = true
        }).catch(() => {})
      } else if (ctx.state === 'running') {
        ctxUnlocked = true
      }
      const buf = ctx.createBuffer(1, 1, 22050)
      const src = ctx.createBufferSource()
      src.buffer = buf
      src.connect(ctx.destination)
      src.start(0)
      if (ctx.state === 'running') ctxUnlocked = true
    } catch {
      /* ignore */
    }
  } else {
    ctxUnlocked = true
  }

  const el = getSharedAudioEl()
  if (el && !elUnlocked && !sharedElBusy) {
    try {
      el.loop = false
      el.muted = false
      el.volume = 0.01
      el.src = SILENT_WAV_URI
      const p = el.play()
      if (p && typeof p.then === 'function') {
        p.then(() => {
          elUnlocked = true
          if (!sharedElBusy) {
            try {
              el.pause()
              el.currentTime = 0
            } catch {
              /* ignore */
            }
          }
          maybeDetachUnlock()
        }).catch(() => {})
      } else {
        elUnlocked = true
      }
    } catch {
      /* ignore */
    }
  } else if (!el) {
    elUnlocked = true
  }

  maybeDetachUnlock()
}

function maybeDetachUnlock() {
  if (ctxUnlocked && elUnlocked && unlockHooksBound && typeof document !== 'undefined') {
    document.removeEventListener('pointerdown', unlockFromGesture, true)
    document.removeEventListener('touchstart', unlockFromGesture, true)
    document.removeEventListener('click', unlockFromGesture, true)
    document.removeEventListener('keydown', unlockFromGesture, true)
    unlockHooksBound = false
  }
}

export function initAudioUnlock() {
  if (typeof document === 'undefined' || unlockHooksBound) return
  if (ctxUnlocked && elUnlocked) return
  unlockHooksBound = true
  document.addEventListener('pointerdown', unlockFromGesture, { capture: true, passive: true })
  document.addEventListener('touchstart', unlockFromGesture, { capture: true, passive: true })
  document.addEventListener('click', unlockFromGesture, { capture: true, passive: true })
  document.addEventListener('keydown', unlockFromGesture, { capture: true, passive: true })
}

if (typeof document !== 'undefined') {
  initAudioUnlock()
}

function startWebAudioLoop(ctx, kind, volume) {
  let active = true
  let timer = null
  const gainNode = ctx.createGain()
  gainNode.gain.value = 0
  gainNode.connect(ctx.destination)

  const osc = ctx.createOscillator()
  osc.type = kind === 'ring' ? 'sine' : 'sawtooth'
  osc.frequency.value = kind === 'ring' ? 740 : 920
  osc.connect(gainNode)
  osc.start()

  let step = 0
  const tick = () => {
    if (!active) return
    const now = ctx.currentTime
    if (kind === 'ring') {
      const phase = step % 4
      if (phase === 0 || phase === 1) {
        osc.frequency.setValueAtTime(phase === 0 ? 740 : 880, now)
        gainNode.gain.setTargetAtTime(Math.min(0.35, volume * 0.4), now, 0.015)
      } else {
        gainNode.gain.setTargetAtTime(0.0001, now, 0.02)
      }
      step += 1
    } else {
      osc.frequency.setValueAtTime(step % 2 === 0 ? 920 : 660, now)
      gainNode.gain.setTargetAtTime(Math.min(0.42, volume * 0.48), now, 0.015)
      step += 1
    }
  }

  tick()
  timer = setInterval(tick, kind === 'ring' ? 420 : 400)

  return () => {
    active = false
    if (timer) clearInterval(timer)
    try {
      gainNode.gain.setValueAtTime(0, ctx.currentTime)
      osc.stop()
      osc.disconnect()
      gainNode.disconnect()
    } catch {
      /* ignore */
    }
  }
}

export function startLoopingSound(url, { volume = 0.85, kind = 'siren', onBlocked, onPlaying } = {}) {
  initAudioUnlock()
  activeLoopCount += 1

  let disposed = false
  let usingShared = false
  let el = null
  let stopSynth = null
  let retryBound = false

  const clearPlayback = () => {
    if (stopSynth) {
      stopSynth()
      stopSynth = null
    }
    if (el) {
      try {
        el.pause()
        el.currentTime = 0
      } catch {
        /* ignore */
      }
      if (usingShared) {
        sharedElBusy = false
      }
      el = null
      usingShared = false
    }
  }

  const detachRetry = () => {
    if (!retryBound || typeof document === 'undefined') return
    document.removeEventListener('pointerdown', handleTapRetry, true)
    document.removeEventListener('touchstart', handleTapRetry, true)
    document.removeEventListener('keydown', handleTapRetry, true)
    retryBound = false
  }

  const handleTapRetry = () => {
    unlockFromGesture()
    if (!disposed) {
      attemptPlay()
    }
  }

  const bindRetry = () => {
    if (retryBound || disposed || typeof document === 'undefined') return
    retryBound = true
    document.addEventListener('pointerdown', handleTapRetry, { capture: true, passive: true })
    document.addEventListener('touchstart', handleTapRetry, { capture: true, passive: true })
    document.addEventListener('keydown', handleTapRetry, { capture: true, passive: true })
  }

  const trySynthFallback = async () => {
    if (disposed) return false
    const ctx = getAudioContext()
    if (!ctx) return false
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }
      if (disposed || ctx.state !== 'running') return false
      stopSynth = startWebAudioLoop(ctx, kind, volume)
      detachRetry()
      onPlaying?.()
      return true
    } catch {
      return false
    }
  }

  const attemptPlay = async () => {
    if (disposed) return
    clearPlayback()

    const shared = getSharedAudioEl()
    if (shared && !sharedElBusy) {
      sharedElBusy = true
      usingShared = true
      el = shared
    } else if (typeof Audio !== 'undefined') {
      el = new Audio()
    }

    if (el) {
      try {
        el.src = url
        el.loop = true
        el.muted = false
        el.volume = volume
        await el.play()
        if (disposed) {
          clearPlayback()
          return
        }
        elUnlocked = true
        detachRetry()
        onPlaying?.()
        return
      } catch {
        clearPlayback()
      }
    }

    const synthOk = await trySynthFallback()
    if (!synthOk && !disposed) {
      onBlocked?.(true)
      bindRetry()
    }
  }

  attemptPlay()

  return {
    retry: () => attemptPlay(),
    stop: () => {
      if (!disposed) {
        activeLoopCount = Math.max(0, activeLoopCount - 1)
      }
      disposed = true
      detachRetry()
      clearPlayback()
    },
  }
}

export function playOneShotSound(url, volume = 0.6, kind = 'siren') {
  initAudioUnlock()
  if (activeLoopCount > 0) return
  if (typeof Audio !== 'undefined') {
    try {
      const a = new Audio(url)
      a.volume = volume
      const p = a.play()
      if (p && typeof p.catch === 'function') {
        p.catch(async () => {
          const ctx = getAudioContext()
          if (!ctx) return
          try {
            if (ctx.state === 'suspended') await ctx.resume()
            if (ctx.state !== 'running') return
            const stop = startWebAudioLoop(ctx, kind, volume)
            setTimeout(stop, 1200)
          } catch {
            /* ignore */
          }
        })
      }
      return
    } catch {
      /* ignore */
    }
  }
}

