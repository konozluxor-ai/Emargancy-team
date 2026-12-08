import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Camera,
  CameraOff,
  Loader2,
  Siren,
  Trash2,
  ImagePlus,
  CheckCircle2,
  ArrowRight,
  WifiOff,
  BellRing,
} from 'lucide-react'
import { maps } from '../lib/maps'
import { db } from '../lib/db'
import { outbox } from '../lib/outbox'
import { storage } from '../lib/storage'
import OutboxBanner from '../components/OutboxBanner'
import { t, clockT } from '../i18n'
import { GROUP, ALERT_TYPES, notifyTeamPush } from '../teamStore'

const MAX_PHOTOS = 3

// ── التوجيه والمساعدة الميدانية ──────────────────────────────────────
// نفس الاستدعاء العادي، بس قبله بتصوّر الحدث: الصور بتترفع مع الاستدعاء
// فالفريق بيشوف الحالة قبل ما يوصل. الكاميرا بتتقفل لوحدها أول ما تخرج
// من الصفحة (مفيش كاميرا شغالة في الخلفية).
export default function DocumentedAlertPage({ user, members = [], myName, isManager }) {
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const shotsRef = useRef([])

  const [camState, setCamState] = useState('idle') // idle | live | denied
  const [shots, setShots] = useState([])
  const [note, setNote] = useState('')
  const [alertType, setAlertType] = useState('medical')
  const [myPos, setMyPos] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(null)
  const [offline, setOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false,
  )

  shotsRef.current = shots

  useEffect(() => {
    const up = () => setOffline(false)
    const down = () => setOffline(true)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])

  const stopCam = useCallback(() => {
    const stream = streamRef.current
    streamRef.current = null
    if (stream) {
      try {
        stream.getTracks().forEach((track) => track.stop())
      } catch {
        /* already stopped */
      }
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCamState('idle')
  }, [])

  const startCam = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCamState('denied')
      return
    }
    if (streamRef.current) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        try {
          await videoRef.current.play()
        } catch {
          /* iOS بيشغّلها أول لمسة */
        }
      }
      setCamState('live')
    } catch {
      setCamState('denied')
    }
  }, [])

  // لو الكاميرا اتفتحت والـ video لسه ما اتركبش في الشاشة، نربطها أول ما يظهر.
  useEffect(() => {
    const video = videoRef.current
    if (video && streamRef.current && video.srcObject !== streamRef.current) {
      video.srcObject = streamRef.current
      try {
        video.play().catch(() => {})
      } catch {
        /* iOS بيشغّلها أول لمسة */
      }
    }
  })

  useEffect(() => {
    startCam()
    return () => {
      // لازم إغلاق الكاميرا عند الخروج — مفيش تصوير في الخلفية.
      stopCam()
      for (const shot of shotsRef.current) {
        try {
          URL.revokeObjectURL(shot.url)
        } catch {
          /* ignore */
        }
      }
    }
  }, [startCam, stopCam])

  useEffect(() => {
    let alive = true
    maps
      .getCurrentLocation()
      .then((p) => {
        if (alive) setMyPos(p)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  function addShot(blob) {
    if (!blob) return
    const shot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      blob,
      url: URL.createObjectURL(blob),
    }
    setShots((prev) => [...prev, shot].slice(0, MAX_PHOTOS))
  }

  async function shoot() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const width = Math.min(1280, video.videoWidth)
    const height = Math.round((video.videoHeight / video.videoWidth) * width)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, width, height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.72))
    addShot(blob)
  }

  function removeShot(id) {
    setShots((prev) => {
      const found = prev.find((s) => s.id === id)
      if (found) {
        try {
          URL.revokeObjectURL(found.url)
        } catch {
          /* ignore */
        }
      }
      return prev.filter((s) => s.id !== id)
    })
  }

  async function onPickFile(e) {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    addShot(file)
    e.target.value = ''
  }

  async function send() {
    if (busy) return
    if (!shots.length) {
      setErr(t('لازم صورة واحدة على الأقل قبل الإرسال.'))
      return
    }
    setBusy(true)
    setErr('')
    const type = ALERT_TYPES.find((x) => x.key === alertType) || ALERT_TYPES[0]
    try {
      let coords = myPos
      if (!coords) {
        try {
          coords = await maps.getCurrentLocation()
          setMyPos(coords)
        } catch {
          coords = null
        }
      }

      // الصور الأول — ولو الشبكة قطعت الاستدعاء نفسه مش بيتأجل عشانها.
      const urls = []
      let failedPhotos = 0
      for (const shot of shots) {
        try {
          // الصور بتترفع خاصة: مش أي حد معاه اللينك يفتحها — الفريق اللي
          // بيقدر يقرا الاستدعاء بس (صور الحوادث مش صور عامة).
          const res = await storage.upload(shot.blob, `alert-${shot.id}.jpg`, { private: true })
          if (res && res.url) urls.push(res.url)
          else failedPhotos += 1
        } catch {
          failedPhotos += 1
        }
      }

      const row = {
        kind: 'sos',
        type: alertType,
        text: note.trim() || t('استدعاء عاجل'),
        byId: user.id,
        byName: myName,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        status: 'active',
        documented: true,
        photos: urls,
        createdAt: new Date().toISOString(),
      }

      let queued = false
      try {
        await db.insertShared('alerts', row, undefined, { groupId: GROUP, visibleTo: 'group' })
      } catch (e) {
        if (e && e.status) throw e
        await outbox.insertShared('alerts', row, { groupId: GROUP, visibleTo: 'group' })
        queued = true
      }

      if (!queued) {
        notifyTeamPush({
          isManager,
          members,
          excludeId: user.id,
          payload: {
            title: `${t(type.short)} — ${t('التوجيه والمساعدة الميدانية')}`,
            body: `${myName}: ${t(type.label)}${row.text && row.text !== t('استدعاء عاجل') ? ' — ' + row.text : ''}`,
            url: '#/alerts',
            sound: 'siren',
          },
        }).catch(() => {})
      }

      stopCam()
      setSent({ queued, failedPhotos, photos: urls.length, at: clockT(row.createdAt) })
    } catch {
      setErr(t('تعذر إرسال الاستدعاء — تأكد من الاتصال وجرّب تاني'))
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
        <div className="max-w-2xl mx-auto w-full px-4 md:px-8 pt-8">
          <div className="rounded-3xl bg-emerald-500/10 border border-emerald-400/30 p-5 rise">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 grid place-items-center">
                <CheckCircle2 className="w-5 h-5 text-emerald-300" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-lg text-white">{t('تم إرسال طلب التوجيه والمساعدة')}</p>
                <p className="text-[11px] text-gray-400 mt-0.5">{sent.at}</p>
              </div>
            </div>
            <p className="text-xs text-gray-300 mt-3 leading-relaxed">
              {sent.queued
                ? sent.failedPhotos > 0
                  ? t('مفيش نت — الاستدعاء محفوظ على جهازك وهيتبعت أول ما الشبكة ترجع، لكن الصور مش اترفعت.')
                  : t('مفيش نت — الاستدعاء محفوظ على جهازك وهيتبعت أول ما الشبكة ترجع.')
                : sent.photos > 0
                  ? t('الصور اترفعت واتبعتت مع الاستدعاء')
                  : t('مفيش نت — الصور محتاجة شبكة، بس الاستدعاء هيتحفظ ويتصعّد أول ما ترجع.')}
            </p>
            {sent.queued && (
              <p className="text-[10px] text-amber-300/80 mt-2 leading-relaxed flex items-start gap-1.5">
                <WifiOff className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                {t('من غير نت: الاستدعاء بيتحفظ على جهازك ويتصعّد أول ما الشبكة ترجع، والرسائل النصية بتوصل من موبايلك عادي. الخريطة والدردشة والصور بتحتاج نت.')}
              </p>
            )}
            <div className="flex flex-col sm:flex-row gap-2 mt-5">
              <button
                onClick={() => navigate('/alerts')}
                className="flex-1 h-12 rounded-2xl bg-white text-gray-900 font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition"
              >
                <Siren className="w-4 h-4" />
                {t('شوف الاستدعاء')}
              </button>
              <button
                onClick={() => {
                  setSent(null)
                  setShots([])
                  setNote('')
                  startCam()
                }}
                className="flex-1 h-12 rounded-2xl bg-white/[0.07] border border-white/10 text-gray-200 font-semibold flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4" />
                {t('ابدأ الكاميرا')}
              </button>
            </div>
          </div>
          <OutboxBanner />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-4">
        <button
          onClick={() => {
            stopCam()
            navigate('/alerts')
          }}
          className="h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5"
        >
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          {t('رجوع')}
        </button>

        <header className="mt-3">
          <h1 className="font-display text-2xl md:text-3xl text-white flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" />
            {t('التوجيه والمساعدة الميدانية')}
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            {t('صوّر الحدث قبل الاستدعاء — الصور بتوصل الفريق مع الاستدعاء.')}
          </p>
        </header>

        {offline && (
          <div className="mt-3 rounded-2xl bg-amber-400/10 border border-amber-300/30 px-3.5 py-2.5 flex items-start gap-2">
            <WifiOff className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              {t('مفيش نت — الصور محتاجة شبكة، بس الاستدعاء هيتحفظ ويتصعّد أول ما ترجع.')}
            </p>
          </div>
        )}

        {/* الكاميرا */}
        <section className="mt-4 rounded-3xl overflow-hidden bg-black border border-white/10 relative">
          <div className="relative aspect-[4/3] w-full bg-black">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`absolute inset-0 w-full h-full object-cover ${
                camState === 'live' ? 'opacity-100' : 'opacity-0'
              }`}
            />
            {camState !== 'live' && (
              <div className="absolute inset-0 grid place-items-center px-6 text-center">
                <div>
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-white/[0.06] border border-white/10 grid place-items-center">
                    <CameraOff className="w-6 h-6 text-gray-500" />
                  </div>
                  <p className="text-[11px] text-gray-400 mt-3 leading-relaxed">
                    {camState === 'denied'
                      ? t('الكاميرا مش متاحة — اختار صورة من الجهاز.')
                      : t('ابدأ الكاميرا')}
                  </p>
                  {camState === 'denied' && (
                    <button
                      onClick={startCam}
                      className="mt-2 h-9 px-3 rounded-xl bg-white/[0.07] border border-white/15 text-gray-200 text-[11px] font-semibold"
                    >
                      {t('ابدأ الكاميرا')}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 p-3 bg-black/60">
            <label className="h-10 px-3 rounded-xl bg-white/[0.07] border border-white/10 text-gray-200 text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              {t('صورة من الجهاز')}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={onPickFile}
                className="hidden"
              />
            </label>
            <button
              onClick={shoot}
              disabled={camState !== 'live' || shots.length >= MAX_PHOTOS}
              className="h-12 px-5 rounded-2xl bg-primary text-white font-bold text-sm flex items-center gap-2 active:scale-[0.98] transition disabled:opacity-40"
            >
              <Camera className="w-5 h-5" />
              {t('التقط صورة')}
            </button>
          </div>
        </section>

        <p className="text-[10px] text-gray-500 mt-2">
          {t('أقصى عدد {n} صور — كل صورة بتترفع مع الاستدعاء.', { n: MAX_PHOTOS })}
        </p>

        {/* الصور اللي اتاخدت */}
        {shots.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {shots.map((shot, i) => (
              <div
                key={shot.id}
                className="relative rounded-2xl overflow-hidden border border-white/15 bg-black rise"
              >
                <img src={shot.url} alt={t('الصور ({n})', { n: i + 1 })} className="w-full h-24 object-cover" />
                <button
                  onClick={() => removeShot(shot.id)}
                  aria-label={t('شيل الصورة')}
                  className="absolute top-1 end-1 w-7 h-7 rounded-lg bg-black/70 border border-white/20 grid place-items-center text-white"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* نوع الاستغاثة + التفاصيل */}
        <section className="mt-4 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
          <p className="text-[11px] text-gray-400 mb-1.5 font-semibold">{t('نوع الاستغاثة')}</p>
          <div className="flex flex-wrap gap-2">
            {ALERT_TYPES.map((type) => (
              <button
                key={type.key}
                onClick={() => setAlertType(type.key)}
                className={`text-[11px] px-3 py-1.5 rounded-full border transition ${
                  alertType === type.key
                    ? 'bg-white text-gray-900 border-white font-bold'
                    : 'bg-white/[0.06] border-white/10 text-gray-300'
                }`}
              >
                {t(type.label)}
              </button>
            ))}
          </div>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('تفاصيل الحالة (اختياري)')}
            className="mt-3 w-full h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
          />
        </section>

        {err && <p className="mt-3 text-xs text-primary text-center">{err}</p>}

        <div className="mt-4 flex flex-col sm:flex-row gap-2">
          <button
            onClick={send}
            disabled={busy}
            className="flex-1 h-14 rounded-2xl bg-gradient-to-b from-red-500 to-red-700 text-white font-bold flex items-center justify-center gap-2 shadow-[0_16px_40px_-16px_rgba(239,68,68,0.65)] active:scale-[0.99] transition disabled:opacity-50"
          >
            {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Siren className="w-5 h-5" />}
            {t('أرسل طلب التوجيه والمساعدة')}
          </button>
          <button
            onClick={() => {
              stopCam()
              navigate('/alerts')
            }}
            className="sm:w-56 h-14 rounded-2xl bg-white/[0.07] border border-white/10 text-gray-200 font-semibold text-sm flex items-center justify-center gap-2"
          >
            <BellRing className="w-4 h-4" />
            {t('استدعاء عادي')}
          </button>
        </div>

        <OutboxBanner />
      </div>
    </div>
  )
}
