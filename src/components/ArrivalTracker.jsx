import { useEffect, useMemo, useState } from 'react'
import { Clock, MapPin, CheckCircle2, Hourglass, Timer } from 'lucide-react'
import { maps } from '../lib/maps'
import { t, durT, distT } from '../i18n'
import {
  AVG_SPEED_KMH,
  RESPONSE_STATES,
  activeMembers,
  etaMs,
  hasLiveLocation,
} from '../teamStore'

// ساعة تتحدّث كل ثانية — للعرض بس، مفيش أي قراءة بيانات فيها.
function useNow(active = true) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return undefined
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}

/**
 * عدّاد الوصول للاستدعاء: بيحسب الوقت المنقضي، ووقت استجابة كل عضو،
 * والوقت المتوقع لوصول باقي الأعضاء (من موقعهم لموقع الاستغاثة).
 */
export default function ArrivalTracker({ alert, responses = [], team = [], compact = false }) {
  const now = useNow(true)
  const members = useMemo(() => activeMembers(team), [team])

  const createdMs = new Date(alert?.createdAt || 0).getTime()
  const elapsed = createdMs ? now - createdMs : 0

  const hasCoords = typeof alert?.lat === 'number' && typeof alert?.lng === 'number'

  const rows = useMemo(() => {
    const list = members.map((m) => {
      const r = responses.find((x) => x.userId === m.id)
      const state = r?.state || null
      const respondedAfter =
        r && r.at && createdMs ? Math.max(0, new Date(r.at).getTime() - createdMs) : null
      let dist = null
      if (hasCoords && hasLiveLocation(m, 120)) {
        dist = maps.distance(m.lat, m.lng, alert.lat, alert.lng)
      }
      return {
        id: m.id,
        name: m.name || t('عضو'),
        state,
        respondedAfter,
        dist,
        responseAt: r && r.at ? new Date(r.at).getTime() : null,
        etaTotal: state === 'going' && dist != null ? etaMs(dist) : null,
      }
    })
    // اللي لسه ما ردّوش الأول، وبعدين اللي في الطريق، وآخرهم اللي وصلوا
    const order = { null: 0, going: 1, busy: 2, cannot: 2, arrived: 3 }
    return list.sort((a, b) => (order[String(a.state)] ?? 1) - (order[String(b.state)] ?? 1))
  }, [members, responses, alert?.lat, alert?.lng, createdMs, hasCoords])

  const waiting = rows.filter((r) => !r.state)
  const going = rows.filter((r) => r.state === 'going')
  const arrived = rows.filter((r) => r.state === 'arrived')

  // الوقت المتبقي بيتحسب لايحظيًا: الوقت الكلي المقدر ناقص اللي عدّ
  // من لحظة ما العضو كتب إنه في الطريق.
  const remainingOf = (r) => {
    if (r.etaTotal == null) return null
    const base = r.responseAt || createdMs || now
    return Math.max(0, r.etaTotal - (now - base))
  }
  const longestEta = going.reduce((max, r) => {
    const v = remainingOf(r)
    return v != null && v > max ? v : max
  }, 0)

  return (
    <div className="mt-3 rounded-2xl bg-black/25 border border-white/10 p-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="text-[11px] font-bold text-white flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5 text-primary" />
          {t('العداد:')} <span className="font-display text-sm text-primary">{durT(elapsed)}</span>
        </p>
        <p className="text-[10px] text-gray-400">
          {t('ردّ {a} من {b} · وصل {c}', { a: rows.length - waiting.length, b: rows.length, c: arrived.length })}
        </p>
      </div>

      {!compact && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-[10px] px-2 py-1 rounded-full bg-black/40 text-gray-300 flex items-center gap-1">
            <Hourglass className="w-3 h-3 text-amber-300" /> {t('{n} لسه ما ردّوش', { n: waiting.length })}
          </span>
          <span className="text-[10px] px-2 py-1 rounded-full bg-black/40 text-gray-300 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-amber-400" /> {t('{n} في الطريق', { n: going.length })}
          </span>
          <span className="text-[10px] px-2 py-1 rounded-full bg-black/40 text-gray-300 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {t('{n} وصلوا', { n: arrived.length })}
          </span>
          {hasCoords && going.length > 0 && (
            <span className="text-[10px] px-2 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary font-semibold flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {longestEta > 0
                ? t('آخر وصول متوقع بعد {d}', { d: durT(longestEta) })
                : t('الوصول قريب جدًا')}
            </span>
          )}
        </div>
      )}

      <div className="mt-2 flex flex-col divide-y divide-white/[0.06]">
        {rows.map((r) => {
          const c = r.state ? RESPONSE_STATES[r.state] : null
          return (
            <div key={r.id} className="flex items-center justify-between gap-2 py-1.5">
              <div className="min-w-0 flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${c ? c.dot : 'bg-zinc-600'}`} />
                <p className="text-[11px] text-gray-200 truncate">{r.name}</p>
                <span className={`text-[10px] ${c ? c.text : 'text-gray-500'}`}>
                  {c ? t(c.label) : t('لم يرد')}
                </span>
              </div>
              <div className="shrink-0 text-[10px] text-gray-400 flex items-center gap-2">
                {r.respondedAfter != null && (
                  <span title={t('وقت الاستجابة من لحظة الاستدعاء')}>
                    {t('ردّ بعد {d}', { d: durT(r.respondedAfter) })}
                  </span>
                )}
                {remainingOf(r) != null && (
                  <span className="text-amber-300" title={t('وقت الوصول المتبقي')}>
                    {t('متبقي {d}', { d: durT(remainingOf(r)) })}
                    {r.dist != null ? ` · ${distT(r.dist)}` : ''}
                  </span>
                )}
                {remainingOf(r) == null && !r.state && (
                  <span className="text-gray-600">
                    {r.dist != null ? `${t('المسافة المتبقية')}: ${distT(r.dist)}` : t('بدون موقع')}
                  </span>
                )}
              </div>
            </div>
          )
        })}
        {rows.length === 0 && (
          <p className="text-[10px] text-gray-500 py-1.5">{t('لسه مفيش أعضاء في القايمة.')}</p>
        )}
      </div>

      <p className="mt-2 text-[9px] text-gray-500 leading-relaxed">
        {t('الوقت المتوقع محسوب من المسافة بين موقع العضو وموقع الاستغاثة بسرعة تقديرية {v} كم/س.', {
          v: AVG_SPEED_KMH,
        })}
      </p>
    </div>
  )
}
