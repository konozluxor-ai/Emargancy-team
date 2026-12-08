import { useState } from 'react'
import { MessageSquare, MessageCircle, ChevronDown, WifiOff, Phone } from 'lucide-react'
import { share } from '../lib/share'
import { t, clockT } from '../i18n'
import { alertTypeOf, contactOf, appUrl } from '../teamStore'

// ── اللي مش متصل: رسالة نصية ───────────────────────────
// الاستدعاء بيوصل للموبايلات المتثبّت عليها التنبيهات. اللي مش متصل
// (قافل التطبيق أو النت عنده مقطوع) بنلاقيه هنا، والمكلّف بيه بيدوس
// على اسمه فيتفتح تطبيق الرسائل على موبايله هو — التطبيق نفسه مش
// بيبعت رسائل (ده مش موجود في تطبيقات المتصفح)، وبنقولها صريحة.
export default function OfflineReach({ alert, members = [], onlineIds, ready, meId }) {
  const [open, setOpen] = useState(false)

  const offline = members.filter((m) => m && m.id !== meId && !(onlineIds && onlineIds.has(m.id)))
  if (!ready || !alert || !offline.length) return null

  function bodyFor(member) {
    const type = alertTypeOf(alert.type)
    const parts = [
      t('استغاثة {t}', { t: t(type.label) }),
      t('{n} أطلق استدعاء الساعة {c}', {
        n: alert.byName || t('عضو'),
        c: clockT(alert.createdAt),
      }),
      alert.text ? t('التفاصيل: {d}', { d: alert.text }) : '',
      t('افتح التطبيق: {u}', { u: appUrl() }),
    ].filter(Boolean)
    return parts.join(' — ')
  }

  return (
    <div className="mt-3 rounded-2xl bg-amber-400/[0.07] border border-amber-300/25 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 text-start"
      >
        <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold text-amber-200">
            {t('مش متصلين دلوقتي')} · {offline.length}
          </span>
          <span className="block text-[10px] text-amber-200/60 mt-0.5 truncate">
            {t('فيه {n} عضو مش متصل', { n: offline.length })}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-amber-300/70 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="px-3 pb-3">
          <p className="text-[10px] text-amber-200/60 leading-relaxed mb-2">
            {t('الرسالة بتفتحلك تطبيق الرسائل على موبايلك وانت اللي بتدوس إرسال — التطبيق مش بيبعت رسائل لوحده.')}
          </p>
          <div className="flex flex-col gap-1.5">
            {offline.map((m) => {
              const c = contactOf(m)
              return (
                <div
                  key={m.id}
                  className="flex items-center gap-2 rounded-xl bg-black/25 border border-white/10 px-2.5 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-white truncate">{m.name || t('عضو')}</p>
                    <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3" />
                      {c.phone || t('مفيش رقم مسجّل')}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!c.phone}
                    onClick={() => share.sms(c.phone, bodyFor(m))}
                    aria-label={t('رسالة نصية')}
                    title={t('رسالة نصية')}
                    className="shrink-0 h-8 px-2.5 rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-bold flex items-center gap-1 disabled:opacity-40"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t('رسالة نصية')}
                  </button>
                  <button
                    type="button"
                    disabled={!c.whatsapp}
                    onClick={() => share.whatsapp(c.whatsapp, bodyFor(m))}
                    aria-label="WhatsApp"
                    title="WhatsApp"
                    className="shrink-0 w-8 h-8 grid place-items-center rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 disabled:opacity-40"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
