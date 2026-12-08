import { useMemo, useState } from 'react'
import {
  ClipboardList,
  Plus,
  Loader2,
  MapPin,
  Clock,
  X,
  PlayCircle,
  CheckCircle2,
  Trash2,
  UserRound,
  Hash,
  ChevronDown,
  AlertCircle,
  Lightbulb,
  BellRing,
  ChevronLeft,
  CalendarDays,
  BarChart3,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLiveShared } from '../lib/useLive'
import { triggerPsychSupport } from '../lib/psychModal'
import { t, timeAgoT, clockT } from '../i18n'
import {
  MISSION_STATES,
  missionStateOf,
  createMission,
  setMissionStatus,
  deleteMission,
  reminderPlan,
} from '../teamStore'

function NoBadge({ value, className = '' }) {
  if (!value) return null
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-md bg-white/[0.08] border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-zinc-300 ${className}`}
    >
      <Hash className="w-2.5 h-2.5" />
      {value}
    </span>
  )
}

function MissionCard({ m, canManage, isMine, onChangeStatus, onDelete, busy }) {
  const st = missionStateOf(m.status)
  const closed = m.status === 'done' || m.status === 'cancelled'
  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-sm font-bold text-white truncate">{m.memberName || t('عضو')}</span>
            <NoBadge value={m.memberNo} />
            {isMine && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/15 border border-primary/30 text-primary font-bold">
                {t('أنا')}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-200 mt-1 leading-relaxed">{m.title || t('مهمة')}</p>
        </div>
        <span className={`shrink-0 text-[9px] px-2 py-1 rounded-full border font-bold ${st.chip}`}>
          {t(st.label)}
        </span>
      </div>

      {(m.place || m.plannedAt || m.dueDate) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-zinc-400">
          {m.place && (
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{m.place}</span>
            </span>
          )}
          {m.dueDate && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="w-3 h-3" />
              {t('{d} الساعة {t}', { d: m.dueDate, t: m.plannedAt || '09:00' })}
            </span>
          )}
          {m.plannedAt && !m.dueDate && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {t('الخروج المتوقع {t}', { t: m.plannedAt })}
            </span>
          )}
        </div>
      )}

      {m.dueDate && reminderPlan(m).length > 0 && (
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-primary font-bold inline-flex items-center gap-1">
            <BellRing className="w-2.5 h-2.5" />
            {reminderPlan(m).some((r) => r.key === 'day') ? t('تذكير قبل يوم') : t('تذكير قبل ساعة')}
            {reminderPlan(m).length === 2 ? ` · ${t('تذكير قبل ساعة')}` : ''}
          </span>
        </div>
      )}

      {m.notes && (
        <p className="mt-2 text-[11px] text-zinc-400 leading-relaxed whitespace-pre-wrap">{m.notes}</p>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-zinc-500">
        <span>{t('سجّلها {n}', { n: m.byName || t('مسؤول الفريق') })}</span>
        <span>· {timeAgoT(m.createdAt) || t('الآن')}</span>
        {m.startedAt && <span>· {t('اتحركت {t}', { t: clockT(m.startedAt) })}</span>}
        {m.doneAt && <span>· {t('خلصت {t}', { t: clockT(m.doneAt) })}</span>}
      </div>

      {!closed && (canManage || isMine) && (
        <div className="mt-3 flex gap-2">
          {m.status === 'planned' && (
            <button
              onClick={() => onChangeStatus(m, 'moving')}
              disabled={busy === m.id}
              className="flex-1 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {busy === m.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <PlayCircle className="w-3.5 h-3.5" />
              )}
              {t('بدأ التحرك')}
            </button>
          )}
          {m.status === 'moving' && (
            <button
              onClick={() => onChangeStatus(m, 'done')}
              disabled={busy === m.id}
              className="flex-1 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {busy === m.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {t('خلّص المهمة')}
            </button>
          )}
          {canManage && (
            <button
              onClick={() => onChangeStatus(m, 'cancelled')}
              disabled={busy === m.id}
              className="h-9 px-3 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-400 text-[11px] font-bold disabled:opacity-50"
            >
              {t('إلغاء')}
            </button>
          )}
        </div>
      )}

      {closed && canManage && (
        <div className="mt-2.5 flex justify-end">
          <button
            onClick={() => onDelete(m)}
            disabled={busy === m.id}
            className="h-8 px-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-zinc-500 text-[10px] font-bold flex items-center gap-1 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" /> {t('حذف')}
          </button>
        </div>
      )}
    </div>
  )
}

export default function MissionsPage({ user, members = [], myName, isManager }) {
  const { data: rows } = useLiveShared('missions', { limit: 200, order: '-createdAt' })
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [showClosed, setShowClosed] = useState(false)
  const [form, setForm] = useState({
    memberId: '',
    title: '',
    place: '',
    notes: '',
    plannedAt: '',
    dueDate: '',
  })

  const list = useMemo(
    () => (Array.isArray(rows) ? rows.filter((r) => r && r.id) : []),
    [rows],
  )

  const pickable = useMemo(() => members.filter((m) => m && m.id), [members])
  const alreadyFiled = useMemo(() => {
    const map = {}
    for (const m of list) {
      if (m.status === 'planned') map[m.memberId] = (map[m.memberId] || 0) + 1
    }
    return map
  }, [list])

  const planned = list.filter((m) => m.status === 'planned')
  const moving = list.filter((m) => m.status === 'moving')
  const closed = list.filter((m) => m.status !== 'planned' && m.status !== 'moving')

  const selected = pickable.find((m) => m.id === form.memberId) || null

  async function submit() {
    setErr('')
    setMsg('')
    if (!selected) {
      setErr(t('اختار العضو الأول'))
      return
    }
    if (!form.title.trim()) {
      setErr(t('اكتب اسم المهمة'))
      return
    }
    setBusy('create')
    try {
      await createMission({
        by: { id: user?.id, name: myName || '' },
        member: selected,
        title: form.title,
        place: form.place,
        notes: form.notes,
        plannedAt: form.plannedAt,
        dueDate: form.dueDate,
      })
      setForm({ memberId: '', title: '', place: '', notes: '', plannedAt: '', dueDate: '' })
      setOpen(false)
      setMsg(t('تم تسجيل المهمة قبل التحرك'))
    } catch {
      setErr(t('تعذر تسجيل المهمة — جرّب تاني'))
    } finally {
      setBusy('')
    }
  }

  async function changeStatus(m, status) {
    setBusy(m.id)
    setErr('')
    try {
      await setMissionStatus(m, status)
      if (status === 'moving') setMsg(t('تم تسجيل بدء التحرك لـ {n}', { n: m.memberName || t('عضو') }))
      if (status === 'done') {
        setMsg(t('تم إنهاء المهمة'))
        triggerPsychSupport({ context: 'mission', label: m.title || '' })
      }
      if (status === 'cancelled') setMsg(t('تم إلغاء المهمة'))
    } catch {
      setErr(t('تعذر تحديث حالة المهمة'))
    } finally {
      setBusy('')
    }
  }

  async function removeMission(m) {
    if (
      !window.confirm(
        t('حذف مهمة «{t}» بتاعة {n}؟', {
          t: m.title || t('مهمة'),
          n: m.memberName || t('عضو'),
        }),
      )
    )
      return
    setBusy(m.id)
    setErr('')
    try {
      await deleteMission(m)
      setMsg(t('تم حذف المهمة'))
    } catch {
      setErr(t('تعذر الحذف'))
    } finally {
      setBusy('')
    }
  }

  const inputCls =
    'w-full h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-primary/50'

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-white flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-secondary" /> {t('المهمات')}
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              {t('سجل المهمات قبل التحرك · {p} مستنية التحرك · {m} في التحرك', {
                p: planned.length,
                m: moving.length,
              })}
            </p>
          </div>
          {isManager && (
            <button
              onClick={() => setOpen((v) => !v)}
              className="shrink-0 h-10 px-3 rounded-2xl bg-primary text-white text-xs font-bold flex items-center gap-1.5 active:scale-95 transition"
            >
              {open ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {open ? t('إلغاء') : t('مهمة جديدة')}
            </button>
          )}
        </header>

        {/* Tabs: المهمات / الإحصائيات */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-white/[0.04] border border-white/10 p-1">
          <div className="h-9 rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-1.5">
            <ClipboardList className="w-3.5 h-3.5" />
            {t('قائمة المهمات')}
          </div>
          <Link
            to="/missions/stats"
            className="h-9 rounded-xl text-xs font-bold text-zinc-400 hover:text-white flex items-center justify-center gap-1.5 transition"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {t('الإحصائيات والرسوم البيانية')}
          </Link>
        </div>

        <Link
          to="/ideas"
          className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-secondary/[0.08] border border-secondary/25 px-4 py-3 active:scale-[0.99] transition"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Lightbulb className="w-4 h-4 text-secondary shrink-0" />
            <span className="min-w-0">
              <span className="block text-xs font-bold text-white">{t('فكر القائد بمهمة')}</span>
              <span className="block text-[10px] text-zinc-400 truncate">
                {t('ابعت مهمة للمسؤول — هو اللي يقبلها أو يرفضها.')}
              </span>
            </span>
          </span>
          <ChevronLeft className="w-4 h-4 text-zinc-500 shrink-0 ltr:rotate-180" />
        </Link>

        {msg && (
          <div className="mt-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-2.5">
            <p className="text-xs text-emerald-300">{msg}</p>
          </div>
        )}
        {err && (
          <div className="mt-4 rounded-2xl bg-primary/10 border border-primary/30 px-4 py-2.5 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
            <p className="text-xs text-primary">{err}</p>
          </div>
        )}

        {isManager && open && (
          <section className="mt-4 rounded-3xl bg-white/[0.04] border border-white/10 p-4 rise">
            <h2 className="text-sm font-bold text-white">{t('مهمة جديدة — تتسجل قبل التحرك')}</h2>
            <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
              {t('اختار العضو من رقم عضويته، واكتب المهمة. العضو بعدها بيعلّم إنه بدأ التحرك.')}
            </p>

            <p className="text-[11px] text-zinc-400 mt-3 mb-1.5">{t('العضو')}</p>
            <div className="max-h-44 overflow-y-auto flex flex-col gap-1.5 pr-0.5">
              {pickable.length === 0 && (
                <p className="text-[11px] text-zinc-500">{t('مفيش أعضاء في الفريق لسه.')}</p>
              )}
              {pickable.map((m) => {
                const active = form.memberId === m.id
                const n = alreadyFiled[m.id]
                return (
                  <button
                    key={m.id}
                    onClick={() => setForm((f) => ({ ...f, memberId: m.id }))}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start transition ${
                      active
                        ? 'bg-primary/15 border-primary/40'
                        : 'bg-black/30 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <UserRound className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="text-xs text-white truncate">{m.name || t('عضو')}</span>
                      <NoBadge value={m.memberNo} />
                    </span>
                    {n > 0 && (
                      <span className="shrink-0 text-[9px] px-1.5 py-0.5 rounded-full bg-secondary/15 border border-secondary/30 text-secondary font-bold">
                        {t('{n} قبل التحرك', { n })}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex flex-col gap-2.5">
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder={t('اسم المهمة (مثال: تمركز في ميدان التحرير)')}
                className={inputCls}
              />
              <input
                value={form.place}
                onChange={(e) => setForm((f) => ({ ...f, place: e.target.value }))}
                placeholder={t('المكان / نقطة الانطلاق')}
                className={inputCls}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="block">
                  <span className="block text-[11px] text-zinc-400 mb-1.5">{t('تاريخ المهمة')}</span>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                    className={inputCls}
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] text-zinc-400 mb-1.5">{t('وقت الخروج المتوقع')}</span>
                  <input
                    type="time"
                    value={form.plannedAt}
                    onChange={(e) => setForm((f) => ({ ...f, plannedAt: e.target.value }))}
                    className={inputCls}
                  />
                </label>
              </div>
              <p className="text-[10px] text-zinc-500 leading-relaxed flex items-start gap-1.5">
                <BellRing className="w-3 h-3 shrink-0 mt-0.5" />
                {t('لو حطيت تاريخ، العضو بيوصله تذكيرين: قبلها بيوم وقبلها بساعة.')}
              </p>
              <input
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder={t('ملاحظات (تعليمات، عتاد، زميل معاه)')}
                className={inputCls}
              />
              <button
                onClick={submit}
                disabled={busy === 'create'}
                className="h-12 rounded-2xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {busy === 'create' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {t('تسجيل المهمة')}
              </button>
            </div>
          </section>
        )}

        {/* قبل التحرك */}
        <section className="mt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${MISSION_STATES.planned.dot}`} />
              {t('قبل التحرك')}
            </h2>
            <span className="text-[10px] text-zinc-500">{planned.length}</span>
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            {planned.map((m) => (
              <MissionCard
                key={m.id}
                m={m}
                canManage={isManager}
                isMine={m.memberId === user?.id}
                onChangeStatus={changeStatus}
                onDelete={removeMission}
                busy={busy}
              />
            ))}
            {planned.length === 0 && (
              <div className="rounded-2xl bg-white/[0.02] border border-dashed border-white/10 px-4 py-6 text-center">
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  {t('مفيش مهمات مستنية التحرك. لو المسؤول سجّل مهمة بتظهر هنا برقم عضوية صاحبها.')}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* في التحرك */}
        {moving.length > 0 && (
          <section className="mt-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${MISSION_STATES.moving.dot} blink-dot`} />
                {t('في التحرك')}
              </h2>
              <span className="text-[10px] text-zinc-500">{moving.length}</span>
            </div>
            <div className="mt-2.5 flex flex-col gap-2">
              {moving.map((m) => (
                <MissionCard
                  key={m.id}
                  m={m}
                  canManage={isManager}
                  isMine={m.memberId === user?.id}
                  onChangeStatus={changeStatus}
                  onDelete={removeMission}
                  busy={busy}
                />
              ))}
            </div>
          </section>
        )}

        {/* المغلقة */}
        {closed.length > 0 && (
          <section className="mt-5">
            <button
              onClick={() => setShowClosed((v) => !v)}
              className="w-full flex items-center justify-between rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-3"
            >
              <span className="text-xs font-bold text-zinc-300">
                {t('مهمات خلصت أو اتلغت ({n})', { n: closed.length })}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-zinc-500 transition ${showClosed ? 'rotate-180' : ''}`}
              />
            </button>
            {showClosed && (
              <div className="mt-2 flex flex-col gap-2">
                {closed.slice(0, 60).map((m) => (
                  <MissionCard
                    key={m.id}
                    m={m}
                    canManage={isManager}
                    isMine={m.memberId === user?.id}
                    onChangeStatus={changeStatus}
                    onDelete={removeMission}
                    busy={busy}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        <p className="mt-6 text-[10px] text-zinc-600 text-center leading-relaxed">
          {t('السجل بيظهر لكل الفريق. الحذف متاح للمسؤول والمساعد بس.')}
        </p>
      </div>
    </div>
  )
}
