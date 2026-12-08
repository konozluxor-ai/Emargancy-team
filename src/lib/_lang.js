export function resolveFaceLang() {
  try {
    const htmlLang = (document.documentElement.lang || '').toLowerCase()
    if (htmlLang.startsWith('ar')) return 'ar'
    if (htmlLang.startsWith('pt')) return 'pt'
    if (htmlLang.startsWith('es')) return 'es'
    if (htmlLang) return 'en'
    const dir = (document.documentElement.dir || getComputedStyle(document.documentElement).direction || '').toLowerCase()
    if (dir === 'rtl') return 'ar'
  } catch {
    /* ignore */
  }
  return 'ar'
}

export function isRtlLang(lang = resolveFaceLang()) {
  return lang === 'ar'
}
