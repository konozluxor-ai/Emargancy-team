import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PhoneCall, MessageSquare, ShieldCheck, Radio, Info, Search } from 'lucide-react'
import { useLiveShared } from '../lib/useLive'
import { t, timeAgoT, clockT } from '../i18n'
import { statusOf, callStateOf, hasLiveLocation } from '../teamStore'

// One-to-one calls: an admin or assistant picks ONE member to call.
export default function CallsPage({ user, members = [], isManager }) {
  const navigate = useNavigate()
  const { data: calls } = useLiveShared('calls', { limit: 40, order: '-createdAt' })
  const [q, setQ] = useState('')

  const others = useMemo(() => {
    const term = q.trim()
    return members.filter(
      (m) => m.id !== user?.id && (!term || (m.name || '').includes(term)),
    )
  }, [members, user?.id, q])

  const myCalls = (calls || []).filter((c) => c.byId === user?.id || c.toId === user?.id)

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-4xl mx-auto w-full px-4 md:px-8 pt-5">
        <header>
          <h1 className="font-display text-2xl md:text-3xl text-white">{t('المكالمات المباشرة')}</h1>
          <p className="text-xs text-zinc-400 mt-1">
            {isManager
              ? t('اختار عضو واحد واتصل بيه — الاتصال بيرن على جهازه')
              : t('الاتصالات اللي وصلتك من المسؤول أو المساعد')}
          </p>
        </header>

        <div className="mt-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
          <p className="text-[10px] leading-relaxed text-zinc-500">
            {t('مفيش مكالمة صوتية أو فيديو مباشرة في التطبيقات اللي بتشتغل في المتصفح. الاتصال هنا = تنبيه رنين فوري على جهاز العضو + شات خاص بينكم للكلام بالرسائل الصوتية والنص.')}
          </p>
        </div>

        {isManager && (
          <section className="mt-5">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-secondary" /> {t('اختار عضو')}
            </h2>
            <div className="mt-3 flex items-center gap-2 rounded-2xl bg-black/40 border border-white/10 px-3.5">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('ابحث بالاسم…')}
                className="flex-1 min-w-0 h-11 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
              />
            </div>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
              {others.map((m) => {
                const st = statusOf(m.status)
                const live = hasLiveLocation(m, 60)
                return (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-white/[0.07] border border-white/10 grid place-items-center text-sm font-bold text-zinc-200 shrink-0">
                      {(m.name || '؟').slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white truncate">
                        {m.name || t('عضو')}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate flex items-center gap-1.5">
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {t(st.label)} · {live ? t('موقع مباشر') : timeAgoT(m.updatedAt) || t('لسه جديد')}
                      </p>
                    </div>
                    <button
                      onClick={() => navigate(`/call/${m.id}`)}
                      className="shrink-0 h-9 px-3 rounded-xl bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1.5 active:scale-95 transition"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> {t('اتصال')}
                    </button>
                  </div>
                )
              })}
              {others.length === 0 && (
                <p className="text-[11px] text-zinc-500 py-3">
                  {q
                    ? t('مفيش عضو بالاسم ده.')
                    : t('مفيش أعضاء تانيين لسه — ابعت كود الانضمام للفريق.')}
                </p>
              )}
            </div>
          </section>
        )}

        <section className="mt-6">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Radio className="w-4 h-4 text-zinc-300" /> {t('الاتصالات الأخيرة')}
          </h2>
          <div className="mt-3 flex flex-col gap-2">
            {myCalls.map((c) => {
              const outgoing = c.byId === user?.id
              const otherId = outgoing ? c.toId : c.byId
              const otherName = outgoing ? c.toName : c.byName
              const cs = callStateOf(c.status)
              return (
                <button
                  key={c.id}
                  onClick={() => navigate(`/call/${otherId}`)}
                  className="w-full text-start rounded-2xl bg-white/[0.04] border border-white/10 px-3.5 py-3 flex items-center gap-3 active:scale-[0.99] transition"
                >
                  <span className="w-9 h-9 rounded-full bg-white/[0.07] border border-white/10 grid place-items-center shrink-0">
                    {outgoing ? (
                      <PhoneCall className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <MessageSquare className="w-4 h-4 text-secondary" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-white truncate">
                      {otherName || t('عضو')}
                      <span className="text-zinc-500 font-normal">
                        {' '}
                        · {outgoing ? t('صادر') : t('وارد')}
                      </span>
                    </p>
                    <p className="text-[10px] flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${cs.dot}`} />
                      <span className={cs.text}>{t(cs.label)}</span>
                      <span className="text-zinc-600">· {clockT(c.createdAt)}</span>
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] text-zinc-500">{t('فتح')}</span>
                </button>
              )
            })}
            {myCalls.length === 0 && (
              <p className="text-[11px] text-zinc-500 py-3">
                {t('مفيش اتصالات لسه.')}
                {isManager ? t(' اختار عضو من فوق وابدأ.') : ''}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
