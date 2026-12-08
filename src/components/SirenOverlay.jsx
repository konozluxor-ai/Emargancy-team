import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Siren, X, Footprints, CheckCircle2, Clock, Volume2, VolumeX } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { t, clockT } from '../i18n'
import { useSilentMode } from '../hooks/useSilentMode'
import { triggerPsychSupport } from '../lib/psychModal'
import {
  SIREN_WINDOW_MS,
  sirenUrl,
  ageMs,
  mapAlertResponse,
  alertTypeOf,
  alertHeadlineOf,
  dismissedSirenIds,
  dismissSiren,
} from '../teamStore'
import { reachesMe } from '../areas'
export default function SirenOverlay({ user, myName }) {
  const [silentMode] = useSilentMode()
  const { data: alerts } = useLiveShared('alerts', { limit: 6, order: '-createdAt' })
  const [dismissed, setDismissed] = useState(() => dismissedSirenIds())
  const [muted, setMuted] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const audioRef = useRef(null)
  const vibratedRef = useRef(new Set())
  // الاستدعاء الخاص بيوصل المنطقة الأول — الساعة دي بتخلّي الصفارة تفتح
  // عند باقي الفريق لوحدها أول ما الموجة التانية تيجي.
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 20 * 1000)
    return () => clearInterval(id)
  }, [])

  const latest = (alerts || []).find(
    (a) =>
      a.status === 'active' &&
      (!a.kind || a.kind === 'sos') &&
      reachesMe(a, user?.id, now),
  )
  const candidate =
    latest &&
    latest.byId !== user?.id &&
    !dismissed.includes(latest.id) &&
    ageMs(latest.createdAt) < SIREN_WINDOW_MS
      ? latest
      : null

  const candidateId = candidate?.id || null

  // Did I already answer this one? Then there is nothing to wake me up about.
  const { data: myResponses } = useLiveShared('responses', {
    filters: candidateId
      ? { alertId: candidateId, userId: user?.id }
      : { alertId: '__none__' },
    limit: 5,
  })
  const alreadyAnswered = (myResponses || []).length > 0

  const active = candidate && !alreadyAnswered ? candidate : null
  const activeId = active?.id || null

  useEffect(() => {
    setBlocked(false)
  }, [activeId])

  useEffect(() => {
    if (!activeId) return undefined
    if (silentMode) {
      if (!vibratedRef.current.has(activeId)) {
        vibratedRef.current.add(activeId)
        if (navigator.vibrate) {
          try {
            navigator.vibrate([600, 250, 600, 250, 900])
          } catch {
            /* ignore */
          }
        }
      }
      return undefined
    }
    if (muted) return undefined
    const el = new Audio(sirenUrl())
    el.loop = true
    el.volume = 0.85
    audioRef.current = el
    const p = el.play()
    if (p && p.catch) {
      p.catch(() => {
        // Browsers block sound until the user has touched the page once.
        // Say so instead of pretending the siren is playing.
        setBlocked(true)
      })
    }
    if (navigator.vibrate) {
      try {
        navigator.vibrate([600, 250, 600, 250, 900])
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
      audioRef.current = null
      if (navigator.vibrate) {
        try {
          navigator.vibrate(0)
        } catch {
          /* ignore */
        }
      }
    }
  }, [activeId, muted, attempt, silentMode])

  if (!active || silentMode) return null

  async function respond(state) {
    try {
      await mapAlertResponse(active.id, user, myName, state)
      if (state === 'arrived') {
        triggerPsychSupport({ context: 'alert', label: active.text || '' })
      }
    } catch {
      /* ignore */
    }
    close()
  }

  function close() {
    dismissSiren(active.id)
    setDismissed((d) => [...d, active.id])
  }

  function playNow() {
    setMuted(false)
    setBlocked(false)
    setAttempt((a) => a + 1)
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] siren-flash flex flex-col items-center justify-between px-5 py-10 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]">
      <div className="w-full flex items-center justify-between">
        <button
          onClick={() => setMuted((m) => !m)}
          className="w-11 h-11 rounded-full bg-black/30 grid place-items-center text-white/90 active:scale-95 transition"
          aria-label={muted ? t('تشغيل الصوت') : t('إيقاف الصوت')}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <button
          onClick={close}
          className="w-11 h-11 rounded-full bg-black/30 grid place-items-center text-white/90 active:scale-95 transition"
          aria-label={t('إغلاق الصفارة')}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col items-center text-center rise">
        <div className="relative w-28 h-28 rounded-full bg-black/25 grid place-items-center ring-pulse">
          <Siren className="w-14 h-14 text-white blink-dot" strokeWidth={2.2} />
        </div>
        <p className="mt-6 text-xs font-semibold tracking-[0.25em] text-white/80 uppercase text-center">
          {active.via === 'chat'
            ? t(alertHeadlineOf(active))
            : t('نداء استدعاء · {t}', { t: t(alertTypeOf(active.type).label) })}
        </p>
        <h1 className="font-display text-4xl text-white mt-2">{active.byName || t('عضو من الفريق')}</h1>
        <p className="mt-3 text-base text-white/90 max-w-xs leading-relaxed">
          {active.text || t('استدعاء عاجل')}
        </p>
        <p className="mt-2 text-xs text-white/70">{clockT(active.createdAt)}</p>

        {blocked && (
          <button
            onClick={playNow}
            className="mt-4 h-10 px-4 rounded-full bg-black/35 border border-white/30 text-white text-[11px] font-semibold flex items-center gap-2"
          >
            <Volume2 className="w-4 h-4" />
            {t('المتصفح منع الصوت — اضغط لتشغيل الصفارة')}
          </button>
        )}
        {muted && (
          <button
            onClick={playNow}
            className="mt-4 h-10 px-4 rounded-full bg-black/35 border border-white/30 text-white text-[11px] font-semibold flex items-center gap-2"
          >
            <Volume2 className="w-4 h-4" />
            {t('تشغيل الصفارة')}
          </button>
        )}
      </div>

      <div className="w-full max-w-md flex flex-col gap-3">
        <button
          onClick={() => respond('going')}
          className="h-14 rounded-2xl bg-white text-red-700 font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition"
        >
          <Footprints className="w-5 h-5" />
          {t('أنا في الطريق')}
        </button>
        <div className="flex gap-3">
          <button
            onClick={() => respond('busy')}
            className="flex-1 h-12 rounded-2xl bg-black/30 text-white font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <Clock className="w-5 h-5" />
            {t('مشغول دلوقتي')}
          </button>
          <button
            onClick={() => respond('arrived')}
            className="flex-1 h-12 rounded-2xl bg-black/30 text-white font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <CheckCircle2 className="w-5 h-5" />
            {t('أنا في الموقع')}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById('app-shell') || document.body,
  )
}
