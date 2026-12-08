const MAX_IMAGE_CHARS = 240_000

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read image'))
    reader.readAsDataURL(blob)
  })
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Invalid image'))
    img.src = src
  })
}

async function compressImageToDataUrl(blob) {
  const rawUrl = await readAsDataUrl(blob)
  if (!String(blob.type || '').startsWith('image/') && !rawUrl.startsWith('data:image/')) {
    if (rawUrl.length <= MAX_IMAGE_CHARS) return rawUrl
    throw new Error('File too large')
  }

  let img
  try {
    img = await loadImage(rawUrl)
  } catch {
    if (rawUrl.length <= MAX_IMAGE_CHARS) return rawUrl
    throw new Error('Could not process image')
  }

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    if (rawUrl.length <= MAX_IMAGE_CHARS) return rawUrl
    throw new Error('Canvas not available')
  }

  let maxDim = 900
  for (let pass = 0; pass < 4; pass += 1) {
    const w0 = img.naturalWidth || img.width || 640
    const h0 = img.naturalHeight || img.height || 480
    const scale = Math.min(1, maxDim / Math.max(w0, h0))
    const w = Math.max(1, Math.round(w0 * scale))
    const h = Math.max(1, Math.round(h0 * scale))
    canvas.width = w
    canvas.height = h
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(img, 0, 0, w, h)

    for (const q of [0.78, 0.62, 0.48, 0.34]) {
      const out = canvas.toDataURL('image/jpeg', q)
      if (out.length <= MAX_IMAGE_CHARS) return out
    }
    maxDim = Math.round(maxDim * 0.68)
  }

  throw new Error('Compressed image exceeds Firestore limit')
}

export const storage = {
  async upload(blob) {
    if (!blob) throw new Error('No file provided')
    const url = await compressImageToDataUrl(blob)
    return { url }
  },
}
