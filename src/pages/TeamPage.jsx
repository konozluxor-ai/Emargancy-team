import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User,
  BellRing,
  BellOff,
  KeyRound,
  Copy,
  Check,
  ShieldCheck,
  UserCog,
  Loader2,
  LogIn,
  Smartphone,
  Users2,
  PhoneCall,
  UserPlus,
  UserMinus,
  Undo2,
  LogOut,
  Inbox,
  MessageCircle,
  Phone,
  AlertTriangle,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { auth } from '../lib/auth'
import { push } from '../lib/push'
import { db } from '../lib/db'
import { social } from '../lib/social'
import { useLiveShared } from '../lib/useLive'
import {
  GROUP,
  STATUSES,
  statusOf,
  saveMembershipFields,
  appUrl,
  timeAgo,
  hasLiveLocation,
  clearJoinRequest,
  profileMissing,
  waDigits,
  digitsOnly,
  memberNoLabel,
  assignMemberNumbers,
} from '../teamStore'
import ProfileFields from '../components/ProfileFields'
import { share } from '../lib/share'

export default function TeamPage({
  user,
  members = [],
  removedMembers = [],
  myName,
  isManager,
  isOwner,
  onManagerChange,
}) {
  const navigate = useNavigate()
  const { data: pendingRequests } = useLiveShared('joinRequests', {
    filters: { status: 'pending' },
    limit: 50,
    enabled: !!isManager,
  })
  const mine = members.find((m) => m.id === user?.id)
  const [profile, setProfile] = useState({
    name: mine?.name || myName || '',
    memberNo: mine?.memberNo || '',
    birthdate: mine?.birthdate || '',
    phone: mine?.phone || '',
    whatsapp: mine?.whatsapp || '',
    address: mine?.address || '',
  })
  const [status, setStatus] = useState(mine?.status || 'available')
  const [code, setCode] = useState('')
  const [savedCode, setSavedCode] = useState(null)
  const [roster, setRoster] = useState([])
  const [diag, setDiag] = useState(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [copied, setCopied] = useState('')
  const [accountOpen, setAccountOpen] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null)

  useEffect(() => {
    if (!mine) return
    setProfile({
      name: mine.name || myName || '',
      memberNo: mine.memberNo || '',
      birthdate: mine.birthdate || '',
      phone: mine.phone || '',
      whatsapp: mine.whatsapp || '',
      address: mine.address || '',
    })
    if (mine.status) setStatus(mine.status)
  }, [mine, myName])

  useEffect(() => {
    setDiag(push.diagnose())
  }, [])

  const loadRoster = useCallback(async () => {
    try {
      const r = await social.getGroupMembers(GROUP)
      setRoster(r || [])
    } catch {
      setRoster([])
    }
  }, [])

  useEffect(() => {
    loadRoster()
  }, [loadRoster])

  useEffect(() => {
    if (!isManager) return
    db.readSecret('config', 'team', 'code')
      .then((v) => setSavedCode(v || null))
      .catch(() => setSavedCode(null))
  }, [isManager])

  async function saveProfile() {
    setBusy('profile')
    setErr('')
    if (!profile.name.trim()) {
      setErr('اكتب اسمك في الفريق')
      setBusy('')
      return
    }
    try {
      await saveMembershipFields(user, {
        name: profile.name.trim() || myName,
        memberNo: String(profile.memberNo || '').replace(/[^\d]/g, '').slice(0, 6),
        birthdate: profile.birthdate || '',
        phone: profile.phone.trim(),
        whatsapp: (profile.whatsapp || profile.phone).trim(),
        address: profile.address.trim(),
        email: user?.email || '',
        status,
        updatedAt: new Date().toISOString(),
      })
      setMsg('تم تحديث بياناتك')
    } catch {
      setErr('تعذر حفظ البيانات')
    } finally {
      setBusy('')
    }
  }

  async function setMyStatus(next) {
    setStatus(next)
    try {
      await saveMembershipFields(user, { status: next, updatedAt: new Date().toISOString() })
    } catch {
      setErr('تعذر تحديث الحالة')
    }
  }

  async function enablePush() {
    setBusy('push')
    setErr('')
    try {
      const perm = await push.requestPermission()
      if (perm === 'granted') {
        await push.subscribe()
        setDiag(push.diagnose())
        setMsg('تم تفعيل التنبيهات على الجهاز ده')
      } else {
        setErr('الإذن مرفوض — فعّل الإشعارات من إعدادات المتصفح')
      }
    } catch {
      setErr('تعذر تفعيل التنبيهات')
    } finally {
      setBusy('')
    }
  }

  async function saveCode() {
    const v = code.trim()
    if (v.length < 4) {
      setErr('الكود لازم 4 حروف أو أرقام على الأقل')
      return
    }
    setBusy('code')
    setErr('')
    try {
      await db.upsertShared('config', { name: 'فريق الطوارئ' }, 'team', {
        groupId: GROUP,
        visibleTo: 'group',
      })
      await db.setSecret('config', 'team', 'code', v, { ownerCanRead: true })
      setSavedCode(v)
      setCode('')
      setMsg('تم حفظ كود الانضمام')
    } catch {
      setErr('تعذر حفظ الكود — تأكد إنك مدير الفريق')
    } finally {
      setBusy('')
    }
  }

  // المساعد شخص واحد فقط: تعيين واحد بيلغي اللي قبله
  async function chooseAssistant(memberId) {
    if (!isOwner) {
      setErr('المساعد بيتعيّن من المسؤول بس')
      return
    }
    setBusy('role:' + memberId)
    setErr('')
    try {
      const current = roster.filter((r) => r.role === 'admin')
      for (const r of current) {
        const uid = r.userId || r.id
        if (uid && uid !== memberId) await social.revokeAdmin(GROUP, uid)
      }
      await social.appointAdmin(GROUP, memberId)
      await loadRoster()
      setMsg('تم تعيين المساعد — مساعد واحد بس في الفريق')
      if (onManagerChange) onManagerChange()
    } catch {
      setErr('تعذر تعيين المساعد')
    } finally {
      setBusy('')
    }
  }

  async function clearAssistant() {
    if (!isOwner) return
    setBusy('role:none')
    setErr('')
    try {
      for (const r of roster.filter((x) => x.role === 'admin')) {
        await social.revokeAdmin(GROUP, r.userId || r.id)
      }
      await loadRoster()
      setMsg('تم إلغاء المساعد')
      if (onManagerChange) onManagerChange()
    } catch {
      setErr('تعذر إلغاء المساعد')
    } finally {
      setBusy('')
    }
  }

  // Approving a request creates the Firestore group membership and copies applicant profile data.
  async function approveRequest(r) {
    const uid = r.userId || r.id
    setBusy('approve:' + uid)
    setErr('')
    try {
      await social.inviteToGroup(GROUP, uid)
      await clearJoinRequest(uid).catch(() => {})
      await db
        .upsertShared(
          'members',
          {
            name: r.name || 'عضو',
            email: r.email || '',
            birthdate: r.birthdate || '',
            phone: r.phone || '',
            whatsapp: r.whatsapp || r.phone || '',
            address: r.address || '',
            updatedAt: new Date().toISOString(),
          },
          uid,
          { groupId: GROUP, visibleTo: 'group' },
        )
        .catch(() => {})
      await loadRoster()
      setMsg('تمت إضافة العضو للفريق')
    } catch {
      setErr('تعذر إضافة العضو — تأكد إنك مسؤول أو مساعد')
    } finally {
      setBusy('')
    }
  }

  async function runConfirmedAction() {
    if (!confirmAction) return
    const act = confirmAction
    setConfirmAction(null)
    if (act.type === 'remove') {
      const m = act.member
      const label = m.name || 'العضو'
      setBusy('remove:' + m.id)
      setErr('')
      try {
        await db.updateShared(
          'members',
          m.id,
          { removed: true, updatedAt: new Date().toISOString() },
          GROUP,
        )
        setMsg(`تم شيل ${label} من قايمة الفريق`)
      } catch {
        setErr('تعذر شيل العضو')
      } finally {
        setBusy('')
      }
      return
    }
    if (act.type === 'permanentDelete') {
      const m = act.member
      const label = m.name || 'العضو'
      setBusy('perm:' + m.id)
      setErr('')
      try {
        await social.deleteMemberPermanently(GROUP, m.id)
        await loadRoster()
        setMsg(`تم حذف ${label} وجميع بياناته نهائيًا`)
      } catch {
        setErr('تعذر الحذف النهائي للعضو — تأكد من الصلاحية والاتصال')
      } finally {
        setBusy('')
      }
      return
    }
    if (act.type === 'leave') {
      setBusy('leave')
      setErr('')
      try {
        await social.leaveGroup(GROUP)
        window.location.reload()
      } catch {
        setErr('تعذر الخروج من الفريق')
        setBusy('')
      }
    }
  }

  async function restoreMember(m) {
    setBusy('restore:' + m.id)
    setErr('')
    try {
      await db.updateShared(
        'members',
        m.id,
        { removed: false, updatedAt: new Date().toISOString() },
        GROUP,
      )
      setMsg('رجع العضو للقايمة')
    } catch {
      setErr('تعذر الرجوع')
    } finally {
      setBusy('')
    }
  }

  function copy(value, tag) {
    try {
      navigator.clipboard.writeText(value)
      setCopied(tag)
      setTimeout(() => setCopied(''), 2000)
    } catch {
      setErr('تعذر النسخ')
    }
  }

  const roleFor = (id) => {
    const r = roster.find((x) => (x.userId || x.id) === id)
    return r?.role || null
  }

  useEffect(() => {
    if (!isManager) return
    const missing = members.filter((m) => m && m.id && !String(m.memberNo || '').trim())
    if (missing.length === 0) return
    assignMemberNumbers(members).catch(() => {})
  }, [isManager, members])

  const assistantRow = roster.find((r) => r.role === 'admin')
  const requests = (pendingRequests || []).filter(
    (r) => r.userId && !members.some((m) => m.id === r.userId),
  )

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-5">
        <header>
          <h1 className="font-display text-2xl md:text-3xl text-white">الفريق</h1>
          <p className="text-xs text-zinc-400 mt-1">
            {members.length} عضو · مسؤول واحد{assistantRow ? ' + مساعد واحد' : ''}
          </p>
        </header>

        {msg && (
          <div className="mt-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-2.5">
            <p className="text-xs text-emerald-300">{msg}</p>
          </div>
        )}
        {err && (
          <div className="mt-4 rounded-2xl bg-primary/10 border border-primary/30 px-4 py-2.5">
            <p className="text-xs text-primary">{err}</p>
          </div>
        )}

        {/* My profile */}
        <section className="mt-5 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <User className="w-4 h-4 text-secondary" /> بياناتي
            </h2>
            {profileMissing(mine || profile).length > 0 && (
              <span className="text-[9px] px-2 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> ناقصة
              </span>
            )}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
            الاسم وتاريخ الميلاد ورقم الهاتف ورقم الواتساب والعنوان — المسؤول والمساعد بيكلّموك بيها
            لو ما ردّيتش على استدعاء.
          </p>
          <div className="mt-3 rounded-2xl bg-black/25 border border-white/10 px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-400">رقم العضوية</p>
              <p className="text-[10px] text-zinc-500 leading-relaxed">
                بيظهر جمب اسمك في المهمات والسجلات.
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] text-zinc-500">#</span>
              <input
                value={profile.memberNo || ''}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, memberNo: e.target.value.replace(/[^\d]/g, '').slice(0, 6) }))
                }
                inputMode="numeric"
                placeholder="—"
                className="w-20 h-9 rounded-xl bg-black/50 border border-white/10 px-3 text-sm text-white text-center focus:outline-none focus:border-secondary/60"
              />
            </div>
          </div>
          <div className="mt-3">
            <ProfileFields value={profile} onChange={setProfile} email={user?.email} showName />
          </div>
          <p className="text-[11px] text-zinc-400 mt-3 mb-1.5">حالتي الآن</p>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                type="button"
                key={s.key}
                onClick={() => setMyStatus(s.key)}
                className={`h-9 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border transition ${
                  status === s.key
                    ? 'bg-white text-zinc-900 border-white'
                    : 'bg-white/[0.06] border-white/10 text-zinc-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={saveProfile}
            disabled={busy === 'profile'}
            className="mt-4 w-full h-11 rounded-2xl bg-primary text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {busy === 'profile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            حفظ
          </button>
        </section>

        {/* Notifications */}
        <section className="mt-3 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <BellRing className="w-4 h-4 text-secondary" /> تنبيهات الاستدعاء
          </h2>
          <p className="text-[11px] text-zinc-400 mt-2 leading-relaxed">
            {diag?.permission === 'granted'
              ? 'التنبيهات مفعّلة — هيوصلك إشعار على الموبايل وقت أي استدعاء حتى لو التطبيق مقفول.'
              : 'فعّل التنبيهات عشان يوصلك الاستدعاء على الموبايل حتى لو التطبيق مقفول.'}
          </p>
          {diag && !diag.canSchedule && diag.hint && (
            <p className="mt-2 text-[11px] text-amber-300/90 leading-relaxed flex items-start gap-1.5">
              <Smartphone className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {diag.hint}
            </p>
          )}
          <p className="mt-2 text-[10px] text-zinc-500 leading-relaxed">
            الصفارة اللي بتشتغل من غير ما تفتح التطبيق: صوت الاستدعاء بيشتغل جوه التطبيق، وفي
            المتصفح بيوصلك التنبيه العادي.
          </p>
          <button
            type="button"
            onClick={enablePush}
            disabled={busy === 'push'}
            className="mt-3 w-full h-11 rounded-2xl bg-white/[0.08] border border-white/10 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {busy === 'push' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : diag?.permission === 'granted' ? (
              <BellRing className="w-4 h-4" />
            ) : (
              <BellOff className="w-4 h-4" />
            )}
            {diag?.permission === 'granted' ? 'إعادة تفعيل' : 'تفعيل التنبيهات'}
          </button>
        </section>

        {/* Manager: join code + assistants */}
        {isManager && (
          <section className="mt-3 rounded-3xl bg-secondary/[0.07] border border-secondary/25 p-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-secondary" /> إدارة الفريق
            </h2>

            {requests.length > 0 && (
              <div className="mt-3 rounded-2xl bg-amber-400/10 border border-amber-300/30 p-3">
                <p className="text-[11px] font-bold text-amber-200 flex items-center gap-1.5">
                  <Inbox className="w-3.5 h-3.5" /> طلبات انضمام ({requests.length})
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {requests.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-black/30 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-white truncate">{r.name || 'عضو جديد'}</p>
                        <p className="text-[10px] text-zinc-500 truncate">
                          {r.phone || 'مفيش رقم'} · {timeAgo(r.at) || 'طلب جديد'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => approveRequest(r)}
                        disabled={busy === 'approve:' + (r.userId || r.id)}
                        className="shrink-0 h-8 px-3 rounded-lg bg-amber-400 text-black text-[10px] font-bold flex items-center gap-1 disabled:opacity-50"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {busy === 'approve:' + (r.userId || r.id) ? '…' : 'إضافة'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-[11px] text-zinc-400 mt-3 mb-1">كود الانضمام</p>
            <p className="text-[10px] text-zinc-500 leading-relaxed mb-2">
              اضبط هذا الكود لتحديد الكود المستخدم للانضمام
            </p>
            {savedCode ? (
              <div className="flex items-center gap-2">
                <div className="flex-1 h-11 rounded-2xl bg-black/50 border border-white/10 px-4 flex items-center font-display tracking-[0.25em] text-white text-lg">
                  {savedCode}
                </div>
                <button
                  type="button"
                  onClick={() => copy(savedCode, 'code')}
                  className="w-11 h-11 rounded-2xl bg-white/[0.08] border border-white/10 grid place-items-center text-zinc-300"
                  aria-label="نسخ الكود"
                >
                  {copied === 'code' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-zinc-500">
                الكود مش معروض هنا — اكتب كود جديد لتغييره، أو اطلبه من مسؤول الفريق.
              </p>
            )}
            <div className="flex gap-2 mt-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="كود جديد"
                className="flex-1 min-w-0 h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-secondary/60"
              />
              <button
                type="button"
                onClick={saveCode}
                disabled={busy === 'code'}
                className="h-11 px-4 rounded-2xl bg-secondary text-zinc-900 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
              >
                {busy === 'code' ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                حفظ
              </button>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10">
              <p className="text-[11px] text-zinc-400 mb-1 flex items-center gap-1.5">
                <UserCog className="w-3.5 h-3.5" /> المساعد — شخص واحد بس
              </p>
              <p className="text-[10px] text-zinc-500 leading-relaxed mb-2">
                {isOwner
                  ? 'المساعد بيتعيّن منك انت. تعيين مساعد جديد بيلغي اللي قبله تلقائيًا. المساعد بيقدر يعدّل الكود ويضيف أعضاء ويعمل اتصالات مباشرة.'
                  : 'المساعد بيتعيّن من المسؤول بس.'}
              </p>

              {assistantRow && (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-secondary/10 border border-secondary/25 px-3 py-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {assistantRow.displayName ||
                        members.find((m) => m.id === (assistantRow.userId || assistantRow.id))?.name ||
                        'عضو'}
                    </p>
                    <p className="text-[10px] text-secondary">المساعد الحالي</p>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={clearAssistant}
                      disabled={busy === 'role:none'}
                      className="shrink-0 h-8 px-3 rounded-lg bg-transparent border border-white/20 text-zinc-300 text-[10px] font-bold disabled:opacity-50"
                    >
                      {busy === 'role:none' ? '…' : 'إلغاء المساعد'}
                    </button>
                  )}
                </div>
              )}

              {isOwner && (
                <div className="flex flex-col gap-1.5">
                  {members
                    .filter((m) => m.id !== user?.id && roleFor(m.id) !== 'admin')
                    .map((m) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-black/30 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-white truncate">{m.name || 'عضو'}</p>
                          <p className="text-[10px] text-zinc-500">
                            عضو · {timeAgo(m.updatedAt) || 'لسه جديد'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => chooseAssistant(m.id)}
                          disabled={busy === 'role:' + m.id}
                          className="shrink-0 h-8 px-3 rounded-lg bg-secondary text-zinc-900 text-[10px] font-bold border border-secondary disabled:opacity-50"
                        >
                          {busy === 'role:' + m.id ? '…' : 'تعيين كمساعد'}
                        </button>
                      </div>
                    ))}
                  {members.filter((m) => m.id !== user?.id).length === 0 && (
                    <p className="text-[11px] text-zinc-500">
                      مفيش أعضاء تانيين لسه — ابعت كود الانضمام للفريق.
                    </p>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => copy(appUrl(), 'link')}
              className="mt-3 w-full h-11 rounded-2xl bg-white/[0.06] border border-white/10 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2"
            >
              {copied === 'link' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              نسخ رابط التطبيق
            </button>
          </section>
        )}

        {/* Roster */}
        <section className="mt-3 rounded-3xl bg-white/[0.04] border border-white/10 p-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Users2 className="w-4 h-4 text-zinc-300" /> الأعضاء
          </h2>
          <div className="mt-3 flex flex-col divide-y divide-white/[0.06]">
            {members.map((m) => {
              const st = statusOf(m.status)
              const live = hasLiveLocation(m, 60)
              const role = roleFor(m.id)
              return (
                <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-white/[0.07] border border-white/10 grid place-items-center text-xs font-bold text-zinc-200 shrink-0">
                      {(m.name || 'ع').slice(0, 1)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                        <span className="truncate">{m.name || 'عضو'}</span>
                        {m.memberNo && (
                          <span className="shrink-0 text-[9px] px-1.5 py-0.5 rounded bg-white/[0.08] border border-white/10 text-zinc-300 font-bold">
                            {memberNoLabel(m)}
                          </span>
                        )}
                        {m.id === user?.id && <span className="text-zinc-500"> (أنا)</span>}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {st.label} · {m.phone || 'مفيش رقم'} ·{' '}
                        {live ? 'موقع مباشر' : timeAgo(m.updatedAt) || 'لسه جديد'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {m.id !== user?.id && waDigits(m.whatsapp || m.phone) && (
                      <button
                        type="button"
                        onClick={() =>
                          share.whatsapp(
                            waDigits(m.whatsapp || m.phone),
                            `أهلاً ${m.name || ''} — من فريق الطوارئ.`,
                          )
                        }
                        className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 grid place-items-center text-emerald-400 active:scale-95 transition"
                        aria-label="واتساب"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    )}
                    {m.id !== user?.id && digitsOnly(m.phone).length >= 8 && (
                      <a
                        href={`tel:${digitsOnly(m.phone)}`}
                        className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/30 grid place-items-center text-sky-300 active:scale-95 transition"
                        aria-label="اتصال تلفوني"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    )}
                    {isManager && m.id !== user?.id && (
                      <button
                        type="button"
                        onClick={() => navigate(`/call/${m.id}`)}
                        className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-400/30 grid place-items-center text-emerald-400 active:scale-95 transition"
                        aria-label="اتصال مباشر"
                      >
                        <PhoneCall className="w-4 h-4" />
                      </button>
                    )}
                    {isManager && m.id !== user?.id && role !== 'owner' && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ type: 'remove', member: m })}
                        disabled={busy === 'remove:' + m.id || busy === 'perm:' + m.id}
                        className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-400 active:scale-95 transition disabled:opacity-40"
                        aria-label="شيل من الفريق"
                        title="شيل من الفريق"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    )}
                    {isManager && m.id !== user?.id && role !== 'owner' && (
                      <button
                        type="button"
                        onClick={() => setConfirmAction({ type: 'permanentDelete', member: m })}
                        disabled={busy === 'perm:' + m.id || busy === 'remove:' + m.id}
                        className="w-8 h-8 rounded-lg bg-red-500/15 border border-red-400/30 grid place-items-center text-red-400 hover:bg-red-500/25 active:scale-95 transition disabled:opacity-40"
                        aria-label="حذف نهائي"
                        title="حذف العضو نهائيًا بكل بياناته"
                      >
                        {busy === 'perm:' + m.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    )}
                    {role === 'owner' && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-secondary/20 text-secondary font-bold">
                        مسؤول
                      </span>
                    )}
                    {role === 'admin' && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/10 text-zinc-200 font-bold">
                        مساعد
                      </span>
                    )}
                    <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                  </div>
                </div>
              )
            })}
            {members.length === 0 && <p className="text-[11px] text-zinc-500 py-3">لا يوجد أعضاء بعد.</p>}
          </div>
        </section>

        {/* Members a manager took off the roster */}
        {isManager && removedMembers.length > 0 && (
          <section className="mt-3 rounded-3xl bg-white/[0.03] border border-white/[0.07] p-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <UserMinus className="w-4 h-4 text-zinc-400" /> مش في القايمة
            </h2>
            <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
              دول اتشالوا من قايمة الفريق فمش بيوصلهم استدعاء ومش بيظهروا على الخريطة.
            </p>
            <div className="mt-3 flex flex-col divide-y divide-white/[0.06]">
              {removedMembers.map((m) => {
                const role = roleFor(m.id)
                return (
                  <div key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                    <p className="text-xs text-zinc-300 truncate">{m.name || 'عضو'}</p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => restoreMember(m)}
                        disabled={busy === 'restore:' + m.id || busy === 'perm:' + m.id}
                        className="h-8 px-3 rounded-lg bg-white/[0.08] border border-white/10 text-zinc-200 text-[10px] font-bold flex items-center gap-1 disabled:opacity-50"
                      >
                        <Undo2 className="w-3.5 h-3.5" /> رجّعه
                      </button>
                      {m.id !== user?.id && role !== 'owner' && (
                        <button
                          type="button"
                          onClick={() => setConfirmAction({ type: 'permanentDelete', member: m })}
                          disabled={busy === 'perm:' + m.id || busy === 'restore:' + m.id}
                          className="w-8 h-8 rounded-lg bg-red-500/15 border border-red-400/30 grid place-items-center text-red-400 hover:bg-red-500/25 active:scale-95 transition disabled:opacity-40"
                          aria-label="حذف نهائي"
                          title="حذف العضو نهائيًا بكل بياناته"
                        >
                          {busy === 'perm:' + m.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {!isOwner && (
          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'leave' })}
            disabled={busy === 'leave'}
            className="mt-3 w-full h-11 rounded-2xl bg-white/[0.04] border border-white/10 text-zinc-400 text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <LogOut className="w-4 h-4" />
            خروج من الفريق
          </button>
        )}

        <button
          type="button"
          onClick={() => setAccountOpen(true)}
          className="mt-3 w-full h-12 rounded-2xl bg-white/[0.06] border border-white/10 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-2"
        >
          <LogIn className="w-4 h-4" />
          الحساب / تسجيل الخروج
        </button>
        <p className="text-[10px] text-zinc-600 text-center mt-3">
          {user?.email || 'عضو'} · الحساب مربوط بجهازك وبياناتك محفوظة في السحابة
        </p>
      </div>

      {/* Account modal */}
      {accountOpen && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm grid place-items-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-zinc-900 border border-white/15 p-5 shadow-2xl">
            <h3 className="font-display text-base text-white">إدارة الحساب</h3>
            <p className="text-xs text-zinc-400 mt-1 truncate" dir="ltr">
              {user?.email || ''}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={async () => {
                  setAccountOpen(false)
                  try {
                    await auth.signOut()
                    await auth.signIn()
                  } catch {
                    setErr('تعذر تبديل الحساب')
                  }
                }}
                className="h-11 rounded-2xl bg-white/[0.08] border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                تبديل حساب جوجل
              </button>
              <button
                type="button"
                onClick={async () => {
                  setAccountOpen(false)
                  try {
                    await auth.signOut()
                  } catch {
                    setErr('تعذر تسجيل الخروج')
                  }
                }}
                className="h-11 rounded-2xl bg-primary/20 border border-primary/40 text-primary text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                تسجيل الخروج
              </button>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                className="h-10 rounded-2xl text-zinc-400 text-xs font-semibold"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation modal for remove / permanentDelete / leave */}
      {confirmAction && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm grid place-items-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-zinc-900 border border-white/15 p-5 shadow-2xl">
            <h3 className="font-display text-base text-white">
              {confirmAction.type === 'permanentDelete'
                ? `حذف ${confirmAction.member?.name || 'العضو'} نهائيًا؟`
                : confirmAction.type === 'remove'
                  ? `شيل ${confirmAction.member?.name || 'العضو'}؟`
                  : 'خروج من الفريق؟'}
            </h3>
            <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
              {confirmAction.type === 'permanentDelete'
                ? 'هيتم مسح العضو من الفريق نهائيًا مع كل بياناته وسجلاته (المهمات، الردود، الرسائل، الاستدعاءات، جهات الاتصال). الإجراء ده لا يمكن التراجع عنه.'
                : confirmAction.type === 'remove'
                  ? 'هيتشال من قايمة الفريق والخريطة والاتصالات والتنبيهات.'
                  : 'مش هتشوف الخريطة ولا الدردشة لحد ما المسؤول يضمّك تاني.'}
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={runConfirmedAction}
                className={`flex-1 h-11 rounded-2xl text-white text-xs font-bold ${
                  confirmAction.type === 'permanentDelete' ? 'bg-red-600 hover:bg-red-500' : 'bg-primary'
                }`}
              >
                {confirmAction.type === 'permanentDelete' ? 'حذف نهائي' : 'تأكيد'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="flex-1 h-11 rounded-2xl bg-white/[0.08] border border-white/10 text-zinc-200 text-xs font-semibold"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
