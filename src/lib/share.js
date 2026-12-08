function digitsOnly(phone) {
  return String(phone || '').replace(/[^\d]/g, '')
}

function openExternal(url) {
  try {
    const a = document.createElement('a')
    a.href = url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.style.display = 'none'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } catch {
    window.location.href = url
  }
}

function waSafeText(text) {
  return String(text)
    .replace(/[\u{10000}-\u{10FFFF}\u200D\uFE0F]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/^[ \t]+|[ \t]+$/gm, '')
}

export const share = {
  whatsapp(phone, text = '') {
    const num = digitsOnly(phone)
    const clean = waSafeText(text)
    const q = clean ? `?text=${encodeURIComponent(clean)}` : ''
    openExternal(`https://wa.me/${num}${q}`)
  },

  sms(phone, body = '') {
    const q = body ? `?&body=${encodeURIComponent(body)}` : ''
    openExternal(`sms:${phone}${q}`)
  },

  email({ to = '', subject = '', body = '' } = {}) {
    const params = []
    if (subject) params.push(`subject=${encodeURIComponent(subject)}`)
    if (body) params.push(`body=${encodeURIComponent(body)}`)
    openExternal(`mailto:${to}${params.length ? '?' + params.join('&') : ''}`)
  },

  async link({ title = '', text = '', url = '' } = {}) {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, text, url })
        return 'shared'
      } catch (e) {
        if (e && e.name === 'AbortError') return 'failed'
      }
    }
    return (await this.copy(url || text)) ? 'copied' : 'failed'
  },

  async copy(text) {
    try {
      await navigator.clipboard.writeText(String(text ?? ''))
      return true
    } catch {
      return false
    }
  },
}
