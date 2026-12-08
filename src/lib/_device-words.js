import { resolveFaceLang } from './_lang.js'

const WORDS = {
  en: { retry: 'Retry', youAreHere: 'You are here' },
  ar: { retry: 'إعادة المحاولة', youAreHere: 'أنت هنا' },
  pt: { retry: 'Tentar de novo', youAreHere: 'Você está aqui' },
  es: { retry: 'Reintentar', youAreHere: 'Estás aquí' },
}

export function deviceWords(lang = resolveFaceLang()) {
  return WORDS[lang] || WORDS.en
}
