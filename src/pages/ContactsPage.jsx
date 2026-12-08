import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  MessageCircle,
  Phone,
  MapPin,
  Cake,
  Mail,
  Siren,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  UserRound,
  Radio,
  Lock,
  MessageSquare,
} from 'lucide-react'
import { share } from '../lib/share'
import { maps } from '../lib/maps'
import { useLiveShared } from '../lib/useLive'
import { t, timeAgoT, clockT, distT } from '../i18n'
import {
  activeMembers,
  alertHeadlineOf,
  alertTypeOf,
  contactOf,
  digitsOnly,
  hasLiveLocation,
  looksLocalNumber,
  profileMissing,
  statusOf,
  waDigits,
  appUrl,
} from '../teamStore'
import WirelessPage from './WirelessPage'
import ChatPanel from '../components/ChatPanel'

function ContactButton({ label, Icon, onClick, href, tone = 'neutral', disabled }) {
  const cls = {
    wa: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
    call: 'bg-sky-500/15 border-sky-400/30 text-sky-300',
    neutral: 'bg-white/[0.06] border-white/10 text-zinc-300',
  }[tone]
  const inner = (
    <>
      <Icon className="w-3.5 h-3.5" />
      {label}
    </>
  )
  const base = `h-9 px-3 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 ${cls} ${
    disabled ? 'opacity-40 pointer-events-none' : 'active:scale-[0.98] transition'
  }`
  if (href) {
    return (
      <a href={href} className={base}>
        {inner}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={base}>
      {inner}
    </button>
  )
}

export default function ContactsPage({ user, members = [], isManager, myName }) {
  const navigate = useNavigate()
  const team = useMemo(() => activeMembers(members), [members])
  const [params, setParams] = useSearchParams()
  const [tab, setTabState] = useState(() => {
    const q = params.get('tab')
    return q === 'chat' || q === 'wireless' ? q : 'contacts'
  })
  // التاب المفتوح يتسجل في الرابط عشان إشعار رسالة جديدة يفتح الدردشة على طول
  const setTab = (next) => {
    setTabState(next)
    setParams(next === 'contacts' ? {} : { tab: next }, { replace: true })
  }
  // لو الإشعار وصلك وانت أصلاً في الصفحة، الرابط بيلفتح التاب الصح
  useEffect(() => {
    const q = params.get('tab')
    if (q === 'chat' || q === 'wireless') setTabState(q)
    else if (!q) setTabState('contacts')
  }, [params])
  const { data: alerts } = useLiveShared('alerts', { limit: 10, order: '-createdAt' })
  const activeAlert = (alerts || []).find(
    (a) => a.status === 'active' && (!a.kind || a.kind === 'sos'),
  )

  const { data: responses, loading: respLoading } = useLiveShared('responses', {
    filters: { alertId: activeAlert?.id || '__none__' },
    limit: 300,
  })

  const [toast, setToast] = useState('')
  const [myPos, setMyPos] = useState(null)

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

  const respondedIds = new Set((responses || []).map((r) => r.userId))
  const notResponded =
    activeAlert && isManager
      ? team.filter((m) => !respondedIds.has(m.id) && m.id !== user?.id)
      : []

  function messageFor(member) {
    if (!activeAlert) {
      return t('أهلاً {n} — محتاجين نتواصل معاك بخصوص الفريق.', { n: member.name || '' })
    }
    const type = alertTypeOf(activeAlert.type)
    const parts = [
      t('استغاثة {t}', { t: t(type.label) }),
      t('{n} أطلق استدعاء الساعة {c}', {
        n: activeAlert.byName || t('عضو'),
        c: clockT(activeAlert.createdAt),
      }),
      activeAlert.text ? t('التفاصيل: {d}', { d: activeAlert.text }) : '',
      t('لسه مفيش رد منك — طمّنّا عليك.'),
      t('افتح التطبيق: {u}', { u: appUrl() }),
    ].filter(Boolean)
    return parts.join(' — ')
  }

  function openWhatsApp(member) {
    const num = waDigits(member.whatsapp || member.phone)
    if (!num) {
      setToast(t('مفيش رقم واتساب مسجّل للعضو ده'))
      return
    }
    share.whatsapp(num, messageFor(member))
  }

  function Card({ m }) {
    const c = contactOf(m)
    const st = statusOf(m.status)
    const missing = profileMissing(m)
    const live = hasLiveLocation(m, 120)
    // بيانات العضو الشخصية (هاتف/واتساب/ميلاد/عنوان) للمسؤول والمساعد بس —
    // وكل عضو بيشوف بياناته هو.
    const canSeeDetails = isManager || m.id === user?.id
    const dist =
      canSeeDetails && live && myPos
        ? maps.distance(myPos.lat, myPos.lng, m.lat, m.lng)
        : null
    const r = (responses || []).find((x) => x.userId === m.id)
    return (
      <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white/[0.07] border border-white/10 grid place-items-center text-xs font-bold text-zinc-200 shrink-0">
              {(m.name || '؟').slice(0, 1)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate flex items-center gap-1.5">
                <span className="truncate">{m.name || t('عضو')}</span>
                {m.id === user?.id && <span className="text-zinc-500"> {t('(أنا)')}</span>}
                {live && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isManager) return
                      navigate(`/map?member=${m.id}`)
                    }}
                    aria-label={t('على الخريطة')}
                    title={t('على الخريطة')}
                    className={`shrink-0 grid place-items-center ${
                      isManager ? 'text-emerald-400' : 'text-emerald-400/40'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                  </button>
                )}
              </p>
              <p className="text-[10px] text-zinc-500 flex items-center gap-1.5 flex-wrap">
                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                {t(st.label)}
                {dist != null && (
                  <span className="text-primary">{t('· يبعد {d}', { d: distT(dist) })}</span>
                )}
                {r && activeAlert ? (
                  <span className="text-emerald-400">
                    {t('· رد: {s}', {
                      s:
                        r.state === 'going'
                          ? t('في الطريق')
                          : r.state === 'arrived'
                            ? t('وصلت')
                            : r.state === 'busy'
                              ? t('مشغول')
                              : t('مش قادر'),
                    })}
                  </span>
                ) : activeAlert ? (
                  <span className="text-amber-300">{t('· لم يرد')}</span>
                ) : null}
              </p>
            </div>
          </div>
          {canSeeDetails && (
            <div className="flex items-center gap-1.5 shrink-0">
              <ContactButton
                label={t('واتساب')}
                Icon={MessageCircle}
                tone="wa"
                onClick={() => openWhatsApp(m)}
                disabled={!c.whatsapp}
              />
              <ContactButton
                label={t('اتصال')}
                Icon={Phone}
                tone="call"
                href={c.phone ? `tel:${c.phone}` : undefined}
                disabled={!c.phone}
              />
            </div>
          )}
        </div>

        {canSeeDetails ? (
          <>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-zinc-400">
              <span className="flex items-center gap-1" dir="ltr">
                <Phone className="w-3 h-3" />
                {c.phone || t('مفيش رقم هاتف')}
              </span>
              <span className="flex items-center gap-1" dir="ltr">
                <MessageCircle className="w-3 h-3" />
                {c.whatsapp || t('مفيش رقم واتساب')}
              </span>
              <span className="flex items-center gap-1">
                <Cake className="w-3 h-3" />
                {m.birthdate || t('تاريخ الميلاد غير مسجّل')}
              </span>
              {c.address && (
                <span className="flex items-center gap-1 min-w-0">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{c.address}</span>
                </span>
              )}
            </div>

            {missing.length > 0 && (
              <p className="mt-2 text-[10px] text-amber-300/90 flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                {t('ناقص: {list} — لازم يتسجل عشان نقدر نوصله على واتساب.', {
                  list: missing.map((x) => t(x)).join(' · '),
                })}
              </p>
            )}
            {looksLocalNumber(m.whatsapp || m.phone) && (
              <p className="mt-1 text-[10px] text-zinc-500">
                {t('الرقم بصيغة محلية (بيبدأ بصفر) — واتساب ممكن ميفتحش. الصح: 201012345678.')}
              </p>
            )}
          </>
        ) : (
          <p className="mt-2 text-[10px] text-zinc-500 flex items-center gap-1.5">
            <Lock className="w-3 h-3 shrink-0" />
            {t('بيانات التواصل بتظهر للمسؤول والمساعد بس.')}
          </p>
        )}
      </div>
    )
  }

  const isChat = tab === 'chat'
  return (
    <div className="h-full flex flex-col app-surface">
      <div className="shrink-0 px-4 md:px-8 pt-5">
        <div className="max-w-3xl mx-auto w-full">
        <header>
          <h1 className="font-display text-2xl md:text-3xl text-white">
            {tab === 'wireless'
              ? t('اللاسلكي')
              : tab === 'chat'
                ? t('الدردشة')
                : t('التواصل المباشر')}
          </h1>
          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
            {tab === 'wireless'
              ? t('موجات وقنوات داخل الفريق — اضبط على قناة واتكلم مع اللي عليها.')
              : tab === 'chat'
                ? t('نفس محادثة الفريق بالظبط — متاحة من هنا على طول.')
                : t('لو حد مردّش على الاستدعاء، كلّمه على واتساب أو بالموبايل من هنا على طول.')}
          </p>
        </header>

        {/* تابات الصفحة: التواصل / اللاسلكي / الدردشة */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setTab('contacts')}
            className={`flex-1 h-10 rounded-2xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 ${
              tab === 'contacts'
                ? 'bg-white text-gray-900 border-white'
                : 'bg-white/[0.04] text-zinc-300 border-white/10'
            }`}
          >
            <UserRound className="w-3.5 h-3.5" />
            {t('تواصل')}
          </button>
          <button
            onClick={() => setTab('wireless')}
            className={`flex-1 h-10 rounded-2xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 ${
              tab === 'wireless'
                ? 'bg-emerald-500 text-black border-emerald-400'
                : 'bg-white/[0.04] text-emerald-200/80 border-emerald-400/25'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {t('اللاسلكي')}
          </button>
          <button
            onClick={() => setTab('chat')}
            className={`flex-1 h-10 rounded-2xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 ${
              tab === 'chat'
                ? 'bg-sky-500 text-black border-sky-400'
                : 'bg-white/[0.04] text-sky-200/80 border-sky-400/25'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {t('الدردشة')}
          </button>
        </div>
        </div>
      </div>

      {isChat ? (
        <div className="flex-1 min-h-0 mt-3 pb-[calc(3.4rem+env(safe-area-inset-bottom,0px))] md:pb-0">
          <ChatPanel
            user={user}
            myName={myName || team.find((m) => m.id === user?.id)?.name || ''}
            members={team}
            isManager={isManager}
            compact
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
          <div className="max-w-3xl mx-auto w-full">
        {tab === 'wireless' ? (
          <div className="mt-4">
            <WirelessPage
              user={user}
              myName={myName || team.find((m) => m.id === user?.id)?.name || ''}
              members={team}
              isManager={isManager}
            />
          </div>
        ) : (
          <>
            {toast && (
              <div className="mt-4 rounded-2xl bg-amber-400/10 border border-amber-300/30 px-4 py-2.5">
                <p className="text-xs text-amber-200">{toast}</p>
              </div>
            )}

            {activeAlert ? (
              <div className="mt-4 rounded-2xl bg-primary/10 border border-primary/30 px-4 py-3">
                <p className="text-[11px] font-bold text-white flex items-center gap-1.5">
                  <Siren className="w-3.5 h-3.5 text-primary" />
                  {activeAlert.via === 'chat'
                    ? `${t(alertHeadlineOf(activeAlert))} · ${clockT(activeAlert.createdAt)}`
                    : t('استغاثة نشطة · {t} · {c}', {
                        t: t(alertTypeOf(activeAlert.type).label),
                        c: clockT(activeAlert.createdAt),
                      })}
                </p>
                <p className="text-[10px] text-zinc-400 mt-1">
                  {t('من {n} — {a}', {
                    n: activeAlert.byName || t('عضو'),
                    a: timeAgoT(activeAlert.createdAt),
                  })}
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-3">
                <p className="text-[11px] text-zinc-400">
                  {t('مفيش استغاثة نشطة دلوقتي — القايمة دي لبيانات التواصل مع كل عضو في الفريق.')}
                </p>
              </div>
            )}

            {!isManager && (
              <div className="mt-3 rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-zinc-500 mt-0.5 shrink-0" />
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  {t('بيانات التواصل بتظهر للمسؤول والمساعد بس.')}
                </p>
              </div>
            )}

            {activeAlert && isManager && (
              <section className="mt-5">
                <h2 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-300" />
                  {t('لسه ما ردّوش على الاستدعاء ({n})', { n: notResponded.length })}
                </h2>
                {respLoading ? (
                  <div className="flex items-center gap-2 text-zinc-500 text-xs py-5 justify-center">
                    <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري التحميل…')}
                  </div>
                ) : notResponded.length === 0 ? (
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <p className="text-[11px] text-emerald-300">{t('كل الأعضاء ردّوا على الاستدعاء.')}</p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {notResponded.map((m) => (
                      <Card key={m.id} m={m} />
                    ))}
                  </div>
                )}
              </section>
            )}

            <section className="mt-6">
              <h2 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <UserRound className="w-4 h-4 text-zinc-300" />
                {t('كل الأعضاء ({n})', { n: team.length })}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {team.map((m) => (
                  <Card key={m.id} m={m} />
                ))}
                {team.length === 0 && (
                  <p className="text-[11px] text-zinc-500 py-3">{t('لا يوجد أعضاء في القايمة بعد.')}</p>
                )}
              </div>
            </section>

            {isManager && (
              <button
                onClick={() => navigate('/team')}
                className="mt-5 w-full h-11 rounded-2xl bg-white/[0.06] border border-white/10 text-zinc-200 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                {t('تعديل البيانات من صفحة الفريق')}
              </button>
            )}

            <p className="mt-5 text-[10px] text-zinc-600 leading-relaxed">
              {t(
                'واتساب بيفتح على جهازك بمحادثة جاهزة انت اللي بتبعتها — التطبيق مش بيبعت رسائل لوحده. الأرقام لازم تكون بالصيغة الدولية (مثال: {n}).',
                { n: digitsOnly('201012345678') },
              )}
            </p>
          </>
        )}
          </div>
        </div>
      )}
    </div>
  )
}
