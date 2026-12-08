import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { PhoneCall, PhoneOff, Radio } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { t } from '../i18n'
import { useSilentMode } from '../hooks/useSilentMode'
import { RING_URL, RING_TIMEOUT_MS, ageMs, setCallStatus } from '../teamStore'

// Incoming one-to-one call: rings the chosen member on their device.
export default function CallOverlay({ user }) {
  const navigate = useNavigate()
  const [silentMode] = useSilentMode()
  const { data: calls } = useLiveShared('calls', { limit: 12, order: '-createdAt' })
  const [handled, setHandled] = useState([])
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const vibratedRef = useRef(new Set())

  const incoming = (calls || []).find(
    (c) =>
      c.toId === user?.id &&
      c.status === 'ringing' &&
      c.byId !== user?.id &&
      !handled.includes(c.id) &&
      ageMs(c.createdAt) < RING_TIMEOUT_MS,
  )

  const callId = incoming?.id || null
  const callerId = incoming?.byId || null

  // A ring nobody answered is written off as missed, so it never sits there
  // ringing forever (and the caller can ring the same person again).
  useEffect(() => {
    const stale = (calls || []).find(
      (c) =>
        c.toId === user?.id &&
        c.status === 'ringing' &&
        ageMs(c.createdAt) >= RING_TIMEOUT_MS,
    )
    if (!stale) return
    setCallStatus(stale.id, 'missed').catch(() => {
      /* whoever is still around will sweep it */
    })
  }, [calls, user?.id])

  useEffect(() => {
    if (!callId) return undefined
    if (silentMode) {
      if (!vibratedRef.current.has(callId)) {
        vibratedRef.current.add(callId)
        if (navigator.vibrate) {
          try {
            navigator.vibrate([400, 200, 400, 200, 400])
          } catch {
            /* ignore */
          }
        }
      }
      return undefined
    }
    const el = new Audio(RING_URL)
    el.loop = true
    el.volume = 0.6
    const p = el.play()
    if (p && p.catch) p.catch(() => {})
    if (navigator.vibrate) {
      try {
        navigator.vibrate([400, 200, 400, 200, 400])
      } catch {
        /* ignore */
      }
    }
    return () => {
      try {
        el.pause()
        el.currentTime = 0
      } catch {
        /* ignore */
      }
      if (navigator.vibrate) {
        try {
          navigator.vibrate(0)
        } catch {
          /* ignore */
        }
      }
    }
  }, [callId, silentMode])

  if (!incoming || silentMode) return null

  async function answer() {
    setBusy('answer')
    setErr('')
    try {
      await setCallStatus(incoming.id, 'accepted')
      setHandled((h) => [...h, incoming.id])
      navigate(`/call/${callerId}`)
    } catch {
      setErr(t('تعذر الرد على الاتصال'))
    } finally {
      setBusy('')
    }
  }

  async function decline() {
    setBusy('decline')
    setErr('')
    try {
      await setCallStatus(incoming.id, 'declined')
    } catch {
      /* ignore */
    }
    setHandled((h) => [...h, incoming.id])
    setBusy('')
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] bg-[#080b12] flex flex-col items-center justify-between px-5 py-10 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
      <div className="flex items-center gap-2 text-amber-300 text-[11px] font-semibold tracking-[0.2em] uppercase">
        <Radio className="w-3.5 h-3.5 blink-dot" /> {t('اتصال مباشر')}
      </div>

      <div className="flex flex-col items-center text-center rise">
        <div className="relative w-28 h-28 rounded-full bg-amber-400/10 border border-amber-300/30 grid place-items-center ring-pulse">
          <PhoneCall className="w-12 h-12 text-amber-300 blink-dot" strokeWidth={2.2} />
        </div>
        <p className="mt-6 text-xs text-gray-400">{t('عضو من فريقك بيتصل بيك')}</p>
        <h1 className="font-display text-4xl text-white mt-2">{incoming.byName || t('عضو')}</h1>
        {err && <p className="mt-3 text-xs text-primary">{err}</p>}
        <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-gray-500">
          {t('الرد بيفتح شات خاص بينكم للكلام بالرسائل الصوتية والنص.')}
        </p>
      </div>

      <div className="w-full max-w-md flex flex-col gap-3">
        <button
          onClick={answer}
          disabled={!!busy}
          className="h-14 rounded-2xl bg-emerald-500 text-white font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-60"
        >
          <PhoneCall className="w-5 h-5" />
          {busy === 'answer' ? t('جاري الفتح…') : t('رد')}
        </button>
        <button
          onClick={decline}
          disabled={!!busy}
          className="h-12 rounded-2xl bg-white/[0.06] border border-white/10 text-gray-300 font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-60"
        >
          <PhoneOff className="w-5 h-5" />
          {t('مشغول')}
        </button>
      </div>
    </div>,
    document.getElementById('app-shell') || document.body,
  )
}
