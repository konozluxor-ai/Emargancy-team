import { useCallback, useEffect, useRef, useState } from 'react'
import { push } from '../lib/push'
import { outbox } from '../lib/outbox'

// ── حارس الشبكة ─────────────────────────────────────────
// لما الموبايل يبدّل بين الواي فاي والبيانات (أو الشبكة تقطع وترجع):
// التطبيق مايقفلش ولا يعمل إعادة تحميل — بيعيد تسجيل التنبيهات،
// بيبعت أي حاجة كانت مستنية في الطابور، وبيسأل الصفحة تعيد القراءة.
// كل ده في نفس الشاشة اللي انت واقف عليها.

export function useNetworkGuard({ onReconnect } = {}) {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false,
  )
  // 'offline' | 'back' | 'changed' | null
  const [flash, setFlash] = useState(null)
  const cbRef = useRef(onReconnect)
  cbRef.current = onReconnect
  const timer = useRef(null)

  const resync = useCallback(async () => {
    try {
      if (push.isSupported && push.isSupported()) await push.subscribe()
    } catch {
      /* notifications are optional */
    }
    try {
      await outbox.flush()
    } catch {
      /* the queue keeps its items */
    }
    try {
      if (cbRef.current) await cbRef.current()
    } catch {
      /* the page decides */
    }
  }, [])

  useEffect(() => {
    const clearTimer = () => {
      if (timer.current) {
        clearTimeout(timer.current)
        timer.current = null
      }
    }
    const showFor = (kind, ms) => {
      setFlash(kind)
      clearTimer()
      timer.current = setTimeout(() => {
        setFlash(null)
        timer.current = null
      }, ms)
    }

    const goOffline = () => {
      clearTimer()
      setOnline(false)
      setFlash(null)
    }

    const goOnline = () => {
      setOnline(true)
      void resync()
      showFor('back', 5000)
    }

    const connectionChanged = () => {
      const up = typeof navigator === 'undefined' ? true : navigator.onLine !== false
      setOnline(up)
      clearTimer()
      if (!up) {
        setFlash(null)
        return
      }
      void resync()
      showFor('changed', 2600)
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) setOnline(false)

    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)

    const conn =
      typeof navigator !== 'undefined'
        ? navigator.connection || navigator.mozConnection || navigator.webkitConnection
        : null
    if (conn && typeof conn.addEventListener === 'function') {
      conn.addEventListener('change', connectionChanged)
    }

    return () => {
      clearTimer()
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
      if (conn && typeof conn.removeEventListener === 'function') {
        conn.removeEventListener('change', connectionChanged)
      }
    }
  }, [resync])

  return { online, flash, resync }
}

export default useNetworkGuard
