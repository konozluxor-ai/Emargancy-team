import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, MapPin, Volume2, VolumeX, ShieldCheck } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { maps } from '../lib/maps'
import { t, distT, clockT } from '../i18n'
import { useSilentMode } from '../hooks/useSilentMode'
import { startLoopingSound } from '../lib/sirenAudio'
import { sirenUrl } from '../teamStore'
import DisasterIcon from './DisasterIcon'
import {
  distanceTo,
  dismissedDisasterIds,
  dismissDisaster,
  liveDisasters,
  radiusOf,
  severityOf,
  typeOf,
} from '../disasters'

// ── الشعور بالكوارث القريبة ────────────────────────────────────
// ده الجزء اللي بيشتغل لوحده: بيقرأ الكوارث النشطة، بيحدد موقع العضو على
// جهازه، وبيحسب بعده عن كل كارثة. أول ما يبقى جوه النطاق بيطلع تنبيه
// بصوت الصفارة المختار — من غير ما حد يستدعيه ومن غير ما يفتح صفحة.
const RECHECK_MS = 120 * 1000

export default function DisasterAlarm({ user, fallback }) {
  const navigate = useNavigate()
  const [silentMode] = useSilentMode()
  const { data: rows } = useLiveShared('disasters', { limit: 20, order: '-createdAt' })
  const [pos, setPos] = useState(fallback || null)
  const [locDenied, setLocDenied] = useState(false)
  const [dismissed, setDismissed] = useState(() => dismissedDisasterIds())
  const [muted, setMuted] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [blocked, setBlocked] = useState(false)
  const playerRef = useRef(null)
  const vibratedRef = useRef(new Set())

  // الكوارث النشطة اللي مش من عندي — بلاغي أنا مش محتاج أفزّع نفسي بيه.
  const live = useMemo(
    () => liveDisasters(rows || []).filter((d) => d.byId !== user?.id),
    [rows, user?.id],
  )
  const liveKey = live.map((d) => d.id).join('|')

  // موقعي: بنبدأ بآخر موقع شاركه العضو، وبنسأل GPS بس لو الإذن ممنوح خلاص —
  // مفيش نافذة إذن تفزع العضو كل ما يفتح التطبيق. وطول ما فيه كارثة نشطة
  // بنعيد القراءة كل دقيقتين (الشاشة مفتوحة بس).
  useEffect(() => {
    let alive = true
    let timer = null

    const refresh = async () => {
      let state = 'prompt'
      try {
        if (navigator.permissions?.query) {
          const st = await navigator.permissions.query({ name: 'geolocation' })
          state = st.state
        }
      } catch {
        state = 'prompt'
      }
      if (!alive) return
      if (state === 'denied') {
        setLocDenied(true)
        return
      }
      if (state !== 'granted') {
        if (fallback) setPos(fallback)
        return
      }
      try {
        const p = await maps.getCurrentLocation()
        if (!alive) return
        setPos({ lat: p.lat, lng: p.lng })
        setLocDenied(false)
      } catch {
        if (alive) setLocDenied(true)
      }
    }

    refresh()
    if (live.length) timer = setInterval(refresh, RECHECK_MS)
    return () => {
      alive = false
      if (timer) clearInterval(timer)
    }
  }, [liveKey, fallback?.lat, fallback?.lng]) // eslint-disable-line react-hooks/exhaustive-deps

  const near = useMemo(() => {
    if (!pos) return []
    return live
      .map((d) => {
        const dist = distanceTo(d, pos, maps.distance)
        return { d, dist, radius: radiusOf(d) }
      })
      .filter((x) => x.dist != null && x.dist <= x.radius)
      .sort((a, b) => a.dist - b.dist)
  }, [live, pos])

  const hit = near.find((x) => !dismissed.includes(x.d.id))
  const hitId = hit?.d.id || null

  useEffect(() => {
    setBlocked(false)
  }, [hitId])

  useEffect(() => {
    if (!hitId) return undefined
    if (silentMode) {
      if (!vibratedRef.current.has(hitId)) {
        vibratedRef.current.add(hitId)
        if (navigator.vibrate) {
          try {
            navigator.vibrate([500, 200, 500, 200, 800])
          } catch {
            /* ignore */
          }
        }
      }
      return undefined
    }
    if (muted) return undefined
    const player = startLoopingSound(sirenUrl(), {
      volume: 0.8,
      kind: 'siren',
      onBlocked: () => setBlocked(true),
      onPlaying: () => setBlocked(false),
    })
    playerRef.current = player
    if (navigator.vibrate) {
      try {
        navigator.vibrate([500, 200, 500, 200, 800])
      } catch {
        /* ignore */
      }
    }
    return () => {
      player.stop()
      if (playerRef.current === player) playerRef.current = null
      if (navigator.vibrate) {
        try {
          navigator.vibrate(0)
        } catch {
          /* ignore */
        }
      }
    }
  }, [hitId, muted, attempt, silentMode])

  if (!hit || silentMode) return null

  const meta = typeOf(hit.d.type)
  const sev = severityOf(hit.d.severity)

  function ack() {
    dismissDisaster(hit.d.id)
    setDismissed((list) => [...list, hit.d.id])
  }

  function playNow() {
    setMuted(false)
    setBlocked(false)
    if (playerRef.current) {
      playerRef.current.retry()
    } else {
      setAttempt((n) => n + 1)
    }
  }

  return createPortal(
    <div
      onClick={() => {
        if (blocked && !muted) playNow()
      }}
      className="fixed inset-0 z-[115] siren-flash flex flex-col items-center justify-between px-5 py-10 pt-[calc(env(safe-area-inset-top)+2rem)] pb-[calc(env(safe-area-inset-bottom)+2rem)]"
    >
      <div className="w-full flex items-center justify-between">
        <button
          onClick={() => setMuted((m) => !m)}
          className="w-11 h-11 rounded-full bg-black/30 grid place-items-center text-white/90 active:scale-95 transition"
          aria-label={muted ? t('تشغيل الصوت') : t('إيقاف الصوت')}
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
        <p className="text-[10px] font-bold tracking-[0.2em] text-white/80 uppercase">
          {t('تنبيه كارثة قريبة')}
        </p>
        <button
          onClick={() => navigate('/disaster')}
          className="w-11 h-11 rounded-full bg-black/30 grid place-items-center text-white/90 active:scale-95 transition"
          aria-label={t('شوف التفاصيل')}
        >
          <MapPin className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col items-center text-center rise">
        <div className="relative w-28 h-28 rounded-full bg-black/25 grid place-items-center ring-pulse">
          <DisasterIcon type={hit.d.type} className="w-14 h-14 text-white" strokeWidth={2.2} />
        </div>
        <p className="mt-5 text-xs font-semibold text-white/80">{t(sev.label)}</p>
        <h1 className="font-display text-4xl text-white mt-1">{t(meta.label)}</h1>
        <p className="mt-3 text-base text-white/90 max-w-xs leading-relaxed">
          {hit.d.note || t('كارثة مسجلة في نطاق قريب منك')}
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-white bg-black/35 border border-white/25 rounded-full px-3 py-1.5 flex items-center gap-1.5 tabular-nums">
            <MapPin className="w-3.5 h-3.5" />
            {t('على بعد {d}', { d: distT(hit.dist) })}
          </span>
          <span className="text-[11px] text-white/80 bg-black/25 border border-white/20 rounded-full px-3 py-1.5">
            {t('نطاق {d}', { d: distT(hit.radius) })}
          </span>
        </div>
        <p className="mt-2 text-[11px] text-white/70">
          {hit.d.byName ? t('بلّغ: {n}', { n: hit.d.byName }) : ''} {clockT(hit.d.createdAt)}
        </p>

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
        {locDenied && (
          <p className="mt-3 text-[10px] text-white/70 max-w-[16rem] leading-relaxed">
            {t('إذن الموقع مقفول — التنبيه ده محسوب على آخر موقع معروف عندنا.')}
          </p>
        )}
        <p className="mt-3 text-[10px] text-white/60 max-w-[17rem] leading-relaxed flex items-start gap-1.5">
          <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
          {t('ابعد عن المكان فورًا ولا تعتمد على الرقم وحده — الموقع تقريبي.')}
        </p>
      </div>

      <div className="w-full max-w-md flex flex-col gap-3">
        <button
          onClick={ack}
          className="h-14 rounded-2xl bg-white text-red-700 font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition"
        >
          <ShieldCheck className="w-5 h-5" />
          {t('أنا بعيد عن الخطر')}
        </button>
        <button
          onClick={() => {
            ack()
            navigate('/disaster')
          }}
          className="h-12 rounded-2xl bg-black/30 text-white font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition"
        >
          <MapPin className="w-5 h-5" />
          {t('شوف التفاصيل والخريطة')}
        </button>
      </div>
    </div>,
    document.getElementById('app-shell') || document.body,
  )
}
