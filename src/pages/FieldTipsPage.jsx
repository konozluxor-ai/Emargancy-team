import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Search,
  PhoneCall,
  WifiOff,
  ShieldCheck,
  ChevronDown,
  Check,
  Ban,
  TriangleAlert,
  Car,
  Flame,
  Thermometer,
  Wind,
  Fuel,
  Zap,
  FlaskConical,
  CarFront,
  Cloud,
  BookOpen,
} from 'lucide-react'
import { t } from '../i18n'
import { TIPS, GOLDEN_RULES } from '../tips'

const ICONS = {
  car: Car,
  flame: Flame,
  burn: Thermometer,
  smoke: Wind,
  fuel: Fuel,
  electric: Zap,
  chemical: FlaskConical,
  crash: CarFront,
  gas: Cloud,
}

const NUMBERS = [
  { label: 'المطافئ', num: '180', tone: 'text-orange-300 border-orange-400/40 bg-orange-500/10' },
  { label: 'الإسعاف', num: '123', tone: 'text-rose-300 border-rose-400/40 bg-rose-500/10' },
  { label: 'الشرطة', num: '122', tone: 'text-sky-300 border-sky-400/40 bg-sky-500/10' },
]

// كل المحتوى جوه التطبيق — مفيش أي قراءة من الشبكة، فالقسم بيفتح
// ويشتغل من غير نت بعد ما التطبيق يتفتح مرة واحدة أو يكون متثبّت.
export default function FieldTipsPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [openKey, setOpenKey] = useState(TIPS[0]?.key || null)
  const [rulesOpen, setRulesOpen] = useState(true)

  const q = query.trim().toLowerCase()

  const topics = useMemo(() => {
    if (!q) return TIPS
    return TIPS.filter((tip) => {
      const title = t(tip.title).toLowerCase()
      if (title.includes(q) || tip.title.includes(q)) return true
      if (t(tip.tagline).toLowerCase().includes(q) || tip.tagline.includes(q)) return true
      const lines = [...tip.do, ...tip.dont]
      return lines.some((line) => t(line).toLowerCase().includes(q) || line.includes(q))
    })
  }, [q])

  return (
    <div className="h-full overflow-y-auto app-surface pb-[calc(5.6rem+env(safe-area-inset-bottom))] md:pb-8">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 pt-4">
        <button
          onClick={() => navigate('/alerts')}
          className="h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-gray-300 text-[11px] font-semibold flex items-center gap-1.5"
        >
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          {t('رجوع')}
        </button>

        <header className="mt-3">
          <h1 className="font-display text-2xl md:text-3xl text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" />
            {t('نصائح عامة')}
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            {t('حوادث شائعة وإزاي تتصرف فيها — خطوة بخطوة، وجوه كل حادث الحاجات الممنوعة.')}
          </p>
        </header>

        <div className="mt-3 flex flex-col sm:flex-row gap-2">
          <div className="flex-1 grid grid-cols-3 gap-2">
            {NUMBERS.map((n) => (
              <a
                key={n.num}
                href={`tel:${n.num}`}
                aria-label={`${t(n.label)} ${n.num}`}
                className={`h-12 rounded-2xl border font-bold text-sm grid place-items-center active:scale-[0.99] transition ${n.tone}`}
              >
                <span className="flex flex-col items-center leading-none gap-0.5">
                  <span className="flex items-center gap-1">
                    <PhoneCall className="w-3 h-3" />
                    {n.num}
                  </span>
                  <span className="text-[9px] font-semibold opacity-80">{t(n.label)}</span>
                </span>
              </a>
            ))}
          </div>
          <div className="sm:w-56 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-3 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-emerald-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-300">{t('يعمل من غير نت')}</p>
              <p className="text-[10px] text-emerald-200/60 truncate">
                {t('النصائح محفوظة جوه التطبيق — بتفتح من غير شبكة.')}
              </p>
            </div>
          </div>
        </div>

        {/* القواعد الذهبية */}
        <section className="mt-3 rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={() => setRulesOpen(!rulesOpen)}
            aria-expanded={rulesOpen}
            className="w-full flex items-center gap-3 px-3.5 py-3 text-start"
          >
            <span className="w-9 h-9 shrink-0 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center">
              <ShieldCheck className="w-4 h-4 text-primary" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold text-white">
                {t('قواعد ذهبية قبل أي حادث')}
              </span>
              <span className="block text-[10px] text-gray-400 mt-0.5">{t('تنطبق على كل الحالات')}</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${rulesOpen ? 'rotate-180' : ''}`}
            />
          </button>
          {rulesOpen && (
            <ul className="px-4 pb-4 flex flex-col gap-2.5">
              {GOLDEN_RULES.map((rule, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-primary/15 border border-primary/30 grid place-items-center text-[10px] font-bold text-primary">
                    {i + 1}
                  </span>
                  <p className="text-[12px] text-gray-300 leading-relaxed">{t(rule)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-gray-500 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('ابحث في النصائح (مثلًا: حريق، غاز)')}
            className="w-full h-11 rounded-2xl bg-white/[0.04] border border-white/10 ps-10 pe-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
          />
        </div>

        <p className="text-[10px] text-gray-500 mt-2">{t('اضغط على أي حادث تقرا التصرف الصح والممنوع.')}</p>

        {topics.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-8 text-center">
            <p className="text-xs text-gray-400">{t('مفيش نتيجة للبحث')}</p>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-2.5 items-start">
            {topics.map((tip) => {
              const Icon = ICONS[tip.icon] || TriangleAlert
              const open = openKey === tip.key
              return (
                <section
                  key={tip.key}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenKey(open ? null : tip.key)}
                    aria-expanded={open}
                    className="w-full flex items-start gap-3 px-3.5 py-3 text-start"
                  >
                    <span className={`w-9 h-9 shrink-0 rounded-xl border grid place-items-center ${tip.tone}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-bold text-white">{t(tip.title)}</span>
                      <span className="block text-[10px] text-gray-400 mt-1 leading-relaxed">
                        {t(tip.tagline)}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 shrink-0 mt-1 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {open && (
                    <div className="px-3.5 pb-4 flex flex-col gap-3">
                      <div>
                        <p className="text-[10px] font-bold text-emerald-300 mb-2 flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5" />
                          {t('اعمل كده')}
                        </p>
                        <ul className="flex flex-col gap-2">
                          {tip.do.map((step, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 grid place-items-center text-[10px] font-bold text-emerald-300">
                                {i + 1}
                              </span>
                              <p className="text-[12px] text-gray-300 leading-relaxed">{t(step)}</p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold text-rose-300 mb-2 flex items-center gap-1.5">
                          <Ban className="w-3.5 h-3.5" />
                          {t('ممنوع تمامًا')}
                        </p>
                        <ul className="flex flex-col gap-2">
                          {tip.dont.map((step, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-rose-500/15 border border-rose-400/30 grid place-items-center text-[10px] font-bold text-rose-300">
                                ✕
                              </span>
                              <p className="text-[12px] text-gray-300 leading-relaxed">{t(step)}</p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2.5 flex items-start gap-2">
                        <TriangleAlert className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                        <p className="text-[11px] text-amber-200/90 leading-relaxed">{t(tip.warn)}</p>
                      </div>
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        )}

        <p className="text-[10px] text-gray-600 mt-4 leading-relaxed">
          {t('إرشاد عام للتوعية — مش بديل عن الحماية المدنية أو الإسعاف أو الطبيب. في أي حالة خطيرة اتصل بالطوارئ فورًا.')}
        </p>
      </div>
    </div>
  )
}
