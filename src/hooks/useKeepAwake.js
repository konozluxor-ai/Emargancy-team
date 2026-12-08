import { useCallback, useEffect, useRef, useState } from 'react'

// ── تشغيل مستمر ─────────────────────────────────────────
// التطبيق بيطلب من النظام إنه ميطفيش الشاشة وانت فاتح التطبيق
// (Screen Wake Lock)، وبيرجع يطلبه تاني لوحده كل مرة الشاشة تتقفل وتفتح
// أو الشبكة تقطع وترجع. الاختيار بيتحفظ على الجهاز.

const KEEP_KEY = 'et_keepawake_v1'

function readPref() {
  try {
    return window.localStorage.getItem(KEEP_KEY) === '1'
  } catch {
    return false
  }
}

export function useKeepAwake() {
  const supported =
    typeof navigator !== 'undefined' &&
    !!navigator.wakeLock &&
    typeof navigator.wakeLock.request === 'function'

  const [enabled, setEnabled] = useState(readPref)
  const [locked, setLocked] = useState(false)
  const [denied, setDenied] = useState(false)
  const lockRef = useRef(null)

  const release = useCallback(async () => {
    const lock = lockRef.current
    lockRef.current = null
    setLocked(false)
    try {
      if (lock && typeof lock.release === 'function') await lock.release()
    } catch {
      /* already gone */
    }
  }, [])

  const acquire = useCallback(async () => {
    if (!supported) return false
    if (lockRef.current) return true
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return false
    try {
      const lock = await navigator.wakeLock.request('screen')
      lockRef.current = lock
      setLocked(true)
      setDenied(false)
      lock.addEventListener('release', () => {
        if (lockRef.current === lock) {
          lockRef.current = null
          setLocked(false)
        }
      })
      return true
    } catch {
      setDenied(true)
      setLocked(false)
      return false
    }
  }, [supported])

  // تشغيل/إيقاف الاختيار
  useEffect(() => {
    try {
      window.localStorage.setItem(KEEP_KEY, enabled ? '1' : '0')
    } catch {
      /* private mode */
    }
    if (enabled) acquire()
    else release()
  }, [enabled, acquire, release])

  // النظام بيسحب القفل كل ما الشاشة تغيب — بناخده تاني لما ترجع،
  // ولما الشبكة ترجع كمان، من غير أي إعادة تحميل للصفحة.
  useEffect(() => {
    if (!enabled) return undefined
    const regain = () => {
      if (document.visibilityState === 'visible') acquire()
    }
    document.addEventListener('visibilitychange', regain)
    window.addEventListener('online', regain)
    window.addEventListener('focus', regain)
    return () => {
      document.removeEventListener('visibilitychange', regain)
      window.removeEventListener('online', regain)
      window.removeEventListener('focus', regain)
    }
  }, [enabled, acquire])

  useEffect(
    () => () => {
      const lock = lockRef.current
      lockRef.current = null
      try {
        if (lock && typeof lock.release === 'function') lock.release()
      } catch {
        /* ignore */
      }
    },
    [],
  )

  return { supported, enabled, setEnabled, locked, denied }
}

export default useKeepAwake
