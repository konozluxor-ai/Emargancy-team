import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Siren,
  Loader2,
  Footprints,
  CheckCircle2,
  XCircle,
  Square,
  X,
  MapPin,
  Clock,
  ShieldCheck,
  BellRing,
  BellOff,
  MessageCircle,
  Trash2,
  Smartphone,
  Send,
  Power,
  Camera,
  BookOpen,
  WifiOff,
  Lightbulb,
  Radar,
  Users2,
  Zap,
  Timer,
  HeartPulse,
  KeyRound,
  UserPlus,
  Inbox,
} from 'lucide-react'
import { push } from '../lib/push'
import { maps } from '../lib/maps'
import { db } from '../lib/db'
import { social } from '../lib/social'
import { outbox } from '../lib/outbox'
import { useLiveShared } from '../lib/useLive'
import { triggerPsychSupport } from '../lib/psychModal'
import OutboxBanner from '../components/OutboxBanner'
import ArrivalTracker from '../components/ArrivalTracker'
import AlertPhotos from '../components/AlertPhotos'
import OfflineReach from '../components/OfflineReach'
import { useTeamPresence } from '../hooks/useTeamPresence'
import { t, timeAgoT, clockT, distT } from '../i18n'
import {
  GROUP,
  ALERT_TYPES,
  alertTypeOf,
  alertHeadlineOf,
  isFresh,
  hasLiveLocation,
  activeMembers,
  RESPONSE_STATES,
  mapAlertResponse,
  fmtDuration,
  clearJoinRequest,
  timeAgo,
} from '../teamStore'
import { isAreaScope, wave2Done, waveCountdownMs, startSecondWave } from '../areas'

export default function AlertsPage({ user, members = [], myName, isManager, keepAwake }) {
  const navigate = useNavigate()
  const { data: alerts, loading } = useLiveShared('alerts', { limit: 40, order: '-createdAt' })
  const { data: pendingRequests } = useLiveShared('joinRequests', {
    filters: { status: 'pending' },
    limit: 20,
    enabled: !!isManager,
  })

  const list = alerts || []
  const team = useMemo(() => activeMembers(members), [members])
  const active = useMemo(() => list.filter((a) => a.status === 'active'), [list])

  // Only the responses that belong to an alert still on screen — the old code
  // pulled 500 rows onto every phone just to show a handful of badges.
  const activeIds = useMemo(() => active.map((a) => a.id), [active])
  const activeKey = activeIds.join('|')
  const { data: responses } = useLiveShared('responses', {
    filters: { alertId: { in: activeIds.length ? activeIds : ['__none__'] } },
    limit: 300,
  })

  const [note, setNote] = useState('')
  const [alertType, setAlertType] = useState('medical')
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [myPos, setMyPos] = useState(null)
  const [diag, setDiag] = useState(null)
  const [pushBusy, setPushBusy] = useState(false)
  const [delBusy, setDelBusy] = useState(null)
  const [waveBusy, setWaveBusy] = useState(null)
  const [clearBusy, setClearBusy] = useState(false)
  const [agoTick, setAgoTick] = useState(0)
  const [missingJoinCode, setMissingJoinCode] = useState(false)
  const [approveBusy, setApproveBusy] = useState('')

  const visibleRequests = useMemo(
    () => (pendingRequests || []).filter((r) => r && r.userId && r.status === 'pending'),
    [pendingRequests],
  )

  async function approvePendingRequest(r) {
    const uid = r.userId || r.id
    if (!uid || approveBusy) return
    setApproveBusy(uid)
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
            removed: false,
            updatedAt: new Date().toISOString(),
          },
          uid,
          { groupId: GROUP, visibleTo: 'group' },
        )
        .catch(() => {})
      setToast(`تمت إضافة ${r.name || 'العضو'} إلى الفريق`)
    } catch {
      setErr('تعذر إضافة العضو — تأكد إنك مسؤول أو مساعد الفريق')
    } finally {
      setApproveBusy('')
    }
  }

  useEffect(() => {
    if (!isManager) {
      setMissingJoinCode(false)
      return undefined
    }
    let alive = true
    db.readSecret('config', 'team', 'code')
      .then((v) => {
        if (alive) setMissingJoinCode(!v)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [isManager])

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

  useEffect(() => {
    setDiag(push.diagnose())
  }, [])

  // كلام "قبل كذا دقيقة" بيتحدّث من غير ما نقرأ أي بيانات تاني
  useEffect(() => {
    const id = setInterval(() => setAgoTick((n) => n + 1), 30 * 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(''), 4200)
    return () => clearTimeout(id)
  }, [toast])

  const mineActive = active.find((a) => a.byId === user?.id)
  const notificationsOff = diag && diag.permission !== 'granted'
  // السجل بيتحسب مرة واحدة لكل تغيير في القايمة، مش مع كل رسمة.
  const history = useMemo(() => list.filter((a) => a.status !== 'active'), [list])
  const closedCount = history.length
  const historySlice = useMemo(() => history.slice(0, 20), [history])

  // مين فاتح التطبيق دلوقتي — اللي مش موجود لازم يوصله رسالة نصية.
  const { onlineIds, ready: presenceReady } = useTeamPresence(user, myName)

  // تجميع الردود مرة واحدة بدل ما نلف على كل الردود لكل استدعاء (كان O(n×m)).
  const responsesByAlert = useMemo(() => {
    const map = new Map()
    for (const r of responses || []) {
      const arr = map.get(r.alertId)
      if (arr) arr.push(r)
      else map.set(r.alertId, [r])
    }
    return map
  }, [responses])
  const EMPTY_RESPONSES = useMemo(() => [], [])
  const responsesFor = (id) => responsesByAlert.get(id) || EMPTY_RESPONSES

  async function enablePush() {
    setPushBusy(true)
    setErr('')
    try {
      const perm = await push.requestPermission()
      if (perm === 'granted') {
        const ok = await push.subscribe()
        setDiag(push.diagnose())
        setToast(ok ? t('التنبيهات اتفعّلت على الجهاز ده') : t('الإذن اتقبل بس التسجيل مكملش — جرّب تاني'))
      } else {
        setErr(t('الإذن مرفوض — فعّل الإشعارات من إعدادات المتصفح'))
      }
    } catch {
      setErr(t('تعذر تفعيل التنبيهات'))
    } finally {
      setPushBusy(false)
    }
  }

  async function installApp() {
    try {
      if (push.isIOS && push.isIOS()) {
        setToast(t('من سفاري: زرار المشاركة ← «إضافة إلى الشاشة الرئيسية»'))
        return
      }
      const res = await push.promptInstall()
      if (res === 'unavailable') setToast(t('افتح التطبيق من رابطه في المتصفح عشان تثبّته'))
    } catch {
      setToast(t('تعذر فتح نافذة التثبيت'))
    }
  }

  async function notifyTeam(title, bodyText) {
    const payload = { title, body: bodyText, url: '#/alerts', sound: 'siren' }
    try {
      const ok = await push.sendToGroup(GROUP, payload)
      if (ok) return
    } catch {
      /* fall through to per-member sends */
    }
    const targets = team.filter((m) => m.id !== user?.id).map((m) => m.id)
    await Promise.allSettled(targets.map((id) => push.send(id, payload)))
  }

  async function fireAlert() {
    setBusy(true)
    setErr('')
    const tType = ALERT_TYPES.find((x) => x.key === alertType) || ALERT_TYPES[0]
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
      const row = {
        kind: 'sos',
        type: alertType,
        text: note.trim() || t('استدعاء عاجل'),
        byId: user.id,
        byName: myName,
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        status: 'active',
        createdAt: new Date().toISOString(),
      }

      let queued = false
      try {
        await db.insertShared('alerts', row, undefined, {
          groupId: GROUP,
          visibleTo: 'group',
        })
      } catch (e) {
        // A real rejection (validation / quota) must be shown, not queued.
        if (e && e.status) throw e
        // No connection: keep the call-out on the phone and send it later.
        await outbox.insertShared('alerts', row, {
          groupId: GROUP,
          visibleTo: 'group',
        })
        queued = true
      }

      setNote('')
      setConfirming(false)
      if (queued) {
        setToast(t('مفيش شبكة — الاستدعاء محفوظ على جهازك وهيتبعت أول ما النت يرجع'))
        return
      }
      setToast(t('تم إرسال الاستدعاء لكل الفريق'))
      await notifyTeam(
        `${t(tType.short)} — ${t('استدعاء عاجل')}`,
        `${myName}: ${t(tType.label)}${row.text && row.text !== t('استدعاء عاجل') ? ' — ' + row.text : ''}`,
      )
    } catch {
      setErr(t('تعذر إرسال الاستدعاء — تأكد من الاتصال وجرّب تاني'))
    } finally {
      setBusy(false)
    }
  }

  // تنبيه تاني لنفس الاستدعاء — للمسؤول والمساعد، لو الفريق ما خدش باله.
  async function reAlert(a) {
    if (!a || busy) return
    setBusy(true)
    setErr('')
    try {
      await notifyTeam(
        `${t(alertTypeOf(a.type).short)} — ${t('استدعاء عاجل')}`,
        `${a.byName || t('عضو')}: ${t('نبّه الفريق تاني')}`,
      )
      setToast(t('تم تنبيه الفريق تاني'))
    } catch {
      setErr(t('تعذر إرسال التنبيه'))
    } finally {
      setBusy(false)
    }
  }

  // الموجة التانية بدري: تنبيه باقي الفريق اللي بره المنطقة.
  async function pushSecondWave(a) {
    if (!a || waveBusy) return
    setWaveBusy(a.id)
    setErr('')
    try {
      await startSecondWave({
        alert: a,
        members: team,
        excludeId: user?.id,
        isManager,
        title: `${t('الموجة التانية')} — ${a.areaName || ''}`,
        body: `${a.byName || t('عضو')}: ${a.text || t('استدعاء عاجل')}`,
      })
      setToast(t('الموجة التانية انطلقت — باقي الفريق اتنبّه'))
    } catch {
      setErr(t('تعذر تنبيه باقي الفريق'))
    } finally {
      setWaveBusy(null)
    }
  }

  async function endMyAlert() {
    if (!mineActive) return
    if (!window.confirm(t('إنهاء الاستدعاء؟ هيقف عند كل الأعضاء.'))) return
    setBusy(true)
    await closeAlert(mineActive.id)
    setBusy(false)
  }

  async function closeAlert(id) {
    try {
      const target = active.find((x) => x.id === id)
      await db.updateShared('alerts', id, {
        status: 'closed',
        closedAt: new Date().toISOString(),
      })
      triggerPsychSupport({ context: 'alert', label: target?.text || '' })
    } catch {
      setErr(t('تعذر إنهاء الاستدعاء'))
    }
  }

  // حذف سجل استدعاء — بإجراء مباشر من المستخدم وتأكيد، وللمسؤول/المساعد أو صاحب الاستدعاء.
  async function deleteAlert(a) {
    if (!a || delBusy || clearBusy) return
    if (!window.confirm(t('حذف الاستدعاء من السجل؟ مش هيظهر تاني عند أي عضو.'))) return
    setErr('')
    setDelBusy(a.id)
    try {
      const ok = await db.deleteShared('alerts', a.id)
      setToast(ok ? t('تم حذف الاستدعاء من السجل') : t('الاستدعاء مش موجود أصلاً'))
    } catch {
      setErr(t('تعذر الحذف — مسموح للمسؤول والمساعد وصاحب الاستدعاء بس'))
    } finally {
      setDelBusy(null)
    }
  }

  // مسح السجل بالكامل (الاستدعاءات المغلقة الظاهرة) — للمسؤول والمساعد.
  async function clearHistory() {
    if (!isManager || clearBusy) return
    const closed = list.filter((a) => a.status !== 'active')
    if (!closed.length) return
    if (!window.confirm(t('مسح السجل كله؟ {n} استدعاء هيتم حذفهم.', { n: closed.length }))) return
    setErr('')
    setClearBusy(true)
    let done = 0
    let failed = 0
    for (const a of closed) {
      try {
        await db.deleteShared('alerts', a.id)
        done += 1
      } catch {
        failed += 1
      }
    }
    setClearBusy(false)
    if (failed) setErr(t('تم حذف {done} و{failed} فشل حذفهم', { done, failed }))
    else setToast(t('تم مسح {n} استدعاء من السجل', { n: done }))
  }

  async function respond(alertId, state) {
    try {
      await mapAlertResponse(alertId, user, myName, state)
      setToast(t('تم تسجيل استجابتك'))
      if (state === 'arrived') {
        const target = active.find((x) => x.id === alertId)
        triggerPsychSupport({ context: 'alert', label: target?.text || '' })
      }
    } catch (e) {
      // خطأ من غير status = الشبكة قطعت (الاستجابات مش بتتصف في الطابور).
      setErr(
        e && e.status
          ? t('تعذر تسجيل الاستجابة')
          : t('مفيش نت — مش قادر أسجّل استجابتك دلوقتي، جرّب أول ما الشبكة ترجع.'),
      )
    }
  }

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-5">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl md:text-3xl text-white">{t('الاستدعاء')}</h1>
            <p className="text-xs text-gray-400 mt-1">
              {t('اضغط الزرار الأحمر لما تحتاج الفريق فورًا.')}
            </p>
          </div>
          {active.length > 0 && (
            <span className="shrink-0 mt-1 text-[11px] font-bold text-primary bg-primary/10 border border-primary/30 rounded-full px-3 py-1.5 flex items-center gap-1.5">
              <Siren className="w-3.5 h-3.5" />
              {t('{n} نشط', { n: active.length })}
            </span>
          )}
        </header>

        {isManager && visibleRequests.length > 0 && (
          <div className="mt-4 rounded-2xl bg-amber-400/10 border border-amber-300/35 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                <Inbox className="w-4 h-4" /> طلبات انضمام جديدة ({visibleRequests.length})
              </p>
              <button
                type="button"
                onClick={() => navigate('/team')}
                className="text-[11px] font-semibold text-amber-200 underline underline-offset-4 cursor-pointer"
              >
                صفحة الفريق
              </button>
            </div>
            <div className="mt-2.5 flex flex-col gap-2">
              {visibleRequests.map((r) => {
                const uid = r.userId || r.id
                return (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-black/35 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{r.name || 'عضو جديد'}</p>
                      <p className="text-[10px] text-zinc-400 truncate">
                        {r.email || r.phone || 'مستخدم جديد'} · {timeAgo(r.at) || 'الآن'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => approvePendingRequest(r)}
                      disabled={approveBusy === uid}
                      className="shrink-0 h-8 px-3 rounded-lg bg-amber-400 text-black text-[11px] font-bold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      {approveBusy === uid ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                      إضافة
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {isManager && missingJoinCode && (
          <div className="mt-4 rounded-2xl bg-secondary/10 border border-secondary/35 px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 min-w-0">
              <KeyRound className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white">لم يتم إضافة كود انضمام للفريق بعد</p>
                <p className="text-[11px] text-zinc-300 mt-0.5 leading-relaxed">
                  أضف كودًا الآن لتتمكن من إرساله للناس للدخول إلى الفريق.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/team')}
              className="shrink-0 h-9 px-3.5 rounded-xl bg-secondary text-zinc-900 text-[11px] font-bold cursor-pointer"
            >
              إضافة كود
            </button>
          </div>
        )}

        {/* The whole point of the app is the alert reaching a phone — so say so
            when this device is not registered. */}
        {notificationsOff && (
          <div className="mt-4 rounded-2xl bg-amber-400/10 border border-amber-300/30 px-4 py-3 flex items-start gap-3">
            <BellOff className="w-4 h-4 text-amber-300 mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-amber-200">
                {t('التنبيهات مش مفعّلة على الجهاز ده')}
              </p>
              <p className="text-[11px] text-amber-200/70 mt-1 leading-relaxed">
                {t('من غيرها الاستدعاء مش هيوصل غير والتطبيق مفتوح.')}
              </p>
            </div>
            <button
              onClick={enablePush}
              disabled={pushBusy}
              className="shrink-0 h-9 px-3 rounded-xl bg-amber-400 text-black text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-60"
            >
              {pushBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <BellRing className="w-3.5 h-3.5" />}
              {t('تفعيل')}
            </button>
          </div>
        )}

        {/* التنبيه في الخلفية: الحقيقة كاملة عن التطبيق مقفول والموبايل مقفول */}
        <section className="mt-4 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
              <Smartphone className="w-4 h-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white">
                {t('تنبيه في الخلفية والتطبيق مقفول')}
              </p>
              <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                {t('التنبيه بيوصل كإشعار على الموبايل حتى لو التطبيق مقفول — لازم التطبيق يكون متثبّت على الشاشة. لو الموبايل نفسه مقفول (مطفي) مفيش أي تطبيق يقدر يرن.')}
              </p>
              <div className="flex flex-wrap gap-2 mt-2.5">
                {notificationsOff && (
                  <button
                    onClick={enablePush}
                    disabled={pushBusy}
                    className="h-8 px-3 rounded-xl bg-primary/20 border border-primary/40 text-primary text-[11px] font-bold flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <BellRing className="w-3.5 h-3.5" /> {t('تفعيل')}
                  </button>
                )}
                <button
                  onClick={installApp}
                  className="h-8 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5"
                >
                  <Smartphone className="w-3.5 h-3.5" /> {t('تثبيت التطبيق')}
                </button>
              </div>
              {diag && diag.hint && (
                <p className="text-[10px] text-gray-500 mt-2 leading-relaxed">{diag.hint}</p>
              )}
              <p className="text-[10px] text-gray-600 mt-1.5 leading-relaxed">
                {t('الموقع المباشر بيبعت بس والتطبيق مفتوح — مفيش تتبع في الخلفية بعد إغلاقه.')}
              </p>
            </div>
          </div>
        </section>

        {/* التشغيل المستمر: الشاشة مش هتقفل وانت فاتح التطبيق، وتغيير الشبكة
            بين الواي فاي والبيانات مايقفلش التطبيق ولا يقطع اللي بتعمله. */}
        <section className="mt-3 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-400/15 border border-emerald-300/30 grid place-items-center">
              <Power className="w-4 h-4 text-emerald-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-white">
                  {t('تشغيل مستمر')}{' '}
                  <span className={`text-[10px] font-semibold ${keepAwake?.enabled ? 'text-emerald-300' : 'text-gray-500'}`}>
                    {keepAwake?.enabled ? t('مفعّل') : t('متوقف')}
                  </span>
                </p>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!!keepAwake?.enabled}
                  onClick={() => keepAwake && keepAwake.setEnabled(!keepAwake.enabled)}
                  className={`shrink-0 w-11 h-6 rounded-full transition relative ${
                    keepAwake?.enabled ? 'bg-emerald-400' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      keepAwake?.enabled ? 'left-[1.4rem]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
              <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                {t(
                  'الشاشة مش هتقفل وإنت فاتح التطبيق، ولو الشبكة اتغيّرت بين الواي فاي والبيانات التطبيق بيكمّل من غير ما يقفل.',
                )}
              </p>
              {keepAwake?.enabled && keepAwake?.locked && (
                <p className="text-[10px] text-emerald-300/80 mt-1.5 leading-relaxed">
                  {t('الشاشة هتفضل شغالة لحد ما توقف التشغيل المستمر.')}
                </p>
              )}
              {keepAwake?.enabled && (!keepAwake?.supported || keepAwake?.denied) && (
                <p className="text-[10px] text-gray-500 mt-1.5 leading-relaxed">
                  {t('منع إطفاء الشاشة مش مدعوم في المتصفح ده — سيب التطبيق مفتوح والشاحن موصول.')}
                </p>
              )}
              <p className="text-[10px] text-gray-600 mt-1.5 leading-relaxed">
                {t(
                  'الخلفية: النظام بيسمح بالتنبيهات بس. تشغيل دائم بعد إغلاق التطبيق مش مسموح لأي تطبيق ويب، والموبايل المطفي مفيش حاجة بتشتغل عليه.',
                )}
              </p>
            </div>
          </div>
        </section>

        <OutboxBanner />

        {/* Big call button */}
        <div className="mt-6 flex flex-col items-center">
          {!confirming ? (
            <div className="w-full flex items-stretch justify-center gap-3">
              <button
                onClick={() => setConfirming(true)}
                disabled={!!mineActive}
                className="relative w-44 h-44 md:w-56 md:h-56 rounded-full bg-gradient-to-b from-red-500 to-red-700 shadow-[0_20px_60px_-15px_rgba(239,68,68,0.6)] grid place-items-center active:scale-[0.98] transition disabled:opacity-50 ring-pulse"
              >
                <div className="flex flex-col items-center px-2">
                  <Siren className="w-12 h-12 md:w-14 md:h-14 text-white" strokeWidth={2.4} />
                  <span className="font-display text-lg md:text-xl text-white mt-2">
                    {mineActive ? t('استدعاء نشط') : t('استدعِ الفريق')}
                  </span>
                  <span className="text-[11px] text-white/70 mt-1 text-center">
                    {mineActive ? t('الفريق مستجيب') : t('اضغط للإرسال')}
                  </span>
                </div>
              </button>

              {/* زرار «انتهاء» جنب زرار الاستغاثة — بينهي استدعاءك وبيوقف الصفارة عند الكل */}
              <button
                onClick={endMyAlert}
                disabled={!mineActive || busy}
                className={`w-20 md:w-24 rounded-[2rem] border grid place-items-center transition active:scale-[0.97] ${
                  mineActive
                    ? 'bg-white/[0.07] border-white/25 text-white'
                    : 'bg-white/[0.03] border-white/10 text-zinc-600'
                } disabled:opacity-60`}
              >
                <span className="flex flex-col items-center gap-2">
                  {busy && mineActive ? (
                    <Loader2 className="w-7 h-7 animate-spin" />
                  ) : (
                    <Square className="w-7 h-7" strokeWidth={2.4} />
                  )}
                  <span className="font-display text-base">{t('انتهاء')}</span>
                  <span className="text-[9px] leading-tight text-center px-1 opacity-70">
                    {mineActive ? t('ينهي الاستغاثة') : t('مفيش استدعاء')}
                  </span>
                </span>
              </button>
            </div>
          ) : (
            <div className="w-full rounded-3xl bg-white/[0.05] border border-primary/30 p-4 rise">
              <p className="text-sm font-semibold text-white">{t('إرسال استدعاء عاجل؟')}</p>
              <p className="text-xs text-gray-400 mt-1">
                {t('هيوصل لسيرينة كل الأعضاء وتنبيه على موبايلاتهم.')}
              </p>
              <p className="text-[11px] text-gray-400 mt-3 mb-1.5 font-semibold">{t('نوع الاستغاثة')}</p>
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
              <div className="flex gap-2 mt-4">
                <button
                  onClick={fireAlert}
                  disabled={busy}
                  className="flex-1 h-12 rounded-2xl bg-primary text-white font-bold flex items-center justify-center gap-2 active:scale-[0.99] transition disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Siren className="w-5 h-5" />}
                  {t('أرسل الاستدعاء')}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  className="w-24 h-12 rounded-2xl bg-white/[0.07] border border-white/10 text-gray-300 text-sm font-semibold"
                >
                  {t('إلغاء')}
                </button>
              </div>
            </div>
          )}
          {err && <p className="mt-3 text-xs text-primary text-center">{err}</p>}
          {toast && <p className="mt-3 text-xs text-emerald-400 text-center">{toast}</p>}
        </div>

        {/* رصد الكوارث القريبة — بلاغ بضغطة، موقع تلقائي، وتنبيه للفريق كله */}
        <button
          onClick={() => navigate('/disaster')}
          className="mt-5 w-full rounded-2xl bg-red-500/10 border border-red-400/30 hover:bg-red-500/[0.15] p-3.5 flex items-start gap-3 text-start active:scale-[0.99] transition"
        >
          <span className="w-10 h-10 shrink-0 rounded-xl bg-red-500/20 border border-red-400/40 grid place-items-center">
            <Radar className="w-4 h-4 text-red-300" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold text-white">
              {t('رصد الكوارث القريبة')}
            </span>
            <span className="block text-[10px] text-gray-400 mt-1 leading-relaxed">
              {t('كارثة حواليك؟ بلّغ بضغطة — الموقع بيتحدد تلقائي والتنبيه بيوصل كل الفريق.')}
            </span>
          </span>
        </button>

        {/* استدعاء خاص حسب المنطقة — المنطقة الأول وبعدها باقي الفريق */}
        <button
          onClick={() => navigate('/alerts/area')}
          className="mt-3 w-full rounded-2xl bg-primary/[0.08] border border-primary/30 hover:bg-primary/[0.14] p-3.5 flex items-start gap-3 text-start active:scale-[0.99] transition"
        >
          <span className="w-10 h-10 shrink-0 rounded-xl bg-primary/20 border border-primary/40 grid place-items-center">
            <Users2 className="w-4 h-4 text-primary" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold text-white">{t('استدعاء خاص')}</span>
            <span className="block text-[10px] text-gray-400 mt-1 leading-relaxed">
              {t('حسب المنطقة — اللي جوه المنطقة يوصلهم التنبيه الأول، وبعدها باقي الفريق.')}
            </span>
          </span>
          <Timer className="w-4 h-4 text-primary/70 mt-0.5 shrink-0" />
        </button>

        {/* التوجيه والمساعدة الميدانية + دليل الإسعافات + نصائح عامة */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/alerts/document')}
            className="rounded-2xl bg-white/[0.04] border border-white/10 hover:border-primary/40 hover:bg-white/[0.07] p-3.5 flex items-start gap-3 text-start active:scale-[0.99] transition"
          >
            <span className="w-10 h-10 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
              <Camera className="w-4 h-4 text-primary" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-bold text-white">{t('التوجيه والمساعدة الميدانية')}</span>
              <span className="block text-[10px] text-gray-400 mt-1 leading-relaxed">
                {t('صوّر الحدث قبل الاستدعاء — الصور بتوصل الفريق مع الاستدعاء.')}
              </span>
            </span>
          </button>

          <button
            onClick={() => navigate('/firstaid')}
            className="rounded-2xl bg-white/[0.04] border border-white/10 hover:border-emerald-400/40 hover:bg-white/[0.07] p-3.5 flex items-start gap-3 text-start active:scale-[0.99] transition"
          >
            <span className="w-10 h-10 shrink-0 rounded-xl bg-emerald-500/15 border border-emerald-400/30 grid place-items-center">
              <BookOpen className="w-4 h-4 text-emerald-300" />
            </span>
            <span className="min-w-0">
              <span className="block text-[13px] font-bold text-white">
                {t('افتح الدليل')} — {t('دليل الإسعافات الأولية')}
              </span>
              <span className="block text-[10px] text-gray-400 mt-1 leading-relaxed">
                {t('الدليل محفوظ جوه التطبيق — بيفتح ويشتغل من غير شبكة.')}
              </span>
            </span>
          </button>

          <button
            onClick={() => navigate('/tips')}
            className="sm:col-span-2 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-amber-400/40 hover:bg-white/[0.07] p-3.5 flex items-start gap-3 text-start active:scale-[0.99] transition"
          >
            <span className="w-10 h-10 shrink-0 rounded-xl bg-amber-500/15 border border-amber-400/30 grid place-items-center">
              <Lightbulb className="w-4 h-4 text-amber-300" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-white">{t('نصائح عامة')}</span>
              <span className="block text-[10px] text-gray-400 mt-1 leading-relaxed">
                {t(
                  'حوادث شائعة وإزاي تتصرف فيها — التصرف الصح والممنوع في كل حالة، من غير نت.',
                )}
              </span>
            </span>
          </button>
        </div>

        {/* الشغل من غير نت — بصراحة: إيه اللي بيشتغل وإيه اللي لأ */}
        <section className="mt-3 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex items-start gap-3">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-sky-500/15 border border-sky-400/30 grid place-items-center">
            <WifiOff className="w-4 h-4 text-sky-300" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white">{t('الشغل من غير نت')}</p>
            <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">
              {t(
                'من غير نت: الاستدعاء بيتحفظ على جهازك ويتصعّد أول ما الشبكة ترجع، والرسائل النصية بتوصل من موبايلك عادي. الخريطة والدردشة والصور بتحتاج نت.',
              )}
            </p>
          </div>
        </section>

        {/* Active alerts */}
        <section className="mt-8">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            {t('استدعاءات نشطة')}
          </h2>
          {active.length === 0 ? (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-6 text-center">
              <p className="text-xs text-gray-400">{t('مفيش استدعاء نشط — الفريق في وضع طبيعي.')}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3" key={activeKey}>
              {active.map((a) => {
                const rs = responsesFor(a.id)
                const mineRow = rs.find((r) => r.userId === user?.id)
                const dist =
                  myPos && typeof a.lat === 'number' && typeof a.lng === 'number'
                    ? maps.distance(myPos.lat, myPos.lng, a.lat, a.lng)
                    : null
                return (
                  <div key={a.id} className="rounded-3xl bg-primary/10 border border-primary/30 p-4 rise">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white bg-black/40 border border-white/15 rounded-full px-2.5 py-1 mb-1.5">
                          <Siren className="w-3 h-3 text-primary" />
                          {a.via === 'chat'
                            ? t(alertHeadlineOf(a))
                            : t(alertTypeOf(a.type).label)}
                        </span>
                        {isAreaScope(a) && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-primary bg-primary/15 border border-primary/30 rounded-full px-2.5 py-1 mb-1.5 ms-1.5">
                            <Users2 className="w-3 h-3" />
                            {t('استدعاء خاص')} · {a.areaName || t('منطقة')}
                          </span>
                        )}
                        <p className="font-display text-lg text-white truncate">{a.byName || t('عضو')}</p>
                        <p className="text-xs text-gray-300 mt-1 leading-relaxed">{a.text}</p>
                        <p className="text-[11px] text-gray-500 mt-1.5 flex items-center gap-2 flex-wrap">
                          <Clock className="w-3 h-3" />
                          {clockT(a.createdAt)} · {timeAgoT(a.createdAt)}
                          {dist != null && (
                            <span className="flex items-center gap-1 text-primary">
                              <MapPin className="w-3 h-3" /> {distT(dist)}
                            </span>
                          )}
                          <span className="hidden">{agoTick}</span>
                        </p>
                      </div>
                      {(a.byId === user?.id || isManager) && (
                        <button
                          onClick={() => closeAlert(a.id)}
                          className="shrink-0 w-9 h-9 rounded-xl bg-black/30 grid place-items-center text-gray-300"
                          aria-label={t('إنهاء الاستدعاء')}
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mt-3">
                      {Object.entries(RESPONSE_STATES).map(([key, cfg]) => {
                        const Icon =
                          key === 'going'
                            ? Footprints
                            : key === 'arrived'
                              ? CheckCircle2
                              : key === 'busy'
                                ? Clock
                                : XCircle
                        const selected = mineRow?.state === key
                        return (
                          <button
                            key={key}
                            onClick={() => respond(a.id, key)}
                            className={`h-9 px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border transition ${
                              selected
                                ? 'bg-white text-gray-900 border-white'
                                : 'bg-white/[0.06] border-white/10 text-gray-300'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {t(cfg.label)}
                          </button>
                        )
                      })}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {typeof a.lat === 'number' && typeof a.lng === 'number' && (
                        <>
                          <button
                            onClick={() => navigate(`/map?alert=${a.id}`)}
                            className="h-9 px-3 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            {t('افتح الموقع على الخريطة')}
                          </button>
                          <button
                            onClick={() => navigate(`/map?alert=${a.id}&nearby=hospital`)}
                            className="h-9 px-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition"
                          >
                            <HeartPulse className="w-3.5 h-3.5" />
                            {t('أقرب مستشفى')}
                          </button>
                        </>
                      )}
                      {isManager && (
                        <button
                          onClick={() => reAlert(a)}
                          disabled={busy}
                          className="h-9 px-3 rounded-xl bg-primary/15 border border-primary/30 text-primary text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {t('نبّه الفريق تاني')}
                        </button>
                      )}
                      {isManager && (
                        <button
                          onClick={() => navigate('/contacts')}
                          className="h-9 px-3 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.98] transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {t('كلّم اللي ما ردّوش على واتساب')}
                        </button>
                      )}
                    </div>

                    {/* موجات الاستدعاء الخاص — المنطقة الأول وبعدها باقي الفريق */}
                    {isAreaScope(a) && (
                      <div className="mt-3 rounded-2xl bg-black/25 border border-white/10 px-3 py-2.5">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <p className="text-[11px] font-bold text-white flex items-center gap-1.5">
                            <Users2 className="w-3.5 h-3.5 text-primary" />
                            {a.areaName || t('منطقة')}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/20 border border-primary/40 text-primary">
                              {t('الموجة الأولى')}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                wave2Done(a)
                                  ? 'bg-white/[0.08] border-white/20 text-gray-200'
                                  : 'bg-white/[0.03] border-white/10 text-gray-500'
                              }`}
                            >
                              {t('الموجة التانية')}
                            </span>
                          </div>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed">
                          {t('{n} عضو في المنطقة اتنبّهوا الأول', {
                            n: Array.isArray(a.audienceIds) ? a.audienceIds.length : 0,
                          })}
                          {' · '}
                          {wave2Done(a)
                            ? t('باقي الفريق اتنبّه')
                            : waveCountdownMs(a) > 0
                              ? t('باقي الفريق بعد {t}', { t: fmtDuration(waveCountdownMs(a)) })
                              : t('وقت الموجة التانية جه')}
                        </p>
                        {isManager && !wave2Done(a) && (
                          <button
                            onClick={() => pushSecondWave(a)}
                            disabled={waveBusy === a.id}
                            className="mt-2 h-8 px-3 rounded-xl bg-white/[0.08] border border-white/20 text-white text-[10px] font-bold flex items-center gap-1.5 active:scale-[0.97] transition disabled:opacity-60"
                          >
                            {waveBusy === a.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Zap className="w-3.5 h-3.5" />
                            )}
                            {t('حرّك باقي الفريق')}
                          </button>
                        )}
                      </div>
                    )}

                    {/* صور التوثيق اللي اتبعتت مع الاستدعاء */}
                    <AlertPhotos photos={a.photos} />

                    {/* اللي مش فاتح التطبيق — رسالة نصية له من موبايلك */}
                    <OfflineReach
                      alert={a}
                      members={team}
                      onlineIds={onlineIds}
                      ready={presenceReady}
                      meId={user?.id}
                    />

                    {/* عدّاد الوصول: الوقت المنقضي، وقت استجابة كل عضو، والوقت المتوقع لوصول الباقي */}
                    <ArrivalTracker alert={a} responses={rs} team={team} compact={!isManager} />
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* History */}
        <section className="mt-8">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-gray-400" />
              {t('سجل الاستدعاءات')}
            </h2>
            {isManager && closedCount > 0 && (
              <button
                onClick={clearHistory}
                disabled={clearBusy}
                className="shrink-0 h-8 px-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-[11px] font-semibold flex items-center gap-1.5 active:scale-[0.97] transition disabled:opacity-60"
              >
                {clearBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                {t('مسح السجل')}
              </button>
            )}
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-gray-500 text-xs py-6 justify-center">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري التحميل…')}
            </div>
          ) : closedCount === 0 ? (
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-6 text-center">
              <p className="text-xs text-gray-500">{t('لا يوجد سجل بعد.')}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {historySlice.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-200 truncate">
                        {a.via === 'chat'
                          ? t(alertHeadlineOf(a))
                          : t(alertTypeOf(a.type).label)}{' '}
                        · {a.byName || t('عضو')} — {a.text}
                      </p>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {timeAgoT(a.createdAt)} ·{' '}
                        {isFresh(a.closedAt || a.updatedAt, 600) ? t('أُغلق') : t('مؤرشف')}
                      </p>
                      {Array.isArray(a.photos) && a.photos.length > 0 && (
                        <AlertPhotos photos={a.photos} compact />
                      )}
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-[10px] px-2 py-1 rounded-full bg-white/[0.06] text-gray-400">
                        {t('مغلق')}
                      </span>
                      {(isManager || a.byId === user?.id) && (
                        <button
                          onClick={() => deleteAlert(a)}
                          disabled={!!delBusy || clearBusy}
                          title={t('حذف من السجل')}
                          aria-label={t('حذف الاستدعاء من السجل')}
                          className="w-9 h-9 grid place-items-center rounded-xl bg-white/[0.04] border border-white/10 text-gray-400 hover:text-red-300 hover:border-red-400/40 active:scale-[0.95] transition disabled:opacity-50"
                        >
                          {delBusy === a.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
