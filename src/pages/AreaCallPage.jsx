import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Loader2,
  MapPin,
  Plus,
  X,
  Siren,
  Users2,
  Trash2,
  Check,
  Crosshair,
  Info,
  ArrowRight,
  Radio,
  Clock,
} from 'lucide-react'
import { maps } from '../lib/maps'
import { useLiveShared } from '../lib/useLive'
import { t, distT, clockT, num } from '../i18n'
import { activeMembers, ALERT_TYPES, alertTypeOf } from '../teamStore'
import {
  AREA_RADII,
  DEFAULT_SECOND_WAVE_S,
  SECOND_WAVE_CHOICES,
  areaIdsOf,
  areaRadius,
  areaForMember,
  createArea,
  deleteArea,
  distToArea,
  membersInArea,
  fireAreaCall,
  setAreaMembers,
} from '../areas'

export default function AreaCallPage({ user, members = [], myName, isManager }) {
  const navigate = useNavigate()
  const { data: areaRows, loading } = useLiveShared('areas', { limit: 60, order: '-createdAt' })
  const team = useMemo(() => activeMembers(members), [members])
  const areas = useMemo(() => areaRows || [], [areaRows])
  const me = useMemo(() => team.find((m) => m.id === user?.id) || null, [team, user?.id])

  const [pos, setPos] = useState(null)
  const [locState, setLocState] = useState('locating')

  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [radius, setRadius] = useState(1000)
  const [saving, setSaving] = useState(false)

  const [callArea, setCallArea] = useState(null)
  const [callType, setCallType] = useState('other')
  const [callNote, setCallNote] = useState('')
  const [waveSec, setWaveSec] = useState(DEFAULT_SECOND_WAVE_S)
  const [busy, setBusy] = useState(false)

  const [pickArea, setPickArea] = useState(null)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')

  const locate = useCallback(async () => {
    setLocState('locating')
    try {
      const p = await maps.getCurrentLocation()
      setPos({ lat: p.lat, lng: p.lng })
      setLocState('found')
      return p
    } catch {
      setLocState('denied')
      return null
    }
  }, [])

  useEffect(() => {
    locate().catch(() => {})
  }, [locate])

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(''), 5200)
    return () => clearTimeout(id)
  }, [toast])

  const myArea = useMemo(() => {
    if (me) {
      const byMember = areaForMember(areas, me)
      if (byMember) return byMember
    }
    if (pos) return areaForMember(areas, { id: user?.id, lat: pos.lat, lng: pos.lng })
    return null
  }, [areas, me, pos, user?.id])

  const cards = useMemo(
    () =>
      areas.map((a) => {
        const inside = membersInArea(a, team)
        return {
          area: a,
          inside,
          dist: pos ? distToArea(a, pos) : null,
          mine: myArea?.id === a.id,
        }
      }),
    [areas, team, pos, myArea?.id],
  )

  async function saveArea() {
    if (saving) return
    setSaving(true)
    setErr('')
    try {
      let coords = pos
      if (!coords) {
        const p = await locate()
        coords = p ? { lat: p.lat, lng: p.lng } : null
      }
      if (!coords) {
        setErr(t('محتاجين موقعك عشان نحدد المنطقة — اسمح للموقع وجرّب تاني.'))
        return
      }
      await createArea({ by: user, byName: myName, name, coords, radiusM: radius })
      setName('')
      setAdding(false)
      setToast(t('اتحفظت المنطقة'))
    } catch {
      setErr(t('تعذر حفظ المنطقة — مسموح للمسؤول والمساعد فقط'))
    } finally {
      setSaving(false)
    }
  }

  async function removeArea(a) {
    if (!isManager) return
    if (!window.confirm(t('تحذف المنطقة؟ الاستدعاءات اللي اتبعتت مش هتتأثر.'))) return
    setErr('')
    try {
      await deleteArea(a.id)
      setToast(t('اتحذفت المنطقة'))
    } catch {
      setErr(t('تعذر حذف المنطقة — مسموح للمسؤول والمساعد فقط'))
    }
  }

  async function toggleMember(a, memberId) {
    const current = areaIdsOf(a)
    const next = current.includes(memberId)
      ? current.filter((x) => x !== memberId)
      : [...current, memberId]
    setErr('')
    try {
      await setAreaMembers(a, next)
    } catch {
      setErr(t('تعذر تحديث أعضاء المنطقة — مسموح للمسؤول والمساعد فقط'))
    }
  }

  async function sendCall() {
    if (busy || !callArea) return
    setBusy(true)
    setErr('')
    try {
      const typeMeta = alertTypeOf(callType)
      const text = callNote.trim() || t(typeMeta.label)
      const res = await fireAreaCall({
        user,
        myName,
        area: callArea,
        members: team,
        type: callType,
        text,
        secondWaveSec: waveSec,
        coords: pos,
        wave1Title: `${t('استدعاء خاص')} — ${callArea.name}`,
        wave1Body: `${myName}: ${text} · ${t('المنطقة الأول')}`,
        wave2Title: `${t('الموجة التانية')} — ${callArea.name}`,
        wave2Body: `${t('الاستدعاء امتد لباقي الفريق')} — ${callArea.name}`,
      })
      setCallArea(null)
      setCallNote('')
      if (res.wide) {
        setToast(t('مفيش أعضاء معروف مكانهم جوه النطاق — التنبيه اتبعت للفريق كله'))
      } else if (res.wave2Scheduled) {
        setToast(
          t('الاستدعاء وصل {n} عضو في {a} الأول — باقي الفريق بعد {t}', {
            n: res.audienceCount,
            a: callArea.name,
            t: `${Math.round(waveSec / 60)} ${t('دقيقة')}`,
          }),
        )
      } else {
        setToast(
          t('الاستدعاء وصل {n} عضو في {a}. الموجة التانية محتاجة المسؤول يشغّلها.', {
            n: res.audienceCount,
            a: callArea.name,
          }),
        )
      }
    } catch (e) {
      setErr(
        e && e.status
          ? t('تعذر إرسال الاستدعاء الخاص')
          : t('مفيش نت — الاستدعاء مش اتبعت دلوقتي، جرّب أول ما الشبكة ترجع.'),
      )
    } finally {
      setBusy(false)
    }
  }

  const canCall = (a) => isManager || myArea?.id === a.id

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-4xl mx-auto w-full px-4 md:px-8 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-white">{t('استدعاء خاص')}</h1>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              {t('استدعاء حسب المنطقة — اللي جوه المنطقة يوصلهم التنبيه الأول، وبعدها باقي الفريق.')}
            </p>
          </div>
          <button
            onClick={() => navigate('/alerts')}
            className="shrink-0 mt-1 h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            {t('رجوع')}
          </button>
        </header>

        {/* موقعي — المنطقة اللي أنا فيها */}
        <section className="mt-4 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 flex items-start gap-3">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
            {locState === 'locating' ? (
              <Crosshair className="w-5 h-5 text-primary animate-pulse" />
            ) : (
              <MapPin className={`w-5 h-5 ${locState === 'found' ? 'text-emerald-300' : 'text-amber-300'}`} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              {locState === 'locating'
                ? t('بحدد موقعك…')
                : myArea
                  ? t('أنت جوه {a}', { a: myArea.name })
                  : t('مش جوه أي منطقة محددة')}
            </p>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              {locState === 'denied'
                ? t('من غير إذن الموقع مش هنعرف تحدد منطقتك — اسمح للموقع من المتصفح.')
                : myArea
                  ? t('لو حصل خطر في المنطقة دي، أنت أول اللي هيوصله التنبيه.')
                  : t('المسؤول بيحدد المناطق — ومنطقتك بتتحسب من موقعك أو بتعيين منه.')}
            </p>
          </div>
          <button
            onClick={locate}
            disabled={locState === 'locating'}
            className="shrink-0 h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5 disabled:opacity-60"
          >
            <Crosshair className="w-3.5 h-3.5" />
            {t('حدّد')}
          </button>
        </section>

        {/* إضافة منطقة */}
        {isManager && (
          <section className="mt-3">
            {!adding ? (
              <button
                onClick={() => setAdding(true)}
                className="w-full rounded-2xl bg-white/[0.04] border border-dashed border-white/20 hover:border-primary/40 p-3.5 flex items-center gap-3 text-start active:scale-[0.99] transition"
              >
                <span className="w-10 h-10 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
                  <Plus className="w-4 h-4 text-primary" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold text-white">{t('أضف منطقة')}</span>
                  <span className="block text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                    {t('مركز المنطقة بيتسجل من موقعك دلوقتي — وانت تحدد اسمها ونطاقها.')}
                  </span>
                </span>
              </button>
            ) : (
              <div className="rounded-2xl bg-white/[0.05] border border-primary/30 p-4 rise">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-white">{t('منطقة جديدة')}</p>
                  <button
                    onClick={() => setAdding(false)}
                    className="shrink-0 w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 grid place-items-center text-gray-400"
                    aria-label={t('إلغاء')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('اسم المنطقة — مثال: وسط البلد')}
                  className="mt-3 w-full h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
                />
                <p className="text-[11px] text-gray-400 mt-3 mb-1.5 font-semibold">
                  {t('نطاق المنطقة')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {AREA_RADII.map((r) => (
                    <button
                      key={r}
                      onClick={() => setRadius(r)}
                      className={`h-9 px-3 rounded-xl border text-[11px] font-semibold tabular-nums transition ${
                        radius === r
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white/[0.05] border-white/10 text-gray-400'
                      }`}
                    >
                      {distT(r)}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={saveArea}
                    disabled={saving}
                    className="flex-1 h-11 rounded-2xl bg-primary text-white font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    {t('احفظ المنطقة')}
                  </button>
                  <button
                    onClick={() => setAdding(false)}
                    className="w-24 h-11 rounded-2xl bg-white/[0.07] border border-white/10 text-gray-300 text-sm font-semibold"
                  >
                    {t('إلغاء')}
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {err && <p className="mt-3 text-xs text-primary text-center">{err}</p>}
        {toast && <p className="mt-3 text-xs text-emerald-400 text-center">{toast}</p>}

        {/* المناطق */}
        <section className="mt-6">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Users2 className="w-4 h-4 text-primary" />
            {t('مناطق الفريق')}
            {areas.length > 0 && (
              <span className="text-[10px] font-semibold text-gray-500">({num(areas.length)})</span>
            )}
          </h2>

          {loading ? (
            <div className="flex items-center gap-2 text-gray-500 text-xs py-6 justify-center">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري التحميل…')}
            </div>
          ) : cards.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-7 text-center">
              <MapPin className="w-7 h-7 text-gray-500 mx-auto mb-2" />
              <p className="text-xs text-gray-400">{t('مفيش مناطق بعد.')}</p>
              <p className="text-[10px] text-gray-600 mt-1 leading-relaxed">
                {isManager
                  ? t('حدّد أول منطقة، وبعدها الاستدعاء الخاص هيوصل أعضاؤها الأول.')
                  : t('المسؤول لسه ما حددش مناطق — لحد ساعتها الاستدعاء بيوصل الفريق كله.')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {cards.map(({ area, inside, dist, mine }) => (
                <div
                  key={area.id}
                  className={`rounded-3xl border p-4 rise ${
                    mine ? 'bg-primary/10 border-primary/35' : 'bg-white/[0.04] border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-display text-base text-white truncate">{area.name}</p>
                        {mine && (
                          <span className="text-[10px] font-bold text-primary bg-primary/15 border border-primary/30 rounded-full px-2 py-0.5">
                            {t('منطقتك')}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1 flex items-center gap-2 flex-wrap">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {t('نطاق {d}', { d: distT(areaRadius(area)) })}
                        </span>
                        {dist != null && (
                          <span className="text-gray-500">
                            · {t('على بعد {d}', { d: distT(dist) })}
                          </span>
                        )}
                        {area.createdAt && (
                          <span className="text-gray-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {clockT(area.createdAt)}
                          </span>
                        )}
                      </p>
                    </div>
                    {isManager && (
                      <button
                        onClick={() => removeArea(area)}
                        className="shrink-0 w-9 h-9 rounded-xl bg-black/25 border border-white/10 grid place-items-center text-gray-400 hover:text-red-300"
                        aria-label={t('حذف المنطقة')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {inside.length === 0 ? (
                      <span className="text-[10px] text-gray-500">{t('مفيش عضو معروف مكانه جوه النطاق')}</span>
                    ) : (
                      inside.slice(0, 8).map((m) => (
                        <span
                          key={m.id}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-gray-300"
                        >
                          {m.name || t('عضو')}
                        </span>
                      ))
                    )}
                    {inside.length > 8 && (
                      <span className="text-[10px] text-gray-500">+{inside.length - 8}</span>
                    )}
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1.5">
                    {t('{n} عضو في المنطقة', { n: inside.length })}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {canCall(area) && (
                      <button
                        onClick={() => {
                          setCallArea(area)
                          setCallNote('')
                          setErr('')
                        }}
                        className="h-9 px-3 rounded-xl bg-primary text-white text-[11px] font-bold flex items-center gap-1.5 active:scale-[0.98] transition"
                      >
                        <Siren className="w-3.5 h-3.5" />
                        {t('استدعاء المنطقة')}
                      </button>
                    )}
                    {isManager && (
                      <button
                        onClick={() => setPickArea(pickArea?.id === area.id ? null : area)}
                        className="h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition"
                      >
                        <Users2 className="w-3.5 h-3.5" />
                        {t('حدّد الأعضاء')}
                      </button>
                    )}
                  </div>

                  {/* تعيين أعضاء المنطقة */}
                  {isManager && pickArea?.id === area.id && (
                    <div className="mt-3 rounded-2xl bg-black/25 border border-white/10 p-3">
                      <p className="text-[10px] text-gray-400 leading-relaxed mb-2">
                        {t('اللي بتعلّم عليه بيتحسب من أعضاء المنطقة حتى لو موقعه مش متسجل.')}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {team.map((m) => {
                          const on = areaIdsOf(area).includes(m.id)
                          return (
                            <button
                              key={m.id}
                              onClick={() => toggleMember(area, m.id)}
                              className={`text-[10px] px-2.5 py-1.5 rounded-full border transition ${
                                on
                                  ? 'bg-primary text-white border-primary font-bold'
                                  : 'bg-white/[0.06] border-white/10 text-gray-300'
                              }`}
                            >
                              {m.name || t('عضو')}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* إرسال الاستدعاء */}
                  {callArea?.id === area.id && (
                    <div className="mt-3 rounded-2xl bg-black/30 border border-primary/30 p-3 rise">
                      <p className="text-xs font-bold text-white">{t('استدعاء المنطقة دي؟')}</p>
                      <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                        {t('الموجة الأولى لأعضاء المنطقة، وبعدها باقي الفريق.')}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {ALERT_TYPES.map((ty) => (
                          <button
                            key={ty.key}
                            onClick={() => setCallType(ty.key)}
                            className={`text-[10px] px-2.5 py-1.5 rounded-full border transition ${
                              callType === ty.key
                                ? 'bg-white text-gray-900 border-white font-bold'
                                : 'bg-white/[0.06] border-white/10 text-gray-300'
                            }`}
                          >
                            {t(ty.label)}
                          </button>
                        ))}
                      </div>
                      <input
                        value={callNote}
                        onChange={(e) => setCallNote(e.target.value)}
                        placeholder={t('تفاصيل (اختياري)')}
                        className="mt-2.5 w-full h-10 rounded-xl bg-black/40 border border-white/10 px-3 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
                      />
                      <p className="text-[10px] text-gray-400 mt-2.5 mb-1 font-semibold">
                        {t('باقي الفريق يتنبّه بعد')}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {SECOND_WAVE_CHOICES.map((s) => (
                          <button
                            key={s}
                            onClick={() => setWaveSec(s)}
                            className={`text-[10px] px-2.5 py-1.5 rounded-full border tabular-nums transition ${
                              waveSec === s
                                ? 'bg-primary text-white border-primary font-bold'
                                : 'bg-white/[0.06] border-white/10 text-gray-300'
                            }`}
                          >
                            {Math.round(s / 60)} {t('دقيقة')}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={sendCall}
                          disabled={busy}
                          className="flex-1 h-10 rounded-xl bg-primary text-white text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Siren className="w-4 h-4" />
                          )}
                          {t('أرسل الاستدعاء الخاص')}
                        </button>
                        <button
                          onClick={() => setCallArea(null)}
                          className="w-20 h-10 rounded-xl bg-white/[0.07] border border-white/10 text-gray-300 text-[11px] font-semibold"
                        >
                          {t('إلغاء')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* الحقيقة الكاملة عن الموجات */}
        <section className="mt-6 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-sky-500/15 border border-sky-400/30 grid place-items-center">
            <Info className="w-4 h-4 text-sky-300" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white">{t('إزاي الموجات بتشتغل')}</p>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              {t('الموجة الأولى: إشعار لأعضاء المنطقة بس، والصفارة بتضرب عندهم. الموجة التانية مجدولة على السيرفر بعد الوقت اللي تختاره، فبتنطلق والتطبيق مقفول. لو الجدولة مش متاحة، المسؤول بيشغّلها من كارت الاستدعاء بزرار.')}
            </p>
            <p className="text-[10px] text-gray-600 mt-1.5 leading-relaxed">
              {t('عضو المنطقة بيتحدد بطريقة واحدة من اتنين: موقعه الحالي جوه نطاقها، أو تعيين يدوي من المسؤول.')}
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
