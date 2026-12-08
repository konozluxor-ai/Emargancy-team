import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart3,
  ClipboardList,
  CheckCircle2,
  Clock,
  Timer,
  TrendingUp,
  Users,
  Siren,
  Activity,
} from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { t } from '../i18n'
import { MISSION_STATES, fmtDuration } from '../teamStore'

const PERIODS = [
  { key: '7d', label: 'آخر 7 أيام', days: 7 },
  { key: '30d', label: 'آخر 30 يوم', days: 30 },
  { key: 'all', label: 'كل السجل', days: null },
]

function msDiff(startIso, endIso) {
  if (!startIso || !endIso) return null
  const a = new Date(startIso).getTime()
  const b = new Date(endIso).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null
  return b - a
}

function avgOf(nums) {
  if (!nums.length) return null
  return nums.reduce((s, x) => s + x, 0) / nums.length
}

function fmtMinutesShort(ms) {
  if (ms == null || !Number.isFinite(ms)) return '—'
  const mins = ms / 60000
  if (mins < 1) return `${Math.max(1, Math.round(ms / 1000))} ث`
  if (mins < 60) return `${mins.toFixed(1)} د`
  const h = Math.floor(mins / 60)
  const m = Math.round(mins % 60)
  return `${h} س ${m} د`
}

function dayKey(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function shortDayLabel(key) {
  const parts = key.split('-')
  if (parts.length !== 3) return key
  const d = new Date(`${key}T12:00:00`)
  if (Number.isNaN(d.getTime())) return key
  return d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'numeric' })
}

function DonutChart({ segments, total }) {
  const size = 144
  const stroke = 16
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  let offset = 0

  return (
    <div className="relative w-36 h-36 shrink-0 mx-auto">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        {total > 0 &&
          segments.map((seg) => {
            if (!seg.value) return null
            const frac = seg.value / total
            const len = Math.max(2, frac * c)
            const dashOffset = -offset
            offset += len
            return (
              <circle
                key={seg.key}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth={stroke}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            )
          })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display text-2xl text-white tabular-nums">{total}</span>
        <span className="text-[10px] text-zinc-400">{t('إجمالي المهام')}</span>
      </div>
    </div>
  )
}

export default function MissionStatsPage({ members = [] }) {
  const { data: missionRows } = useLiveShared('missions', { limit: 400, order: '-createdAt' })
  const { data: alertRows } = useLiveShared('alerts', { limit: 200, order: '-createdAt' })
  const { data: responseRows } = useLiveShared('responses', { limit: 600, order: '-at' })

  const [period, setPeriod] = useState('30d')
  const [selectedDay, setSelectedDay] = useState(null)

  const cutoffMs = useMemo(() => {
    const cfg = PERIODS.find((p) => p.key === period)
    if (!cfg?.days) return 0
    return Date.now() - cfg.days * 24 * 60 * 60 * 1000
  }, [period])

  const missions = useMemo(() => {
    const all = Array.isArray(missionRows) ? missionRows.filter((m) => m && m.id) : []
    if (!cutoffMs) return all
    return all.filter((m) => {
      const ts = new Date(m.doneAt || m.createdAt || 0).getTime()
      return ts >= cutoffMs
    })
  }, [missionRows, cutoffMs])

  const doneMissions = useMemo(
    () => missions.filter((m) => m.status === 'done'),
    [missions],
  )
  const movingMissions = useMemo(
    () => missions.filter((m) => m.status === 'moving'),
    [missions],
  )
  const plannedMissions = useMemo(
    () => missions.filter((m) => m.status === 'planned'),
    [missions],
  )
  const cancelledMissions = useMemo(
    () => missions.filter((m) => m.status === 'cancelled'),
    [missions],
  )

  // أزمنة الاستجابة للمهمات:
  // 1) زمن الاستجابة (بدء التحرك من لحظة التسجيل)
  // 2) زمن التنفيذ (من بدء التحرك لحد الإنهاء)
  // 3) الزمن الكلي للمهمة المنجزة
  const missionMetrics = useMemo(() => {
    const startTimes = []
    const execTimes = []
    const totalTimes = []
    for (const m of missions) {
      const s = msDiff(m.createdAt, m.startedAt)
      if (s != null) startTimes.push(s)
      if (m.status === 'done') {
        const e = msDiff(m.startedAt, m.doneAt)
        if (e != null) execTimes.push(e)
        const tot = msDiff(m.createdAt, m.doneAt)
        if (tot != null) totalTimes.push(tot)
      }
    }
    return {
      avgStartMs: avgOf(startTimes),
      avgExecMs: avgOf(execTimes),
      avgTotalMs: avgOf(totalTimes),
      startSamples: startTimes.length,
    }
  }, [missions])

  // متوسط زمن الاستجابة لاستغاثات الطوارئ (من الاستدعاء لحد أول/تسجيل رد)
  const alertResponseStats = useMemo(() => {
    const alertMap = new Map((alertRows || []).filter((a) => a?.id).map((a) => [a.id, a]))
    const samples = []
    for (const r of responseRows || []) {
      const alert = alertMap.get(r?.alertId)
      if (!alert) continue
      const ts = new Date(r.at || alert.createdAt || 0).getTime()
      if (cutoffMs && ts < cutoffMs) continue
      const d = msDiff(alert.createdAt, r.at)
      if (d != null && d <= 24 * 60 * 60 * 1000) {
        samples.push({ at: r.at, ms: d, state: r.state })
      }
    }
    return {
      avgMs: avgOf(samples.map((s) => s.ms)),
      count: samples.length,
    }
  }, [alertRows, responseRows, cutoffMs])

  // بيانات الرسم البياني اليومي: عدد المهام المنجزة + متوسط زمن الاستجابة لكل يوم
  const dailySeries = useMemo(() => {
    const daysCount = period === '7d' ? 7 : 10
    const buckets = []
    const byKey = new Map()
    const now = new Date()
    for (let i = daysCount - 1; i >= 0; i -= 1) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const k = dayKey(d.toISOString())
      const entry = {
        key: k,
        label: shortDayLabel(k),
        done: 0,
        respTimes: [],
      }
      buckets.push(entry)
      byKey.set(k, entry)
    }

    for (const m of doneMissions) {
      const k = dayKey(m.doneAt || m.updatedAt || m.createdAt)
      const bucket = byKey.get(k)
      if (bucket) {
        bucket.done += 1
        const rt = msDiff(m.createdAt, m.startedAt) ?? msDiff(m.createdAt, m.doneAt)
        if (rt != null) bucket.respTimes.push(rt)
      }
    }

    return buckets.map((b) => ({
      ...b,
      avgRespMin: b.respTimes.length ? Number((avgOf(b.respTimes) / 60000).toFixed(1)) : 0,
      hasResp: b.respTimes.length > 0,
    }))
  }, [doneMissions, period])

  const maxDone = Math.max(1, ...dailySeries.map((d) => d.done))
  const maxRespMin = Math.max(1, ...dailySeries.map((d) => d.avgRespMin))

  // نشاط أعضاء الفريق
  const memberLeaderboard = useMemo(() => {
    const map = new Map()
    for (const m of members) {
      if (m?.id) {
        map.set(m.id, {
          id: m.id,
          name: m.name || t('عضو'),
          done: 0,
          active: 0,
          respTimes: [],
        })
      }
    }
    for (const ms of missions) {
      const id = ms.memberId || 'unknown'
      const cur = map.get(id) || {
        id,
        name: ms.memberName || t('عضو'),
        done: 0,
        active: 0,
        respTimes: [],
      }
      if (ms.status === 'done') cur.done += 1
      if (ms.status === 'moving' || ms.status === 'planned') cur.active += 1
      const rt = msDiff(ms.createdAt, ms.startedAt)
      if (rt != null) cur.respTimes.push(rt)
      map.set(id, cur)
    }
    return Array.from(map.values())
      .filter((x) => x.done > 0 || x.active > 0)
      .sort((a, b) => b.done - a.done || b.active - a.active)
      .slice(0, 8)
  }, [members, missions])

  const maxMemberDone = Math.max(1, ...memberLeaderboard.map((m) => m.done))
  const completionRate = missions.length
    ? Math.round((doneMissions.length / missions.length) * 100)
    : 0

  const statusSegments = [
    { key: 'done', label: MISSION_STATES.done.label, value: doneMissions.length, color: '#34d399' },
    { key: 'moving', label: MISSION_STATES.moving.label, value: movingMissions.length, color: '#38bdf8' },
    { key: 'planned', label: MISSION_STATES.planned.label, value: plannedMissions.length, color: '#f59e0b' },
    { key: 'cancelled', label: MISSION_STATES.cancelled.label, value: cancelledMissions.length, color: '#71717a' },
  ]

  const activePoint = dailySeries.find((d) => d.key === selectedDay) || null

  // SVG line chart points for response time
  const lineSeries = dailySeries.filter((d) => d.hasResp)
  const chartW = 360
  const chartH = 120
  const padX = 18
  const padY = 16
  const innerW = chartW - padX * 2
  const innerH = chartH - padY * 2

  const lineCoords = dailySeries.map((d, idx) => {
    const x = dailySeries.length > 1 ? padX + (idx / (dailySeries.length - 1)) * innerW : chartW / 2
    const y = padY + innerH - (d.avgRespMin / maxRespMin) * innerH
    return { ...d, x, y }
  })

  const activeLineCoords = lineCoords.filter((p) => p.hasResp)
  const polylinePts = activeLineCoords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const areaPath =
    activeLineCoords.length >= 2
      ? `M ${activeLineCoords[0].x.toFixed(1)},${(padY + innerH).toFixed(1)} ` +
        activeLineCoords.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
        ` L ${activeLineCoords[activeLineCoords.length - 1].x.toFixed(1)},${(padY + innerH).toFixed(1)} Z`
      : ''

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-4xl mx-auto w-full px-4 md:px-8 pt-5">
        <header className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-white flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-secondary" /> {t('إحصائيات المهام')}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              {t('متابعة المهام المنجزة ومتوسط زمن الاستجابة لنشاط الفريق.')}
            </p>
          </div>
        </header>

        {/* Tabs: المهمات / الإحصائيات */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-white/[0.04] border border-white/10 p-1">
          <Link
            to="/missions"
            className="h-9 rounded-xl text-xs font-bold text-zinc-400 hover:text-white flex items-center justify-center gap-1.5 transition"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            {t('قائمة المهمات')}
          </Link>
          <div className="h-9 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5" />
            {t('الإحصائيات والرسوم البيانية')}
          </div>
        </div>

        {/* فلتر الفترة */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {PERIODS.map((p) => {
            const on = period === p.key
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => {
                  setPeriod(p.key)
                  setSelectedDay(null)
                }}
                className={`h-8 px-3 rounded-xl border text-[11px] font-bold transition ${
                  on
                    ? 'bg-white text-zinc-900 border-white'
                    : 'bg-white/[0.04] border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {t(p.label)}
              </button>
            )
          })}
        </div>

        {/* مؤشرات الأداء KPI */}
        <section className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/25 p-3.5">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-[11px] font-semibold">{t('المهام المنجزة')}</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="font-display text-2xl text-white mt-2 tabular-nums">
              {doneMissions.length}
            </p>
            <p className="text-[10px] text-emerald-200/75 mt-1">
              {t('نسبة الإنجاز {n}% من {tot}', { n: completionRate, tot: missions.length })}
            </p>
          </div>

          <div className="rounded-2xl bg-sky-500/10 border border-sky-400/25 p-3.5">
            <div className="flex items-center justify-between text-sky-300">
              <span className="text-[11px] font-semibold">{t('متوسط زمن الاستجابة')}</span>
              <Timer className="w-4 h-4" />
            </div>
            <p className="font-display text-2xl text-white mt-2 tabular-nums">
              {fmtDuration(missionMetrics.avgStartMs)}
            </p>
            <p className="text-[10px] text-sky-200/75 mt-1">
              {missionMetrics.startSamples
                ? t('من التسجيل لبدء التحرك ({n} مهمة)', { n: missionMetrics.startSamples })
                : t('يظهر بعد تسجيل بدء التحرك')}
            </p>
          </div>

          <div className="rounded-2xl bg-amber-500/10 border border-amber-400/25 p-3.5">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-[11px] font-semibold">{t('متوسط مدة الإنجاز')}</span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="font-display text-2xl text-white mt-2 tabular-nums">
              {fmtDuration(missionMetrics.avgTotalMs ?? missionMetrics.avgExecMs)}
            </p>
            <p className="text-[10px] text-amber-200/75 mt-1">
              {t('من التسجيل لإنهاء المهمة')}
            </p>
          </div>

          <div className="rounded-2xl bg-primary/10 border border-primary/25 p-3.5">
            <div className="flex items-center justify-between text-primary">
              <span className="text-[11px] font-semibold">{t('استجابة الاستغاثات')}</span>
              <Siren className="w-4 h-4" />
            </div>
            <p className="font-display text-2xl text-white mt-2 tabular-nums">
              {fmtDuration(alertResponseStats.avgMs)}
            </p>
            <p className="text-[10px] text-zinc-400 mt-1">
              {alertResponseStats.count
                ? t('متوسط {n} استجابة مسجلة', { n: alertResponseStats.count })
                : t('مفيش استجابات مسجلة في الفترة')}
            </p>
          </div>
        </section>

        {/* الرسم البياني 1: المهام المنجزة يومياً */}
        <section className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-300" />
                  {t('المهام المنجزة يوميًا')}
                </h2>
                <p className="text-[10px] text-zinc-400 mt-0.5">
                  {t('اضغط على أي يوم لعرض تفاصيل الإنجاز وزمن الاستجابة')}
                </p>
              </div>
              {activePoint && (
                <span className="text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 font-bold">
                  {activePoint.label}: {activePoint.done} {t('مهمة')}
                </span>
              )}
            </div>

            <div className="mt-4 h-44 flex items-end gap-1.5 sm:gap-2 pt-6 pb-1">
              {dailySeries.map((d) => {
                const pct = d.done ? Math.max(10, Math.round((d.done / maxDone) * 100)) : 4
                const isSel = selectedDay === d.key
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setSelectedDay(isSel ? null : d.key)}
                    className="flex-1 min-w-0 h-full flex flex-col items-center justify-end gap-1.5 group"
                  >
                    <span className="text-[10px] font-bold text-zinc-300 tabular-nums h-4">
                      {d.done > 0 ? d.done : ''}
                    </span>
                    <div className="w-full flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${pct}%` }}
                        className={`w-full max-w-[30px] rounded-t-lg transition-all ${
                          d.done === 0
                            ? 'bg-white/[0.06]'
                            : isSel
                              ? 'bg-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.45)]'
                              : 'bg-emerald-500/80 group-hover:bg-emerald-400'
                        }`}
                      />
                    </div>
                    <span className="text-[9px] text-zinc-500 tabular-nums truncate w-full text-center">
                      {d.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* توزيع حالات المهام (Donut) */}
          <div className="rounded-3xl bg-white/[0.04] border border-white/10 p-4 flex flex-col justify-between">
            <h2 className="text-sm font-bold text-white">{t('توزيع حالات المهام')}</h2>
            <div className="my-3">
              <DonutChart segments={statusSegments} total={missions.length} />
            </div>
            <div className="flex flex-col gap-1.5">
              {statusSegments.map((seg) => (
                <div key={seg.key} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-2 text-zinc-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    {t(seg.label)}
                  </span>
                  <span className="font-bold text-white tabular-nums">{seg.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* الرسم البياني 2: متوسط زمن الاستجابة بمرور الوقت */}
        <section className="mt-3 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-300" />
                {t('منحنى متوسط زمن الاستجابة للمهام (بالدقائق)')}
              </h2>
              <p className="text-[10px] text-zinc-400 mt-0.5">
                {t('يقيس سرعة بدء التحرك أو إتمام المهمة على مدار الأيام الأخيرة')}
              </p>
            </div>
            <span className="text-[11px] font-bold text-sky-300 bg-sky-500/10 border border-sky-400/25 rounded-full px-3 py-1">
              {t('المتوسط العام: {t}', {
                t: fmtMinutesShort(missionMetrics.avgStartMs ?? missionMetrics.avgTotalMs),
              })}
            </span>
          </div>

          {lineSeries.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-black/25 border border-dashed border-white/10 px-4 py-8 text-center">
              <p className="text-xs text-zinc-500">
                {t('لا توجد مهام مكتملة بأوقات استجابة مسجلة في هذه الفترة بعد.')}
              </p>
            </div>
          ) : (
            <div className="mt-3">
              <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-36 overflow-visible">
                <defs>
                  <linearGradient id="respAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                {[0, 0.5, 1].map((frac) => {
                  const y = padY + innerH * (1 - frac)
                  return (
                    <line
                      key={frac}
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="3 3"
                    />
                  )
                })}
                {areaPath ? <path d={areaPath} fill="url(#respAreaGrad)" /> : null}
                {activeLineCoords.length >= 2 ? (
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePts}
                  />
                ) : null}
                {activeLineCoords.map((p) => (
                  <g key={p.key}>
                    <circle cx={p.x} cy={p.y} r="4.5" fill="#0b0c0f" stroke="#38bdf8" strokeWidth="2.5" />
                    <text
                      x={p.x}
                      y={p.y - 9}
                      textAnchor="middle"
                      fill="#bae6fd"
                      fontSize="9"
                      fontWeight="700"
                    >
                      {p.avgRespMin}د
                    </text>
                  </g>
                ))}
              </svg>
              <div className="flex items-center justify-between px-2 mt-1">
                {dailySeries.map((d) => (
                  <span key={d.key} className="text-[9px] text-zinc-500 tabular-nums">
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* نشاط أعضاء الفريق */}
        <section className="mt-3 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-secondary" />
            {t('نشاط وإنجاز أعضاء الفريق')}
          </h2>
          {memberLeaderboard.length === 0 ? (
            <p className="text-xs text-zinc-500 mt-3">{t('مفيش نشاط مهمات مسجل في الفترة دي.')}</p>
          ) : (
            <div className="mt-3 flex flex-col gap-3">
              {memberLeaderboard.map((m) => {
                const widthPct = Math.max(6, Math.round((m.done / maxMemberDone) * 100))
                const avgM = avgOf(m.respTimes)
                return (
                  <div key={m.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-white truncate">{m.name}</span>
                      <span className="text-[10px] text-zinc-400 shrink-0 tabular-nums">
                        {t('{n} منجزة', { n: m.done })}
                        {m.active ? ` · ${t('{n} جارية', { n: m.active })}` : ''}
                        {avgM != null ? ` · ${t('استجابة {t}', { t: fmtMinutesShort(avgM) })}` : ''}
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        style={{ width: `${m.done ? widthPct : 4}%` }}
                        className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-sky-400 transition-all"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
