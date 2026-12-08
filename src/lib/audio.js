const MAX_AUDIO_CHARS = 395_000

const isSupported =
  typeof navigator !== 'undefined' &&
  !!navigator.mediaDevices &&
  typeof navigator.mediaDevices.getUserMedia === 'function' &&
  typeof MediaRecorder !== 'undefined'

function pickMimeType() {
  if (typeof MediaRecorder === 'undefined') return undefined
  if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) return 'audio/webm;codecs=opus'
  if (MediaRecorder.isTypeSupported('audio/webm')) return 'audio/webm'
  if (MediaRecorder.isTypeSupported('audio/mp4')) return 'audio/mp4'
  return undefined
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to encode audio'))
    reader.readAsDataURL(blob)
  })
}

function applyMediaSession(el, meta) {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return () => {}
  const ms = navigator.mediaSession
  try {
    ms.metadata = new window.MediaMetadata({
      title: meta.title || '',
      artist: meta.artist || '',
      album: meta.album || '',
      artwork: meta.artwork
        ? Array.isArray(meta.artwork)
          ? meta.artwork
          : [{ src: meta.artwork, sizes: '512x512', type: 'image/png' }]
        : [],
    })
  } catch {
    /* ignore */
  }

  const setHandler = (action, handler) => {
    try {
      ms.setActionHandler(action, handler)
    } catch {
      /* ignore */
    }
  }

  setHandler('play', () => {
    el.play().catch(() => {})
  })
  setHandler('pause', () => {
    el.pause()
  })
  setHandler('stop', () => {
    el.pause()
    el.currentTime = 0
  })

  return () => {
    for (const action of ['play', 'pause', 'stop']) {
      try {
        ms.setActionHandler(action, null)
      } catch {
        /* ignore */
      }
    }
    ms.metadata = null
  }
}

export const audio = {
  isSupported,

  async upload(blob) {
    if (!blob || blob.size === 0) throw new Error('No audio recorded')
    const url = await blobToDataUrl(blob)
    if (url.length > MAX_AUDIO_CHARS) {
      throw new Error('Recording is too long for Firestore storage')
    }
    return { url }
  },

  play(url, options = {}) {
    const { title, artist, album, artwork, volume = 1, loop = false, onEnd, onError } = options
    const el = new Audio(url)
    el.preload = 'auto'
    el.volume = Math.max(0, Math.min(1, volume))
    el.loop = loop
    el.setAttribute('playsinline', '')

    const cleanupMediaSession = applyMediaSession(el, { title, artist, album, artwork })
    let disposed = false

    const dispose = () => {
      if (disposed) return
      disposed = true
      cleanupMediaSession()
    }

    if (onEnd) {
      el.addEventListener(
        'ended',
        () => {
          onEnd()
          if (!loop) dispose()
        },
        { once: !loop },
      )
    } else if (!loop) {
      el.addEventListener('ended', dispose, { once: true })
    }

    if (onError) {
      el.addEventListener('error', () => onError(el.error || new Error('Audio playback error')))
    }

    el.play().catch((err) => {
      if (onError) onError(err)
    })

    return {
      element: el,
      pause: () => el.pause(),
      resume: () => el.play(),
      stop: () => {
        el.pause()
        el.currentTime = 0
        dispose()
      },
      seek: (seconds) => {
        el.currentTime = seconds
      },
      setVolume: (v) => {
        el.volume = Math.max(0, Math.min(1, v))
      },
      get currentTime() {
        return el.currentTime
      },
      get duration() {
        return el.duration
      },
    }
  },

  async record() {
    if (!isSupported) {
      throw new Error('Audio recording is not supported in this browser')
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mimeType = pickMimeType()
    const opts = { audioBitsPerSecond: 24000 }
    if (mimeType) opts.mimeType = mimeType

    let recorder
    try {
      recorder = new MediaRecorder(stream, opts)
    } catch {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    }

    const chunks = []
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data)
    }
    recorder.start(250)

    function finalize() {
      return new Promise((resolve) => {
        if (recorder.state === 'inactive') {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' })
          stream.getTracks().forEach((t) => t.stop())
          resolve(blob)
          return
        }
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' })
          stream.getTracks().forEach((t) => t.stop())
          resolve(blob)
        }
        recorder.stop()
      })
    }

    return {
      stream,
      async save() {
        const blob = await finalize()
        return audio.upload(blob)
      },
      async stop() {
        const blob = await finalize()
        return audio.upload(blob)
      },
      cancel() {
        if (recorder.state !== 'inactive') recorder.stop()
        stream.getTracks().forEach((t) => t.stop())
        chunks.length = 0
      },
    }
  },
}
