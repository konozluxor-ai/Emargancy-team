import { resolveFaceLang } from './_lang.js'

export const SAY_TEXT = {
  en: {
    'sign-in': 'Log in to continue.',
    'not-allowed': "You don't have permission to do this.",
    limit: 'Limit reached. Try again later.',
    'too-large': 'This file is too large.',
    changed: 'This was changed or removed. Refresh and try again.',
    unavailable: "This isn't available right now.",
    invalid: "That isn't valid. Check it and try again.",
    retry: 'Something went wrong. Please try again.',
    offline: 'Network error — check your connection and try again.',
  },
  ar: {
    'sign-in': 'سجّل الدخول للمتابعة.',
    'not-allowed': 'ليست لديك صلاحية للقيام بهذا.',
    limit: 'تم بلوغ الحد. حاول مرة أخرى لاحقًا.',
    'too-large': 'هذا الملف كبير جدًا.',
    changed: 'تم تغيير هذا أو حذفه. حدّث الصفحة وحاول مرة أخرى.',
    unavailable: 'هذا غير متاح الآن.',
    invalid: 'هذا غير صالح. تحقّق منه وحاول مرة أخرى.',
    retry: 'حدث خطأ ما. حاول مرة أخرى.',
    offline: 'خطأ في الشبكة — تحقّق من الاتصال وحاول مرة أخرى.',
  },
  pt: {
    'sign-in': 'Entre para continuar.',
    'not-allowed': 'Você não tem permissão para fazer isso.',
    limit: 'Limite atingido. Tente de novo mais tarde.',
    'too-large': 'Este arquivo é grande demais.',
    changed: 'Isto foi alterado ou removido. Atualize e tente de novo.',
    unavailable: 'Isto não está disponível agora.',
    invalid: 'Isso não é válido. Confira e tente de novo.',
    retry: 'Algo deu errado. Tente de novo.',
    offline: 'Erro de rede — verifique sua conexão e tente de novo.',
  },
  es: {
    'sign-in': 'Inicia sesión para continuar.',
    'not-allowed': 'No tienes permiso para hacer esto.',
    limit: 'Se alcanzó el límite. Inténtalo de nuevo más tarde.',
    'too-large': 'Este archivo es demasiado grande.',
    changed: 'Esto se cambió o se eliminó. Actualiza e inténtalo de nuevo.',
    unavailable: 'Esto no está disponible ahora.',
    invalid: 'Eso no es válido. Revísalo e inténtalo de nuevo.',
    retry: 'Algo salió mal. Inténtalo de nuevo.',
    offline: 'Error de red — revisa tu conexión e inténtalo de nuevo.',
  },
}

const own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k)

export function sayKindOf(f) {
  const x = f || {}
  if (own(SAY_TEXT.en, x.say)) return x.say
  const status = typeof x.status === 'number' ? x.status : 0
  if (!status) {
    if (x.code === 'permission-denied') return 'not-allowed'
    if (x.code === 'unauthenticated') return 'sign-in'
    if (x.code === 'resource-exhausted') return 'limit'
    return x.code === 'NETWORK' || x.code === 'unavailable' ? 'offline' : 'retry'
  }
  if (status === 401) return 'sign-in'
  if (status === 403) return 'not-allowed'
  if (status === 404 || status === 409 || status === 410) return 'changed'
  if (status === 413) return 'too-large'
  if (status === 429) return 'limit'
  return 'retry'
}

export function sayFor(f, lang) {
  let l = lang
  if (!l) {
    try {
      l = resolveFaceLang()
    } catch {
      l = 'en'
    }
  }
  const table = own(SAY_TEXT, l) ? SAY_TEXT[l] : SAY_TEXT.en
  return table[sayKindOf(f)] || SAY_TEXT.en.retry
}
