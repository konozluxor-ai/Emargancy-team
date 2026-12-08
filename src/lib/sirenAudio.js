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
