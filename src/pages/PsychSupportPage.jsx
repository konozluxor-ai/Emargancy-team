import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  HeartHandshake,
  MessageCircle,
  MessageCircleOff,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Siren,
  ChevronDown,
} from 'lucide-react'
import { t } from '../i18n'
import { PSYCH, PSYCH_INTRO } from '../psych'

const ICONS = {
  say: MessageCircle,
  dontsay: MessageCircleOff,
  do: CheckCircle2,
  dont: XCircle,
  self: ShieldCheck,
  redflags: Siren,
}

const TONES = {
  emerald: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
  rose: 'bg-rose-500/15 border-rose-400/30 text-rose-300',
  sky: 'bg-sky-500/15 border-sky-400/30 text-sky-300',
  amber: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
  violet: 'bg-violet-500/15 border-violet-400/30 text-violet-300',
  red: 'bg-red-500/15 border-red-400/30 text-red-300',
}

// محتوى نفسي محفوظ جوه التطبيق — بيفتح من غير شبكة، زي دليل الإسعافات.
export default function PsychSupportPage() {
  const navigate = useNavigate()
  const [openKey, setOpenKey] = useState(PSYCH[0]?.key || null)

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-4">
        <button
          onClick={() => navigate('/firstaid')}
          className="h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5"
        >
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          {t('رجوع')}
        </button>

        <header className="mt-3">
          <h1 className="font-display text-2xl md:text-3xl text-white flex items-center gap-2">
            <HeartHandshake className="w-6 h-6 text-primary" />
            {t('قسم الإسعاف النفسي الأولي')}
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">{t(PSYCH_INTRO)}</p>
        </header>

        <div className="mt-3 rounded-2xl bg-violet-500/10 border border-violet-400/30 px-4 py-3">
          <p className="text-[11px] font-bold text-violet-300">
            {t('الإسعاف النفسي الأولي في المواقف الخطرة')}
          </p>
          <p className="text-[10px] text-violet-200/70 leading-relaxed mt-0.5">
            {t('الإسعاف النفسي الأولي — مش بديل عن مختص. لو الأثر استمر أكتر من أسبوعين اطلب مساعدة مختص.')}
          </p>
        </div>

        <p className="text-[10px] text-gray-500 mt-2">{t('اضغط على أي قسم تقرا التفاصيل.')}</p>

        <div className="mt-3 flex flex-col gap-2">
          {PSYCH.map((section) => {
            const Icon = ICONS[section.icon] || MessageCircle
            const open = openKey === section.key
            return (
              <section
                key={section.key}
                className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenKey(open ? null : section.key)}
                  aria-expanded={open}
                  className="w-full flex items-center gap-3 px-3.5 py-3 text-start"
                >
                  <span
                    className={`w-9 h-9 shrink-0 rounded-xl border grid place-items-center ${TONES[section.tone] || TONES.sky}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] font-bold text-white truncate">
                    {t(section.title)}
                  </span>
                  <span className="text-[10px] text-gray-500 shrink-0">
                    {section.items.length}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <ul className="px-4 pb-4 flex flex-col gap-2.5">
                    {section.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-white/10 border border-white/15 grid place-items-center text-[10px] font-bold text-gray-200">
                          {i + 1}
                        </span>
                        <p className="text-[12px] text-gray-300 leading-relaxed">{t(item)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )
          })}
        </div>

        <p className="text-[10px] text-gray-600 mt-4 leading-relaxed">
          {t('إرشاد أولي للتوعية — مش بديل عن مختص نفسي أو طبيب. في أي خطر على النفس اتصل بالطوارئ فورًا.')}
        </p>
      </div>
    </div>
  )
}
