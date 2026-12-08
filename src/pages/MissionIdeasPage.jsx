import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Lightbulb,
  Loader2,
  Send,
  Check,
  X,
  MapPin,
  Clock,
  CalendarDays,
  UserRound,
  Hash,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  Inbox,
} from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { push } from '../lib/push'
import { t, timeAgoT } from '../i18n'
import {
  GROUP,
  ideaStateOf,
  submitMissionIdea,
  decideMissionIdea,
  createMission,
} from '../teamStore'

function NoBadge({ value }) {
  if (!value) return null
  return (
    <span className="inline-flex items-center gap-0.5 rounded-md bg-white/[0.08] border border-white/10 px-1.5 py-0.5 text-[10px] font-bold text-zinc-300">
      <Hash className="w-2.5 h-2.5" />
      {value}
    </span>
  )
}

const inputCls =
  'w-full h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-primary/50'

function IdeaCard({ idea, isManager, members, onAccept, onReject, busy }) {
  const st = ideaStateOf(idea.status)
  const [memberId, setMemberId] = useState(idea.userId || '')
  const [reason, setReason] = useState('')
  const [rejecting, setRejecting] = useState(false)
  const pending = idea.status === 'pending'

  return (
    <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold text-white leading-snug">{idea.title || t('مهمة')}</p>
          <div className="mt-1 flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] text-zinc-400">
              <UserRound className="w-3 h-3" /> {idea.userName || t('عضو')}
            </span>
            <NoBadge value={idea.memberNo} />
            <span className="text-[10px] text-zinc-600">· {timeAgoT(idea.at) || t('الآن')}</span>
          </div>
        </div>
        <span className={`shrink-0 text-[9px] px-2 py-1 rounded-full border font-bold ${st.chip}`}>
          {t(st.label)}
        </span>
      </div>

      {(idea.place || idea.dueDate || idea.plannedAt) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-zinc-400">
          {idea.place && (
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">{idea.place}</span>
            </span>
          )}
          {idea.dueDate && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="w-3 h-3" />
              {t('{d} الساعة {t}', { d: idea.dueDate, t: idea.plannedAt || '09:00' })}
            </span>
          )}
          {!idea.dueDate && idea.plannedAt && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" /> {t('الخروج المتوقع {t}', { t: idea.plannedAt })}
            </span>
          )}
        </div>
      )}

      {idea.notes && (
        <p className="mt-2 text-[11px] text-zinc-400 leading-relaxed whitespace-pre-wrap">{idea.notes}</p>
      )}

      {isManager && pending && (
        <div className="mt-3 flex flex-col gap-2">
          <label className="block">
            <span className="block text-[10px] text-zinc-500 mb-1">
              {t('العضو المسؤول عن المهمة')}
            </span>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full h-10 rounded-xl bg-black/40 border border-white/10 px-3 text-xs text-white focus:outline-none focus:border-primary/50"
            >
              <option value="">{t('اختار العضو')}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name || t('عضو')}
                  {m.memberNo ? ` #${m.memberNo}` : ''}
                </option>
              ))}
            </select>
          </label>

          {rejecting && (
            <input
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('سبب الرفض (اختياري)')}
              className="w-full h-10 rounded-xl bg-black/40 border border-white/10 px-3 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-primary/50"
            />
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onAccept(idea, memberId)}
              disabled={busy === idea.id}
              className="flex-1 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {busy === idea.id ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              {t('قبلها')}
            </button>
            <button
              type="button"
              onClick={() => (rejecting ? onReject(idea, reason) : setRejecting(true))}
              disabled={busy === idea.id}
              className="h-9 px-3 rounded-xl bg-white/[0.05] border border-white/10 text-zinc-300 text-[11px] font-bold flex items-center gap-1 disabled:opacity-50"
            >
              <X className="w-3.5 h-3.5" /> {t('ارفضها')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MissionIdeasPage({ user, members = [], myName, isManager }) {
  const { data: rows } = useLiveShared('missionIdeas', {
    filters: isManager ? {} : { userId: user?.id || '__none__' },
    limit: 200,
    order: '-at',
  })
  const [form, setForm] = useState({
    title: '',
    place: '',
    notes: '',
    dueDate: '',
    plannedAt: '',
  })
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const list = useMemo(
    () => (Array.isArray(rows) ? rows.filter((r) => r && r.id) : []),
    [rows],
  )

  const pending = list.filter((r) => r.status === 'pending')
  const decided = list.filter((r) => r.status !== 'pending')

  const myMember = members.find((m) => m.id === user?.id) || null

  async function submit() {
    setErr('')
    setMsg('')
    if (!form.title.trim()) {
      setErr(t('اكتب اسم المهمة الأول'))
      return
    }
    setBusy('create')
    try {
      await submitMissionIdea({
        by: { id: user?.id },
        name: myName || '',
        memberNo: myMember?.memberNo || '',
        title: form.title,
        place: form.place,
        notes: form.notes,
        dueDate: form.dueDate,
        plannedAt: form.plannedAt,
      })
      setForm({ title: '', place: '', notes: '', dueDate: '', plannedAt: '' })
      setMsg(t('تم الإرسال — الفكرة عند المسؤول'))
      push
        .sendToAdmins(GROUP, {
          title: 'فكرة مهمة جديدة',
          body: `${myName || t('عضو')}: ${form.title}`,
          url: '#/ideas',
        })
        .catch(() => {})
    } catch {
      setErr(t('تعذر الإرسال — جرّب تاني'))
    } finally {
      setBusy('')
    }
  }

  async function accept(idea, memberId) {
    setErr('')
    setMsg('')
    const member = members.find((m) => m.id === memberId) || members.find((m) => m.id === idea.userId)
    if (!member) {
      setErr(t('اختار العضو المسؤول عن المهمة'))
      return
    }
    setBusy(idea.id)
    try {
      const missionId = await createMission({
        by: { id: user?.id, name: myName || '' },
        member,
        title: idea.title,
        place: idea.place,
        notes: idea.notes,
        plannedAt: idea.plannedAt,
        dueDate: idea.dueDate,
      })
      await decideMissionIdea(idea, {
        status: 'accepted',
        missionId: missionId || '',
      })
      push
        .send(idea.userId, {
          title: 'الفكرة اتقبلت',
          body: `«${idea.title}» بقت مهمة${member.name ? ` — ${member.name}` : ''}`,
          url: '#/missions',
        })
        .catch(() => {})
      setMsg(t('اتقبلت المهمة واتسجلت في المهمات'))
    } catch {
      setErr(t('تعذر إتمام الطلب — جرّب تاني'))
    } finally {
      setBusy('')
    }
  }

  async function reject(idea, reason) {
    setErr('')
    setMsg('')
    setBusy(idea.id)
    try {
      await decideMissionIdea(idea, {
        status: 'rejected',
      })
      push
        .send(idea.userId, {
          title: 'الفكرة اترفضت',
          body: `«${idea.title}»${reason ? ` — ${reason}` : ''}`,
          url: '#/ideas',
        })
        .catch(() => {})
      setMsg(t('اترفضت الفكرة'))
    } catch {
      setErr(t('تعذر إتمام الطلب — جرّب تاني'))
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-2xl md:text-3xl text-white flex items-center gap-2">
              <Lightbulb className="w-6 h-6 text-secondary" /> {t('فكر القائد بمهمة')}
            </h1>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              {t('ابعت مهمة للمسؤول — هو اللي يقبلها أو يرفضها.')}
            </p>
          </div>
          <Link
            to="/missions"
            className="shrink-0 h-10 px-3 rounded-2xl bg-white/[0.06] border border-white/10 text-zinc-300 text-xs font-bold flex items-center gap-1.5"
          >
            <ChevronRight className="w-4 h-4 ltr:rotate-180" /> {t('المهمات')}
          </Link>
        </header>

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

        {!isManager && (
          <section className="mt-4 rounded-3xl bg-white/[0.04] border border-white/10 p-4 rise">
            <h2 className="text-sm font-bold text-white">{t('مهمة جديدة من فكرة')}</h2>
            <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
              {t('اكتب الفكرة للمسؤول')}
            </p>
            <div className="mt-3 flex flex-col gap-2.5">
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder={t('اسم المهمة')}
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
              <input
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder={t('ملاحظات (تعليمات، عتاد، زميل معاه)')}
                className={inputCls}
              />
              <button
                type="button"
                onClick={submit}
                disabled={busy === 'create'}
                className="h-12 rounded-2xl bg-primary text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {busy === 'create' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {t('ابعت للمسؤول')}
              </button>
            </div>
            <p className="mt-3 text-[10px] text-zinc-500 leading-relaxed">
              {t('الفكرة بتوصل للمسؤول والمساعد بس — باقي الفريق مش شايفها.')}
            </p>
          </section>
        )}

        {isManager && (
          <section className="mt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Inbox className="w-4 h-4 text-secondary" /> {t('بانتظار القرار')}
              </h2>
              <span className="text-[10px] text-zinc-500">{pending.length}</span>
            </div>
            <div className="mt-2.5 flex flex-col gap-2">
              {pending.map((idea) => (
                <IdeaCard
                  key={idea.id}
                  idea={idea}
                  isManager={isManager}
                  members={members}
                  onAccept={accept}
                  onReject={reject}
                  busy={busy}
                />
              ))}
              {pending.length === 0 && (
                <div className="rounded-2xl bg-white/[0.02] border border-dashed border-white/10 px-4 py-6 text-center">
                  <p className="text-[11px] text-zinc-500">{t('مفيش أفكار بانتظار قرارك.')}</p>
                </div>
              )}
            </div>
          </section>
        )}

        <section className="mt-5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-zinc-400" />
            {isManager ? t('أفكار الفريق') : t('أفكاري')}
          </h2>
          <div className="mt-2.5 flex flex-col gap-2">
            {(isManager ? decided : list).map((idea) => (
              <IdeaCard
                key={idea.id}
                idea={idea}
                isManager={false}
                members={members}
                onAccept={accept}
                onReject={reject}
                busy={busy}
              />
            ))}
            {(isManager ? decided : list).length === 0 && (
              <div className="rounded-2xl bg-white/[0.02] border border-dashed border-white/10 px-4 py-6 text-center">
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  {t('مفيش أفكار لسه.')}
                </p>
              </div>
            )}
          </div>
        </section>

        <p className="mt-6 text-[10px] text-zinc-600 text-center leading-relaxed">
          {t('المسؤول أو المساعد بس بيقدروا يقبلوا أو يرفضوا.')}
        </p>
      </div>
    </div>
  )
}
