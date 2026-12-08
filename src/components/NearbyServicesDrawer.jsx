import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Building2,
  ExternalLink,
  HeartPulse,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Pill,
  Search,
  Shield,
  Siren,
  Tent,
  X,
} from 'lucide-react'
import { maps } from '../lib/maps'
import { searchNearbyEmergencyServices } from '../lib/nearbyPlaces'
import { getLang, t } from '../i18n'

const CATEGORIES = [
  { key: 'hospital', label: 'مستشفيات وطوارئ', Icon: HeartPulse },
  { key: 'pharmacy', label: 'صيدليات', Icon: Pill },
  { key: 'police_civil', label: 'دفاع مدني وشرطة', Icon: Shield },
  { key: 'shelter', label: 'ملاجئ ونقاط آمنة', Icon: Tent },
]

function renderInlineBold(line) {
  const parts = String(line || '').split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <span key={idx}>{part}</span>
  })
}

function FormattedSummary({ text }) {
  const lines = useMemo(
    () =>
      String(text || '')
        .split(/\r?\n/)
        .map((l) => l.trimEnd()),
    [text],
  )
  if (!text) return null
  return (
    <div className="space-y-1.5 text-xs text-gray-200 leading-relaxed">
      {lines.map((raw, i) => {
        const line = raw.trim()
        if (!line) return <div key={i} className="h-1" />
        if (/^#{1,4}\s+/.test(line)) {
          return (
            <p key={i} className="text-xs font-bold text-white pt-1">
              {renderInlineBold(line.replace(/^#{1,4}\s+/, ''))}
            </p>
          )
        }
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
              <p className="flex-1">{renderInlineBold(line.replace(/^[-*•]\s+/, ''))}</p>
            </div>
          )
        }
        return <p key={i}>{renderInlineBold(line)}</p>
      })}
    </div>
  )
}

export default function NearbyServicesDrawer({
  open,
  onClose,
  myPos,
  activeAlerts = [],
  activeDisasters = [],
  alertsLoading = false,
  disastersLoading = false,
  focusAlertId = '',
  focusDisasterId = '',
  initialCategory = 'hospital',
  autoRunOnOpen = false,
}) {
  const focusedAlert = useMemo(() => {
    if (focusAlertId) {
      return activeAlerts.find((a) => a.id === focusAlertId) || null
    }
    return activeAlerts.find((a) => typeof a.lat === 'number' && typeof a.lng === 'number') || null
  }, [activeAlerts, focusAlertId])

  const focusedDisaster = useMemo(() => {
    if (focusDisasterId) {
      return activeDisasters.find((d) => d.id === focusDisasterId) || null
    }
    return activeDisasters.find((d) => typeof d.lat === 'number' && typeof d.lng === 'number') || null
  }, [activeDisasters, focusDisasterId])

  const waitingForFocus =
    (Boolean(focusDisasterId) && !focusedDisaster && disastersLoading) ||
    (Boolean(focusAlertId) && !focusedAlert && alertsLoading)

  const [source, setSource] = useState(() => {
    if (focusDisasterId && focusedDisaster) return 'disaster'
    if (focusAlertId && focusedAlert) return 'alert'
    if (myPos) return 'me'
    if (focusedAlert) return 'alert'
    if (focusedDisaster) return 'disaster'
    return 'me'
  })

  const [category, setCategory] = useState(initialCategory || 'hospital')
  const [customQuery, setCustomQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [result, setResult] = useState(null)
  const [resolvedPos, setResolvedPos] = useState(null)
  const didAutoRun = useRef(false)
  const userPickedSource = useRef(false)

  useEffect(() => {
    if (!open) {
      didAutoRun.current = false
      userPickedSource.current = false
      return
    }
    if (!userPickedSource.current) {
      if (focusDisasterId && focusedDisaster) setSource('disaster')
      else if (focusAlertId && focusedAlert) setSource('alert')
      else if (!focusDisasterId && !focusAlertId && !myPos) {
        if (focusedAlert) setSource('alert')
        else if (focusedDisaster) setSource('disaster')
      }
    }
    if (initialCategory) setCategory(initialCategory)
  }, [open, focusAlertId, focusDisasterId, focusedAlert, focusedDisaster, initialCategory, myPos])

  const getTargetCoords = useCallback(
    async (sourceOverride) => {
      const activeSource = sourceOverride || source
      if (activeSource === 'alert' && focusedAlert) {
        return { lat: focusedAlert.lat, lng: focusedAlert.lng }
      }
      if (activeSource === 'disaster' && focusedDisaster) {
        return { lat: focusedDisaster.lat, lng: focusedDisaster.lng }
      }
      if (myPos && typeof myPos[0] === 'number' && typeof myPos[1] === 'number') {
        return { lat: myPos[0], lng: myPos[1] }
      }
      const pos = await maps.getCurrentLocation()
      return { lat: pos.lat, lng: pos.lng }
    },
    [source, focusedAlert, focusedDisaster, myPos],
  )

  const runSearch = useCallback(
    async (catOverride, queryOverride, sourceOverride) => {
      const activeCat = catOverride || category
      const q = (queryOverride !== undefined ? queryOverride : customQuery).trim()
      if (activeCat === 'custom' && !q) {
        setErr(t('اكتب اسم الخدمة أو المكان المطلوب البحث عنه'))
        return
      }
      setBusy(true)
      setErr('')
      try {
        const coords = await getTargetCoords(sourceOverride)
        setResolvedPos(coords)
        const data = await searchNearbyEmergencyServices({
          lat: coords.lat,
          lng: coords.lng,
          category: activeCat,
          query: q,
          lang: getLang(),
        })
        setResult(data)
      } catch (e) {
        setErr(e instanceof Error ? e.message : t('تعذر البحث عن الخدمات القريبة'))
      } finally {
        setBusy(false)
      }
    },
    [category, customQuery, getTargetCoords],
  )

  useEffect(() => {
    if (!open || !autoRunOnOpen || didAutoRun.current || waitingForFocus) return
    const targetSource =
      focusDisasterId && focusedDisaster
        ? 'disaster'
        : focusAlertId && focusedAlert
          ? 'alert'
          : source
    if (targetSource !== source && !userPickedSource.current) {
      setSource(targetSource)
    }
    didAutoRun.current = true
    runSearch(initialCategory || 'hospital', '', targetSource)
  }, [
    open,
    autoRunOnOpen,
    waitingForFocus,
    focusDisasterId,
    focusedDisaster,
    focusAlertId,
    focusedAlert,
    source,
    initialCategory,
    runSearch,
  ])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-sm p-0 md:p-4">
      <div className="w-full md:max-w-xl max-h-[88vh] flex flex-col rounded-t-3xl md:rounded-3xl bg-[#101217] border border-white/15 shadow-2xl overflow-hidden rise">
        {/* Header */}
        <div className="shrink-0 px-4 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/35 grid place-items-center shrink-0">
              <Building2 className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base text-white truncate">
                {t('خدمات الطوارئ القريبة')}
              </h2>
              <p className="text-[10px] text-gray-400 truncate">
                {t('بحث مباشر عبر خرائط جوجل لأقرب المرافق والجهات المساندة')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('إلغاء')}
            className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-gray-300 active:scale-95 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3.5 space-y-4">
          {/* Reference coordinate picker */}
          <div>
            <p className="text-[11px] font-semibold text-gray-400 mb-2">{t('نقطة البحث')}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  userPickedSource.current = true
                  setErr('')
                  setSource('me')
                }}
                className={`h-8 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border transition ${
                  source === 'me'
                    ? 'bg-white text-gray-900 border-white'
                    : 'bg-white/[0.05] border-white/10 text-gray-300'
                }`}
              >
                <LocateFixed className="w-3.5 h-3.5" />
                {t('موقعي')}
              </button>
              {focusedAlert && (
                <button
                  type="button"
                  onClick={() => {
                    userPickedSource.current = true
                    setErr('')
                    setSource('alert')
                  }}
                  className={`h-8 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border transition ${
                    source === 'alert'
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white/[0.05] border-white/10 text-gray-300'
                  }`}
                >
                  <Siren className="w-3.5 h-3.5" />
                  {t('موقع الاستدعاء')}
                </button>
              )}
              {focusedDisaster && (
                <button
                  type="button"
                  onClick={() => {
                    userPickedSource.current = true
                    setErr('')
                    setSource('disaster')
                  }}
                  className={`h-8 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border transition ${
                    source === 'disaster'
                      ? 'bg-amber-500 text-black border-amber-400'
                      : 'bg-white/[0.05] border-white/10 text-gray-300'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {t('موقع الكارثة')}
                </button>
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <p className="text-[11px] font-semibold text-gray-400 mb-2">{t('اختر نوع الخدمة')}</p>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map(({ key, label, Icon }) => {
                const active = category === key
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setCategory(key)
                      runSearch(key, '')
                    }}
                    className={`h-11 px-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 transition active:scale-[0.98] disabled:opacity-60 ${
                      active
                        ? 'bg-primary/20 border-primary/50 text-white'
                        : 'bg-white/[0.04] border-white/10 text-gray-300 hover:bg-white/[0.08]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-primary' : 'text-gray-400'}`} />
                    <span className="truncate">{t(label)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Custom search */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setCategory('custom')
              runSearch('custom', customQuery)
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-500 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder={t('أو ابحث: مركز حروق، بنك دم، إسعاف…')}
                className="w-full h-10 rounded-xl bg-black/40 border border-white/10 ps-9 pe-3 text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold flex items-center gap-1.5 shrink-0 active:scale-95 transition disabled:opacity-60"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
              {t('بحث')}
            </button>
          </form>

          {/* Status / Error */}
          {(busy || (autoRunOnOpen && waitingForFocus)) && (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-6 flex flex-col items-center gap-2 text-center">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
              <p className="text-xs text-gray-300">{t('جاري البحث في خرائط جوجل حول الموقع…')}</p>
            </div>
          )}

          {err && !busy && !(autoRunOnOpen && waitingForFocus) && (
            <div className="rounded-2xl bg-red-500/10 border border-red-400/30 px-4 py-3 text-xs text-red-200 flex items-center justify-between gap-3">
              <span>{err}</span>
              <button
                type="button"
                onClick={() => runSearch()}
                className="shrink-0 h-8 px-3 rounded-xl bg-red-500/20 border border-red-400/40 text-white text-[11px] font-bold"
              >
                {t('جرّب تاني')}
              </button>
            </div>
          )}

          {/* Grounded Results */}
          {result && !busy && (
            <div className="space-y-3">
              {resolvedPos && (
                <p dir="ltr" className="text-[10px] text-gray-500 tabular-nums text-end">
                  {resolvedPos.lat.toFixed(5)}, {resolvedPos.lng.toFixed(5)}
                </p>
              )}

              {Array.isArray(result.places) && result.places.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-white">
                    {t('مواقع موثّقة على خرائط جوجل ({n})', { n: result.places.length })}
                  </p>
                  {result.places.map((place, idx) => (
                    <div
                      key={place.placeId || place.uri || idx}
                      className="rounded-2xl bg-white/[0.05] border border-white/10 p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white leading-snug">{place.title}</p>
                        </div>
                        {place.uri && (
                          <a
                            href={place.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 h-8 px-2.5 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-sky-500/25 transition"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {t('خرائط جوجل')}
                          </a>
                        )}
                      </div>

                      {Array.isArray(place.snippets) && place.snippets.length > 0 && (
                        <div className="space-y-1 border-t border-white/10 pt-2">
                          {place.snippets.slice(0, 2).map((s, sIdx) => (
                            <div key={sIdx} className="text-[11px] text-gray-400 leading-relaxed">
                              {s.text ? <p>“{s.text}”</p> : null}
                              {s.uri ? (
                                <a
                                  href={s.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-400 hover:underline inline-flex items-center gap-1 mt-0.5"
                                >
                                  <ExternalLink className="w-2.5 h-2.5" />
                                  {s.author || t('عرض التفاصيل')}
                                </a>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {result.text && (
                <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5">
                  <FormattedSummary text={result.text} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
