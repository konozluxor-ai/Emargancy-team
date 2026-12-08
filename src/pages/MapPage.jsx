import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Radio,
  Users2,
  LocateFixed,
  Navigation,
  Copy,
  Check,
  Crosshair,
  MapPin,
  Building2,
} from 'lucide-react'
import MapView from '../components/MapView'
import MapBoundary from '../components/MapBoundary'
import NearbyServicesDrawer from '../components/NearbyServicesDrawer'
import { maps } from '../lib/maps'
import { db } from '../lib/db'
import { useLiveShared } from '../lib/useLive'
import { t, num, timeAgoT, distT } from '../i18n'
import {
  GROUP,
  activeMembers,
  hasLiveLocation,
  statusOf,
  displayNameOf,
} from '../teamStore'
import { liveDisasters, typeOf as disasterTypeOf, severityOf } from '../disasters'

// A location only has to be sent when it actually moved (or when it went quiet
// for a while) — 15-second writes from every phone used to hammer the database
// and re-render everyone's screen.
const MOVE_METERS = 30
const MAX_QUIET_MS = 90 * 1000

// The descent: Earth from space -> the member's own pin on the ground.
const FLIGHT_MS = 2600
const FLIGHT_START_ALT_KM = 14000

function coordsOf(lat, lng) {
  return `${Math.abs(lat).toFixed(5)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(5)}° ${
    lng >= 0 ? 'E' : 'W'
  }`
}

export default function MapPage({ user, members = [], isManager }) {
  const team = useMemo(() => activeMembers(members), [members])
  const mine = team.find((m) => m.id === user?.id)

  const [sharing, setSharing] = useState(false)
  const [err, setErr] = useState('')
  const [mapKey, setMapKey] = useState(0)
  const [myPos, setMyPos] = useState(
    typeof mine?.lat === 'number' && typeof mine?.lng === 'number' ? [mine.lat, mine.lng] : null,
  )
  const [accuracy, setAccuracy] = useState(null)
  const [viewCenter, setViewCenter] = useState(null)
  const [zoom, setZoom] = useState(13)
  const [flight, setFlight] = useState(null) // { progress } while descending
  const [copied, setCopied] = useState(false)
  const [locating, setLocating] = useState(false)
  const [dropped, setDropped] = useState(false)

  const lastSent = useRef({ lat: null, lng: null, at: 0 })
  const rafId = useRef(null)
  const flightTimer = useRef(null)

  const located = useMemo(
    () => team.filter((m) => hasLiveLocation(m, 60) && m.id !== user?.id),
    [team, user?.id],
  )

  // مواقع باقي الأعضاء على الخريطة للمسؤول والمساعد بس — أي عضو تاني
  // بيشوف موقعه هو، وبيشوف مكان الاستدعاء.
  const visibleLocated = useMemo(() => (isManager ? located : []), [located, isManager])
  const rosterList = useMemo(
    () => (isManager ? team : team.filter((m) => m.id === user?.id)),
    [team, isManager, user?.id],
  )

  // مكان الاستدعاء نفسه — بيظهر لكل الفريق عشان الكل يتوجه للموقع.
  const { data: alerts, loading: alertsLoading } = useLiveShared('alerts', { limit: 12, order: '-createdAt' })
  const activeAlerts = useMemo(
    () =>
      (alerts || []).filter(
        (a) =>
          a &&
          a.status === 'active' &&
          typeof a.lat === 'number' &&
          typeof a.lng === 'number' &&
          (!a.kind || a.kind === 'sos'),
      ),
    [alerts],
  )

  // الكوارث النشطة — بتظهر على الخريطة لكل الفريق زي مكان الاستدعاء.
  const { data: disasters, loading: disastersLoading } = useLiveShared('disasters', { limit: 20, order: '-createdAt' })
  const activeDisasters = useMemo(
    () =>
      liveDisasters(disasters || []).filter(
        (d) => typeof d.lat === 'number' && typeof d.lng === 'number',
      ),
    [disasters],
  )

  const [searchParams] = useSearchParams()
  const focusAlertId = searchParams.get('alert')
  const focusMemberId = searchParams.get('member')
  const focusDisasterId = searchParams.get('disaster')
  const nearbyParam = searchParams.get('nearby')
  const [nearbyOpen, setNearbyOpen] = useState(!!nearbyParam)
  const focusedRef = useRef('')

  useEffect(() => {
    if (nearbyParam) setNearbyOpen(true)
  }, [nearbyParam])
  // Frame the map ONCE. Re-centring on every position update made panning and
  // zooming impossible — now it moves only when the user taps the locate button.
  useEffect(() => {
    if (viewCenter) return
    if (myPos) {
      setViewCenter([myPos[0], myPos[1]])
      return
    }
    if (located[0]) {
      setViewCenter([located[0].lat, located[0].lng])
      return
    }
    setViewCenter([30.0444, 31.2357])
  }, [myPos, located, viewCenter])

  useEffect(
    () => () => {
      if (rafId.current) cancelAnimationFrame(rafId.current)
      if (flightTimer.current) clearTimeout(flightTimer.current)
    },
    [],
  )

  const pushPosition = async (lat, lng) => {
    try {
      await db.upsertShared(
        'members',
        { name: mine?.name || displayNameOf(user), lat, lng, updatedAt: new Date().toISOString() },
        user.id,
        { groupId: GROUP, visibleTo: 'group' },
      )
    } catch {
      /* a dropped position is retried on the next tick */
    }
  }

  // Cinematic descent: the globe fills the screen, then the map is revealed at
  // the member's exact spot with a pin on it.
  const runFlight = (lat, lng) => {
    if (rafId.current) cancelAnimationFrame(rafId.current)
    if (flightTimer.current) clearTimeout(flightTimer.current)
    setDropped(false)
    setViewCenter([lat, lng])
    setZoom(15)
    setFlight({ progress: 0 })
    const start = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - start) / FLIGHT_MS)
      setFlight({ progress: p })
      if (p < 1) {
        rafId.current = requestAnimationFrame(step)
      } else {
        flightTimer.current = setTimeout(() => {
          setFlight(null)
          setDropped(true)
        }, 240)
      }
    }
    rafId.current = requestAnimationFrame(step)
  }

  const locateAndFly = async () => {
    setErr('')
    setLocating(true)
    try {
      const pos = await maps.getCurrentLocation()
      const lat = pos.lat
      const lng = pos.lng
      setMyPos([lat, lng])
      setAccuracy(typeof pos.accuracy === 'number' ? pos.accuracy : null)
      lastSent.current = { lat, lng, at: Date.now() }
      pushPosition(lat, lng)
      setSharing(true)
      runFlight(lat, lng)
    } catch {
      setErr(t('لازم تسمح للتطبيق بالوصول لموقعك عشان الفريق يشوفك'))
      setSharing(false)
    } finally {
      setLocating(false)
    }
  }

  useEffect(() => {
    if (!sharing) return undefined
    let stopped = false
    let watcher = null

    const maybeSend = (lat, lng, force) => {
      const last = lastSent.current
      const moved =
        last.lat == null ? Infinity : maps.distance(last.lat, last.lng, lat, lng)
      const quiet = Date.now() - last.at
      if (force || moved >= MOVE_METERS || quiet > MAX_QUIET_MS) {
        lastSent.current = { lat, lng, at: Date.now() }
        pushPosition(lat, lng)
      }
    }

    const start = async () => {
      try {
        const pos = await maps.getCurrentLocation()
        if (stopped) return
        setErr('')
        setMyPos([pos.lat, pos.lng])
        if (typeof pos.accuracy === 'number') setAccuracy(pos.accuracy)
        maybeSend(pos.lat, pos.lng, true)
        watcher = maps.watchLocation((p) => {
          if (stopped) return
          setMyPos([p.lat, p.lng])
          if (typeof p.accuracy === 'number') setAccuracy(p.accuracy)
          maybeSend(p.lat, p.lng, false)
        })
      } catch {
        if (stopped) return
        setErr(t('لازم تسمح للتطبيق بالوصول لموقعك عشان الفريق يشوفك'))
        setSharing(false)
      }
    }
    start()

    // A slow heartbeat keeps «موقع مباشر» true for a member standing still.
    const beat = setInterval(() => {
      const last = lastSent.current
      if (last.lat != null && Date.now() - last.at > MAX_QUIET_MS) {
        lastSent.current = { lat: last.lat, lng: last.lng, at: Date.now() }
        pushPosition(last.lat, last.lng)
      }
    }, 45 * 1000)

    return () => {
      stopped = true
      if (watcher && watcher.stop) watcher.stop()
      clearInterval(beat)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharing, user?.id])

  // فتح الخريطة على استدعاء بعينه (زرار «افتح الموقع على الخريطة»).
  useEffect(() => {
    if (!focusAlertId && !focusMemberId && !focusDisasterId) return
    const key = `${focusAlertId || ''}|${focusMemberId || ''}|${focusDisasterId || ''}`
    if (focusedRef.current === key) return
    if (focusDisasterId) {
      const d = activeDisasters.find((x) => x.id === focusDisasterId)
      if (d) {
        focusedRef.current = key
        runFlight(d.lat, d.lng)
      }
      return
    }
    if (focusAlertId) {
      const a = (alerts || []).find((x) => x.id === focusAlertId)
      if (a && typeof a.lat === 'number' && typeof a.lng === 'number') {
        focusedRef.current = key
        runFlight(a.lat, a.lng)
      }
      return
    }
    const hit = team.find((x) => x.id === focusMemberId)
    if (hit && hasLiveLocation(hit, 60)) {
      focusedRef.current = key
      runFlight(hit.lat, hit.lng)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusAlertId, focusMemberId, focusDisasterId, activeDisasters, alerts, team])

  const markers = useMemo(() => {
    const list = visibleLocated.map((m) => ({
      lat: m.lat,
      lng: m.lng,
      label: m.name || t('عضو'),
      popup: `${m.name || t('عضو')} — ${t(statusOf(m.status).label)}`,
    }))
    // مكان الاستدعاء — ظاهر لكل الفريق ومكتوب معاه مين اللي طلبه.
    activeAlerts.forEach((a) => {
      list.push({
        lat: a.lat,
        lng: a.lng,
        label: `${t('موقع الاستدعاء')} — ${a.byName || t('عضو')}`,
        popup: `${t('موقع الاستدعاء')}: ${a.byName || t('عضو')} — ${a.text || ''}`,
      })
    })
    // الكوارث النشطة — كل عضو بيشوفها على الخريطة مع نوعها ودرجة خطرها.
    activeDisasters.forEach((d) => {
      list.push({
        lat: d.lat,
        lng: d.lng,
        label: `${t('كارثة')}: ${t(disasterTypeOf(d.type).label)}`,
        popup: `${t(disasterTypeOf(d.type).label)} — ${t(severityOf(d.severity).label)}${
          d.note ? ' · ' + d.note : ''
        }${d.byName ? ' · ' + t('بلغ: {n}', { n: d.byName }) : ''}`,
      })
    })
    if (myPos && !flight) {
      list.push({
        lat: myPos[0],
        lng: myPos[1],
        label: t('موقعي'),
        popup: `${t('موقعي')} — ${coordsOf(myPos[0], myPos[1])}`,
      })
    }
    return list
  }, [visibleLocated, activeAlerts, activeDisasters, myPos, flight])

  const recenter = async () => {
    if (!myPos) {
      setErr(t('موقعك لسه مش متاح — فعّل «شارك موقعي» الأول'))
      return
    }
    // Re-run the descent so "take me to my spot" feels like the first time.
    runFlight(myPos[0], myPos[1])
    try {
      const pos = await maps.getCurrentLocation()
      setMyPos([pos.lat, pos.lng])
      setAccuracy(typeof pos.accuracy === 'number' ? pos.accuracy : accuracy)
    } catch {
      /* keep the last known spot */
    }
  }

  const copyCoords = async () => {
    if (!myPos) return
    const text = `${myPos[0].toFixed(5)}, ${myPos[1].toFixed(5)}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setErr(t('المتصفح منع النسخ — اكتب الرقم بإيدك'))
    }
  }

  const altitude = flight
    ? Math.round(Math.pow(1 - flight.progress, 2.2) * FLIGHT_START_ALT_KM)
    : 0
  const globeScale = flight ? 0.55 + Math.pow(flight.progress, 1.7) * 7.5 : 1
  const globeOpacity = flight ? Math.min(1, Math.max(0, (1 - flight.progress) * 2.4)) : 0

  return (
    <div className="h-full flex flex-col app-surface">
      <header className="shrink-0 px-4 md:px-8 pt-4 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl md:text-3xl text-white">{t('الخريطة المباشرة')}</h1>
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
              <Users2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {t('{a} عضو بموقع مباشر · {b} في الفريق', {
                  a: (isManager ? located.length : 0) + (myPos ? 1 : 0),
                  b: team.length,
                })}
              </span>
            </p>
          </div>
          <div className="shrink-0 flex flex-wrap items-center justify-end gap-2 max-w-full">
            <button
              onClick={() => setNearbyOpen(true)}
              className="h-11 px-3 rounded-2xl bg-sky-500/15 border border-sky-400/35 text-sky-200 text-xs font-semibold flex items-center gap-1.5 active:scale-[0.98] transition hover:bg-sky-500/25"
              aria-label={t('خدمات قريبة')}
            >
              <Building2 className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="sm:hidden">{t('خدمات')}</span>
              <span className="hidden sm:inline">{t('خدمات قريبة')}</span>
            </button>
            <button
              onClick={recenter}
              className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/10 grid place-items-center text-gray-300 active:scale-95 transition hover:bg-white/10"
              aria-label={t('رجّعني لموقعي')}
            >
              <Navigation className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                if (sharing) {
                  setSharing(false)
                  return
                }
                locateAndFly()
              }}
              disabled={locating}
              className={`h-11 px-4 rounded-2xl text-xs font-semibold flex items-center gap-2 border transition active:scale-[0.98] disabled:opacity-60 ${
                sharing
                  ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                  : 'bg-white/[0.06] border-white/10 text-gray-300'
              }`}
            >
              {sharing ? (
                <Radio className="w-4 h-4 blink-dot" />
              ) : (
                <LocateFixed className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
              )}
              {locating
                ? t('بحدد موقعك…')
                : sharing
                  ? t('بشارك موقعي')
                  : t('شارك موقعي')}
            </button>
          </div>
        </div>

        {/* The location number box, straight above the map */}
        {myPos && (
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur px-3 py-2 flex items-center gap-3 rise">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
              <Crosshair className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] text-gray-400 flex items-center gap-1.5">
                {t('رقم الموقع')}
                {dropped && <span className="text-emerald-400">{t('· تم تحديد نقطتك')}</span>}
              </p>
              <p
                dir="ltr"
                className="text-sm font-semibold text-white tabular-nums truncate text-end"
              >
                {coordsOf(myPos[0], myPos[1])}
              </p>
            </div>
            <div className="shrink-0 text-start">
              <p className="text-[10px] text-gray-500">
                {accuracy != null
                  ? t('دقة ±{n} م', { n: num(Math.round(accuracy)) })
                  : t('دقة غير معروفة')}
              </p>
              <button
                onClick={copyCoords}
                className="mt-1 h-7 px-2 rounded-lg bg-white/[0.07] border border-white/10 text-[10px] text-gray-300 flex items-center gap-1 active:scale-95 transition"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copied ? t('اتنسخ') : t('نسخ')}
              </button>
            </div>
          </div>
        )}

        {err && <p className="mt-2 text-xs text-primary">{err}</p>}
      </header>

      {/* One scroller-free container: the map takes every free pixel and the
          member strip floats over its bottom edge (it used to stack under the
          map with its own padding, which shrank the map to half a phone). */}
      <div className="flex-1 min-h-0 relative px-3 md:px-8 pb-[calc(5.4rem+env(safe-area-inset-bottom))] md:pb-4">
        <div className="h-full w-full rounded-3xl overflow-hidden border border-white/10 bg-black/40 relative">
          <MapBoundary key={mapKey} onRetry={() => setMapKey((k) => k + 1)}>
            <MapView
              center={viewCenter || [30.0444, 31.2357]}
              zoom={zoom}
              markers={markers}
              className="h-full w-full"
              style={{ width: '100%', height: '100%' }}
            />
          </MapBoundary>

          {/* The descent from space over the map */}
          {flight && (
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ opacity: flight.progress > 0.85 ? 1 - (flight.progress - 0.85) / 0.15 : 1 }}
            >
              <div className="absolute inset-0 space-sky" />
              <div
                className="absolute left-1/2 top-1/2 rounded-full earth-globe"
                style={{
                  width: '62%',
                  paddingBottom: '62%',
                  transform: `translate(-50%, -50%) scale(${globeScale})`,
                  opacity: globeOpacity,
                  transition: 'opacity 120ms linear',
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 to-transparent">
                <p className="text-[11px] text-gray-300 text-center tabular-nums">
                  {flight.progress < 0.15
                    ? t('من الفضاء… بنقرب على موقعك')
                    : flight.progress < 0.55
                      ? t('الغلاف الجوي · ارتفاع {n} كم', { n: num(altitude) })
                      : flight.progress < 0.9
                        ? t('بنهبط على موقعك · {n} كم', { n: num(altitude) })
                        : t('لمسنا الأرض — بنحدد نقطتك')}
                </p>
                <div className="mt-2 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-primary transition-[width] duration-100"
                    style={{ width: `${Math.round(flight.progress * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="md:hidden absolute inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))]">
          {!isManager && (
            <div className="mb-2 rounded-2xl bg-black/75 backdrop-blur px-3 py-2 text-center">
              <p className="text-[11px] text-gray-300 leading-relaxed">
                {t('مواقع الأعضاء بتظهر على الخريطة للمسؤول والمساعد بس — انت بتشوف موقعك.')}
              </p>
            </div>
          )}
          {isManager && visibleLocated.length === 0 && (
            <div className="mb-2 rounded-2xl bg-black/75 backdrop-blur px-3 py-2 text-center">
              <p className="text-[11px] text-gray-300 leading-relaxed">
                {t('مفيش مواقع ظاهرة — كل عضو يفعّل «شارك موقعي» من الخريطة.')}
              </p>
            </div>
          )}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {rosterList.slice(0, 12).map((m) => {
              const st = statusOf(m.status)
              const dist =
                myPos && typeof m.lat === 'number'
                  ? maps.distance(myPos[0], myPos[1], m.lat, m.lng)
                  : null
              const live = hasLiveLocation(m, 60)
              return (
                <div
                  key={m.id}
                  className="shrink-0 rounded-2xl bg-black/75 backdrop-blur border border-white/10 px-3 py-2 min-w-[9.5rem]"
                >
                  <div className="flex items-center gap-1.5">
                    {m.photo ? (
                      <img
                        src={m.photo}
                        alt={m.name || t('عضو')}
                        className="w-5 h-5 rounded-full object-cover border border-white/20 shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : null}
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                    <p className="text-xs font-semibold text-white truncate max-w-[7rem]">
                      {m.id === user?.id ? t('أنا') : m.name || t('عضو')}
                    </p>
                    {live && (
                      <MapPin
                        className="w-3 h-3 text-emerald-400 shrink-0"
                        aria-label={t('على الخريطة')}
                      />
                    )}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 truncate">
                    {live
                      ? `${t('موقع مباشر')}${dist != null ? ' · ' + distT(dist) : ''}`
                      : timeAgoT(m.updatedAt) || t('بدون موقع')}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Desktop: the same roster beside the map instead of over it */}
        <div className="hidden md:block absolute top-4 end-4 w-56 max-h-[70%] overflow-y-auto rounded-2xl bg-black/75 backdrop-blur border border-white/10 p-2">
          <p className="text-[10px] text-gray-400 px-1 pb-1">{t('أعضاء الفريق')}</p>
          {rosterList.map((m) => {
            const st = statusOf(m.status)
            const dist =
              myPos && typeof m.lat === 'number'
                ? maps.distance(myPos[0], myPos[1], m.lat, m.lng)
                : null
            const live = hasLiveLocation(m, 60)
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  if (!live) return
                  setViewCenter([m.lat, m.lng])
                  setZoom(15)
                }}
                className={`w-full text-start rounded-xl px-2 py-1.5 ${
                  live ? 'hover:bg-white/[0.06]' : 'cursor-default'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {m.photo ? (
                    <img
                      src={m.photo}
                      alt={m.name || t('عضو')}
                      className="w-5 h-5 rounded-full object-cover border border-white/20 shrink-0"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  ) : null}
                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                  <p className="text-[11px] font-semibold text-white truncate">
                    {m.id === user?.id ? t('أنا') : m.name || t('عضو')}
                  </p>
                  {live && (
                    <MapPin className="w-3 h-3 text-emerald-400 shrink-0" aria-label={t('على الخريطة')} />
                  )}
                </div>
                <p className="text-[10px] text-gray-500">
                  {live ? `${t('مباشر')}${dist != null ? ' · ' + distT(dist) : ''}` : t('بدون موقع')}
                </p>
              </button>
            )
          })}
        </div>
      </div>

      <NearbyServicesDrawer
        open={nearbyOpen}
        onClose={() => setNearbyOpen(false)}
        myPos={myPos}
        activeAlerts={activeAlerts}
        activeDisasters={activeDisasters}
        alertsLoading={alertsLoading}
        disastersLoading={disastersLoading}
        focusAlertId={focusAlertId || ''}
        focusDisasterId={focusDisasterId || ''}
        initialCategory={nearbyParam && nearbyParam !== '1' ? nearbyParam : 'hospital'}
        autoRunOnOpen={!!nearbyParam}
      />
    </div>
  )
}
