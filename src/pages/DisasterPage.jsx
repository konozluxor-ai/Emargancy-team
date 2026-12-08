import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Radar,
  Loader2,
  MapPin,
  LocateFixed,
  Send,
  X,
  Clock,
  Trash2,
  ShieldAlert,
  Users2,
  Info,
  Building2,
  AlertTriangle,
  Siren,
  HeartPulse,
} from 'lucide-react'
import { maps } from '../lib/maps'
import { db } from '../lib/db'
import { outbox } from '../lib/outbox'
import { useLiveShared } from '../lib/useLive'
import { triggerPsychSupport } from '../lib/psychModal'
import DisasterIcon from '../components/DisasterIcon'
import { t, num, distT, timeAgoT, clockT } from '../i18n'
import { activeMembers, notifyTeamPush } from '../teamStore'
import { DEFAULT_SECOND_WAVE_S, areaOfCoords, notifyAreaFirst } from '../areas'
import {
  DISASTER_TYPES,
  DISASTER_WRITE_OPTS,
  RADIUS_CHOICES,
  SEVERITIES,
  buildDisasterRow,
  clearDisaster,
  distanceTo,
  isLiveDisaster,
  liveDisasters,
  membersInside,
  radiusOf,
  severityOf,
  typeOf,
} from '../disasters'

const SEV_STYLE = {
  high: 'bg-red-500/15 border-red-400/40 text-red-300',
  medium: 'bg-amber-500/15 border-amber-400/40 text-amber-300',
  low: 'bg-sky-500/15 border-sky-400/40 text-sky-300',
}

function coordsOf(lat, lng) {
  return `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(5)}° ${
    lng >= 0 ? 'E' : 'W'
  }`
}

// ── رصد الكوارث القريبة ────────────────────────────────────────
// الصفحة بتحدد موقع العضو تلقائي أول ما تفتح، وبتوريه الكوارث النشطة
// حواليه مرتبة بالأقرب، وبتقول له صريح إذا كان جوه نطاق الخطر.
export default function DisasterPage({ user, myName, members = [], isManager }) {
  const navigate = useNavigate()
  const { data: rows, loading } = useLiveShared('disasters', { limit: 40, order: '-createdAt' })
  const { data: areaRows } = useLiveShared('areas', { limit: 60 })
  const areas = useMemo(() => areaRows || [], [areaRows])
  const team = useMemo(() => activeMembers(members), [members])

  const [pos, setPos] = useState(null)
  const [accuracy, setAccuracy] = useState(null)
  const [locState, setLocState] = useState('locating') // locating | found | denied

  const [formOpen, setFormOpen] = useState(false)
  const [dtype, setDtype] = useState('fire')
  const [severity, setSeverity] = useState('high')
  const [radius, setRadius] = useState(null)
  const [note, setNote] = useState('')

  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [closing, setClosing] = useState(null)

  // تحديد الموقع تلقائي — من غير ما العضو يدوس حاجة.
  const locate = useCallback(async () => {
    setLocState('locating')
    try {
      const p = await maps.getCurrentLocation()
      setPos({ lat: p.lat, lng: p.lng })
      setAccuracy(typeof p.accuracy === 'number' ? p.accuracy : null)
      setLocState('found')
      return p
    } catch {
      setLocState('denied')
      return null
    }
  }, [])

  useEffect(() => {
    let alive = true
    locate().catch(() => {})
    return () => {
      alive = false
    }
  }, [locate])

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(id)
  }, [toast])

  const live = useMemo(() => liveDisasters(rows || []), [rows])
  const history = useMemo(
    () => (rows || []).filter((d) => !isLiveDisaster(d)).slice(0, 12),
    [rows],
  )

  // كل كارثة مع بعدها عني وعدد أعضاء الفريق اللي جواها — بيتحسب مرة واحدة
  // لكل تغيير، مش مع كل رسمة.
  const cards = useMemo(() => {
    return live
      .map((d) => {
        const dist = pos ? distanceTo(d, pos, maps.distance) : null
        const r = radiusOf(d)
        return {
          d,
          dist,
          inside: dist != null && dist <= r,
          insideCount: membersInside(d, team, maps.distance).length,
        }
      })
      .sort((a, b) => (a.dist ?? Infinity) - (b.dist ?? Infinity))
  }, [live, pos, team])

  const mineInside = cards.find((c) => c.inside)
  const chosenRadius = radius || typeOf(dtype).radiusM
  const chosenMeta = typeOf(dtype)

  async function submit() {
    if (busy) return
    setBusy(true)
    setErr('')
    try {
      let coords = pos
      let acc = accuracy
      if (!coords) {
        try {
          const p = await maps.getCurrentLocation()
          coords = { lat: p.lat, lng: p.lng }
          acc = p.accuracy
          setPos(coords)
          setAccuracy(typeof p.accuracy === 'number' ? p.accuracy : null)
          setLocState('found')
        } catch {
          coords = null
        }
      }
      if (!coords) {
        setErr(t('محتاجين موقعك عشان البلاغ يطلع بإحداثيات — اسمح للموقع من المتصفح وجرّب تاني.'))
        return
      }

      const row = buildDisasterRow({
        by: user,
        byName: myName,
        type: dtype,
        severity,
        radiusM: chosenRadius,
        coords,
        accuracy: acc,
        note,
      })

      let queued = false
      try {
        await db.insertShared('disasters', row, undefined, DISASTER_WRITE_OPTS)
      } catch (e) {
        // رفض حقيقي (تحقق/حد) لازم يظهر، مش يتصف في الطابور.
        if (e && e.status) throw e
        await outbox.insertShared('disasters', row, DISASTER_WRITE_OPTS)
        queued = true
      }

      setNote('')
      setRadius(null)
      setFormOpen(false)

      if (queued) {
        setToast(t('مفيش شبكة — البلاغ اتحفظ على جهازك وهيتصعّد أول ما الشبكة ترجع'))
        return
      }

      const payload = {
        title: `${t('تنبيه كارثة قريبة')} — ${t(chosenMeta.label)}`,
        body: `${myName}: ${t(chosenMeta.label)}${row.note ? ' — ' + row.note : ''} · ${t('نطاق {d}', { d: distT(row.radiusM) })}`,
        url: '#/disaster',
        sound: 'siren',
      }

      // المنطقة الأول: لو البلاغ جوه منطقة محددة، أعضاؤها هما اللي
      // بيوصلهم التنبيه الأول، وباقي الفريق بعد الموجة التانية.
      const hitArea = row.lat != null && row.lng != null ? areaOfCoords(areas, { lat: row.lat, lng: row.lng }) : null
      if (hitArea) {
        const res = await notifyAreaFirst({
          area: hitArea,
          members: team,
          excludeId: user?.id,
          wave1: {
            ...payload,
            body: `${payload.body} · ${t('أنت في منطقة {a}', { a: hitArea.name })}`,
          },
          wave2: {
            title: `${t('الموجة التانية')} — ${hitArea.name}`,
            body: t('كارثة في منطقة {a} — اتحرك.', { a: hitArea.name }),
            url: '#/disaster',
          },
          secondWaveSec: DEFAULT_SECOND_WAVE_S,
        })
        if (res.audienceCount > 0) {
          setToast(
            res.wave2Scheduled
              ? t('البلاغ وصل {n} عضو في {a} الأول — باقي الفريق بعد {t}', {
                  n: res.audienceCount,
                  a: hitArea.name,
                  t: `${Math.round(DEFAULT_SECOND_WAVE_S / 60)} ${t('دقيقة')}`,
                })
              : t('البلاغ وصل {n} عضو في {a} الأول — الموجة التانية محتاجة المسؤول', {
                  n: res.audienceCount,
                  a: hitArea.name,
                }),
          )
          return
        }
      }

      setToast(t('تم إرسال البلاغ — الفريق كله اتنبّه'))
      await notifyTeamPush({
        isManager,
        members: team,
        excludeId: user?.id,
        payload,
      }).catch(() => {})
    } catch {
      setErr(t('تعذر إرسال البلاغ — تأكد من الاتصال وجرّب تاني'))
    } finally {
      setBusy(false)
    }
  }

  async function endDisaster(d) {
    if (!d || closing) return
    if (!window.confirm(t('تقفل البلاغ؟ مش هيظهر كخطر نشط عند الفريق.'))) return
    setErr('')
    setClosing(d.id)
    try {
      await clearDisaster(d, user, myName)
      setToast(t('تم إغلاق البلاغ'))
      triggerPsychSupport({ context: 'alert', label: t(typeOf(d.type).label) })
    } catch {
      setErr(t('تعذر إغلاق البلاغ — مسموح للمسؤول أو صاحب البلاغ فقط'))
    } finally {
      setClosing(null)
    }
  }

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-4xl mx-auto w-full px-4 md:px-8 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-white">
              {t('رصد الكوارث القريبة')}
            </h1>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              {t('أول ما كارثة تتسجل حواليك، التطبيق بيحدد بعدك عنها ويبلّغ الفريق كله — من غير استدعاء.')}
            </p>
          </div>
          {live.length > 0 && (
            <span className="shrink-0 mt-1 text-[11px] font-bold text-primary bg-primary/10 border border-primary/30 rounded-full px-3 py-1.5 flex items-center gap-1.5">
              <Siren className="w-3.5 h-3.5" />
              {t('{n} نشطة', { n: live.length })}
            </span>
          )}
        </header>

        {/* الموقع: بيتحدد تلقائي */}
        <section className="mt-4 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 flex items-start gap-3">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
            {locState === 'locating' ? (
              <Radar className="w-5 h-5 text-primary animate-pulse" />
            ) : locState === 'found' ? (
              <LocateFixed className="w-5 h-5 text-emerald-300" />
            ) : (
              <MapPin className="w-5 h-5 text-amber-300" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              {locState === 'locating'
                ? t('بحدد موقعك تلقائيًا…')
                : locState === 'found'
                  ? t('موقعك اتحدد تلقائيًا')
                  : t('مش قادر أحدد موقعك')}
            </p>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              {locState === 'found'
                ? `${
                    accuracy != null
                      ? t('دقة ±{n} م', { n: num(Math.round(accuracy)) })
                      : t('الموقع متسجل')
                  } · ${t('على الجهاز ده')}`
                : locState === 'denied'
                  ? t('من غير إذن الموقع ما نقدرش نقول تبعد قد إيه عن أي كارثة. اسمح للموقع من المتصفح.')
                  : t('ثانية واحدة — GPS بيقرأ نقطتك.')}
            </p>
            {locState === 'found' && pos && (
              <p dir="ltr" className="text-[11px] text-gray-300 tabular-nums mt-1 truncate text-start">
                {coordsOf(pos.lat, pos.lng)}
              </p>
            )}
            {mineInside && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-red-300 bg-red-500/15 border border-red-400/40 rounded-full px-2.5 py-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                {t('أنت جوه نطاق خطر {t}', { t: t(typeOf(mineInside.d.type).label) })}
              </p>
            )}
          </div>
          <button
            onClick={locate}
            disabled={locState === 'locating'}
            className="shrink-0 h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.97] transition disabled:opacity-60"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            {t('حدّد')}
          </button>
        </section>

        {/* البلاغ */}
        <section className="mt-3">
          {!formOpen ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setFormOpen(true)}
                className="rounded-3xl bg-gradient-to-b from-red-500/25 to-red-700/10 border border-red-400/40 p-4 flex items-center gap-3 text-start active:scale-[0.99] transition"
              >
                <span className="w-12 h-12 shrink-0 rounded-2xl bg-red-500/25 border border-red-400/50 grid place-items-center relative ring-pulse">
                  <Radar className="w-6 h-6 text-white" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-base text-white">
                    {t('أبلغ عن كارثة')}
                  </span>
                  <span className="block text-[11px] text-red-100/70 mt-1 leading-relaxed">
                    {t('الموقع بيتحدد تلقائي والتنبيه بيوصل الفريق كله في لحظتها.')}
                  </span>
                </span>
              </button>

              <button
                onClick={() => navigate('/map')}
                className="rounded-3xl bg-white/[0.04] border border-white/10 p-4 flex items-center gap-3 text-start active:scale-[0.99] transition hover:bg-white/[0.07]"
              >
                <span className="w-12 h-12 shrink-0 rounded-2xl bg-sky-500/15 border border-sky-400/30 grid place-items-center">
                  <MapPin className="w-6 h-6 text-sky-300" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-base text-white">
                    {t('شوفها على الخريطة')}
                  </span>
                  <span className="block text-[11px] text-gray-400 mt-1 leading-relaxed">
                    {t('مواقع الكوارث النشطة ظاهرة على خريطة الفريق.')}
                  </span>
                </span>
              </button>
            </div>
          ) : (
            <div className="rounded-3xl bg-white/[0.05] border border-primary/30 p-4 rise">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">{t('بلاغ كارثة قريبة منك')}</p>
                  <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                    {t('الموقع بيتحدد تلقائي وقت الإرسال — مش محتاج تكتب عنوان.')}
                  </p>
                </div>
                <button
                  onClick={() => setFormOpen(false)}
                  className="shrink-0 w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 grid place-items-center text-gray-400"
                  aria-label={t('إلغاء')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-gray-400 mt-3 mb-1.5 font-semibold">
                {t('نوع الكارثة')}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DISASTER_TYPES.map((type) => {
                  const on = dtype === type.key
                  return (
                    <button
                      key={type.key}
                      onClick={() => {
                        setDtype(type.key)
                        setRadius(null)
                      }}
                      className={`h-11 px-2 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 transition active:scale-[0.98] ${
                        on
                          ? 'bg-white text-gray-900 border-white'
                          : 'bg-white/[0.06] border-white/10 text-gray-300 hover:bg-white/[0.1]'
                      }`}
                    >
                      <DisasterIcon type={type.key} className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t(type.label)}</span>
                    </button>
                  )
                })}
              </div>

              <p className="text-[11px] text-gray-400 mt-4 mb-1.5 font-semibold">
                {t('درجة الخطر')}
              </p>
              <div className="flex flex-wrap gap-2">
                {SEVERITIES.map((s) => {
                  const on = severity === s.key
                  return (
                    <button
                      key={s.key}
                      onClick={() => setSeverity(s.key)}
                      className={`h-9 px-3 rounded-xl border text-[11px] font-semibold transition ${
                        on
                          ? `${SEV_STYLE[s.key]} border-current`
                          : 'bg-white/[0.05] border-white/10 text-gray-400'
                      }`}
                    >
                      {t(s.label)}
                    </button>
                  )
                })}
              </div>

              <p className="text-[11px] text-gray-400 mt-4 mb-1.5 font-semibold">
                {t('نطاق الخطر')}{' '}
                <span className="text-gray-500 font-normal">
                  · {t('اللي جواه بيوصله تنبيه')}
                </span>
              </p>
              <div className="flex flex-wrap gap-2">
                {RADIUS_CHOICES.map((r) => {
                  const on = chosenRadius === r
                  return (
                    <button
                      key={r}
                      onClick={() => setRadius(r)}
                      className={`h-9 px-3 rounded-xl border text-[11px] font-semibold tabular-nums transition ${
                        on
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white/[0.05] border-white/10 text-gray-400'
                      }`}
                    >
                      {distT(r)}
                    </button>
                  )
                })}
              </div>

              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t('تفاصيل إضافية (اختياري) — مثلًا: دخان كثيف قرب المدخل')}
                className="mt-4 w-full h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
              />

              <div className="flex gap-2 mt-4">
                <button
                  onClick={submit}
                  disabled={busy}
                  className="flex-1 h-12 rounded-2xl bg-primary text-white font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  {busy ? t('جاري الإرسال…') : t('أرسل التنبيه للجميع')}
                </button>
                <button
                  onClick={() => setFormOpen(false)}
                  className="w-24 h-12 rounded-2xl bg-white/[0.07] border border-white/10 text-gray-300 text-sm font-semibold"
                >
                  {t('إلغاء')}
                </button>
              </div>
            </div>
          )}
          {err && <p className="mt-3 text-xs text-primary text-center">{err}</p>}
          {toast && <p className="mt-3 text-xs text-emerald-400 text-center">{toast}</p>}
        </section>

        {/* الكوارث النشطة */}
        <section className="mt-8">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Radar className="w-4 h-4 text-primary" />
            {t('كوارث نشطة حواليك')}
          </h2>

          {loading ? (
            <div className="flex items-center gap-2 text-gray-500 text-xs py-6 justify-center">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري التحميل…')}
            </div>
          ) : cards.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-7 text-center">
              <ShieldAlert className="w-7 h-7 text-emerald-400/70 mx-auto mb-2" />
              <p className="text-xs text-gray-400">{t('مفيش كوارث مسجلة حواليك دلوقتي.')}</p>
              <p className="text-[10px] text-gray-600 mt-1">
                {t('لو شفت حاجة، التبليغ بياخد ثانية — والموقع بيتحدد لوحده.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {cards.map(({ d, dist, inside, insideCount }) => {
                const meta = typeOf(d.type)
                const sev = severityOf(d.severity)
                const r = radiusOf(d)
                const canClose = isManager || d.byId === user?.id
                return (
                  <div
                    key={d.id}
                    className={`rounded-3xl border p-4 rise ${
                      inside
                        ? 'bg-red-500/10 border-red-400/40'
                        : 'bg-white/[0.04] border-white/10'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-11 h-11 shrink-0 rounded-2xl grid place-items-center border ${
                          inside
                            ? 'bg-red-500/20 border-red-400/50 text-white'
                            : 'bg-white/[0.06] border-white/10 text-gray-200'
                        }`}
                      >
                        <DisasterIcon type={d.type} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-display text-base text-white truncate">
                            {t(meta.label)}
                          </p>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${SEV_STYLE[sev.key] || SEV_STYLE.medium}`}
                          >
                            {t(sev.label)}
                          </span>
                        </div>

                        <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-x-2 gap-y-1 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeAgoT(d.createdAt)} · {clockT(d.createdAt)}
                          </span>
                          {d.byName && (
                            <span className="text-gray-500">· {t('بلّغ: {n}', { n: d.byName })}</span>
                          )}
                        </p>

                        {d.note && (
                          <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">{d.note}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-2 mt-2.5">
                          {dist != null && (
                            <span
                              className={`text-[11px] font-bold px-2.5 py-1 rounded-full border tabular-nums ${
                                inside
                                  ? 'bg-red-500/20 border-red-400/50 text-red-200'
                                  : 'bg-white/[0.06] border-white/10 text-gray-300'
                              }`}
                            >
                              {t('على بعد {d}', { d: distT(dist) })}
                            </span>
                          )}
                          <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/10 text-gray-400">
                            {t('نطاق {d}', { d: distT(r) })}
                          </span>
                          {insideCount > 0 && (
                            <span className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center gap-1">
                              <Users2 className="w-3 h-3" />
                              {t('{n} عضو جوه النطاق', { n: insideCount })}
                            </span>
                          )}
                        </div>

                        {inside && (
                          <p className="mt-2 text-[11px] font-bold text-red-200 flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {t('أنت جوه نطاق الخطر — ابعد واتبع تعليمات السلامة.')}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2 mt-3">
                          {typeof d.lat === 'number' && typeof d.lng === 'number' && (
                            <>
                              <button
                                onClick={() => navigate(`/map?disaster=${d.id}`)}
                                className="h-9 px-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition"
                              >
                                <MapPin className="w-3.5 h-3.5" />
                                {t('افتح على الخريطة')}
                              </button>
                              <button
                                onClick={() => navigate(`/map?disaster=${d.id}&nearby=hospital`)}
                                className="h-9 px-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition"
                              >
                                <HeartPulse className="w-3.5 h-3.5" />
                                {t('أقرب مستشفى')}
                              </button>
                            </>
                          )}
                          {canClose && (
                            <button
                              onClick={() => endDisaster(d)}
                              disabled={closing === d.id}
                              className="h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition disabled:opacity-60"
                            >
                              {closing === d.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                              {t('أنهيت الخطر')}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* السجل */}
        <section className="mt-8">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-gray-400" />
            {t('سجل الكوارث')}
          </h2>
          {history.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-5 text-center">
              <p className="text-xs text-gray-500">{t('مفيش سجل بعد.')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {history.map((d) => {
                const meta = typeOf(d.type)
                const closed = d.status !== 'active'
                return (
                  <div
                    key={d.id}
                    className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5 flex items-center gap-3"
                  >
                    <DisasterIcon type={d.type} className="w-4 h-4 text-gray-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-gray-200 truncate">{t(meta.label)}</p>
                      <p className="text-[10px] text-gray-500">
                        {clockT(d.createdAt)} · {timeAgoT(d.createdAt)}
                        {d.byName ? ` · ${d.byName}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] px-2 py-1 rounded-full bg-white/[0.06] text-gray-400">
                      {closed ? t('اتقفل') : t('قفل تلقائي')}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* الحقيقة الكاملة عن الرصد — من غير ما نوعد بحاجة مش موجودة */}
        <section className="mt-6 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-gray-500/15 border border-white/10 grid place-items-center">
            <Info className="w-4 h-4 text-gray-300" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white">{t('إزاي الرصد بيشتغل')}</p>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              {t('التطبيق مش متصل بحساسات أو إنذارات رسمية — الرصد بيحصل لما عضو من الفريق يبلّغ. بعدها التطبيق بيحدد الموقع تلقائي، بيحسب بعد كل عضو عن الكارثة، وبيبلّغ اللي جوه النطاق على طول.')}
            </p>
            <p className="text-[10px] text-gray-600 mt-1.5 leading-relaxed">
              {t('البلاغ بيحتاج شبكة وقت الإرسال. التنبيه بيوصل حتى والتطبيق مقفول لو التنبيهات مفعّلة على الموبايل.')}
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
