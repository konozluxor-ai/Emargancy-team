import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Search,
  PhoneCall,
  WifiOff,
  HeartPulse,
  Droplet,
  Wind,
  Flame,
  Moon,
  Activity,
  Bone,
  Bug,
  ChevronDown,
  ShieldCheck,
  Stethoscope,
  Candy,
  HeartHandshake,
  AlertCircle,
} from 'lucide-react'
import { t } from '../i18n'
import { FIRST_AID } from '../firstAid'

const ICONS = {
  heart: HeartPulse,
  droplet: Droplet,
  wind: Wind,
  flame: Flame,
  moon: Moon,
  activity: Activity,
  bone: Bone,
  bug: Bug,
  stethoscope: Stethoscope,
  candy: Candy,
  heartPulse: HeartPulse,
}

// الدليل ده مافيهوش أي قراءة من الشبكة: المحتوى جوه التطبيق، فبيفتح
// ويشتغل من غير نت — وده اللي بنقوله في الصفحة نفسها.
export default function FirstAidPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [openKey, setOpenKey] = useState(FIRST_AID[0]?.key || null)

  const q = query.trim().toLowerCase()

  const topics = useMemo(() => {
    if (!q) return FIRST_AID
    return FIRST_AID.filter((topic) => {
      const title = t(topic.title).toLowerCase()
      if (title.includes(q) || topic.title.includes(q)) return true
      if (Array.isArray(topic.symptoms) && topic.symptoms.some((s) => t(s).toLowerCase().includes(q) || s.includes(q))) {
        return true
      }
      return topic.steps.some((step) => t(step).toLowerCase().includes(q) || step.includes(q))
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
            <ShieldCheck className="w-6 h-6 text-primary" />
            {t('دليل الإسعافات الأولية')}
          </h1>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            {t('إرشاد أولي سريع — مش بديل عن الإسعاف أو الطبيب. في أي حالة خطيرة اتصل بالإسعاف فورًا.')}
          </p>
        </header>

        <div className="mt-3 flex flex-col sm:flex-row gap-2">
          <a
            href="tel:123"
            className="h-12 px-4 rounded-2xl bg-red-500/15 border border-red-400/40 text-red-200 font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <PhoneCall className="w-4 h-4" />
            {t('اتصل بالطوارئ')} · 123
          </a>
          <div className="flex-1 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-4 flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-emerald-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-300">{t('يعمل من غير نت')}</p>
              <p className="text-[10px] text-emerald-200/60 truncate">
                {t('الدليل محفوظ جوه التطبيق — بيفتح ويشتغل من غير شبكة.')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 relative">
          <Search className="w-4 h-4 text-gray-500 absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('ابحث في الدليل (مثلًا: حرق، نزيف)')}
            className="w-full h-11 rounded-2xl bg-white/[0.04] border border-white/10 ps-10 pe-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
          />
        </div>

        <button
          type="button"
          onClick={() => navigate('/firstaid/psych')}
          className="mt-3 w-full text-start rounded-2xl bg-violet-500/12 border border-violet-400/30 px-3.5 py-3 flex items-center gap-3 active:scale-[0.995] transition"
        >
          <span className="w-10 h-10 shrink-0 rounded-xl bg-violet-500/20 border border-violet-400/40 grid place-items-center text-violet-200">
            <HeartHandshake className="w-5 h-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold text-white">
              {t('قسم الإسعاف النفسي الأولي')}
            </span>
            <span className="block text-[10px] text-violet-200/70 truncate">
              {t('الكلام اللي يتقال واللي ما يتقالش — وإزاي تحمي نفسك.')}
            </span>
          </span>
          <ArrowRight className="w-4 h-4 text-violet-300 shrink-0 rtl:rotate-180" />
        </button>

        <p className="text-[10px] text-gray-500 mt-3">{t('اضغط على أي عنوان تقرا الأعراض والخطوات.')}</p>

        {topics.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] px-4 py-8 text-center">
            <p className="text-xs text-gray-400">{t('مفيش نتيجة للبحث')}</p>
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            {topics.map((topic) => {
              const Icon = ICONS[topic.icon] || HeartPulse
              const open = openKey === topic.key
              return (
                <section
                  key={topic.key}
                  className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenKey(open ? null : topic.key)}
                    aria-expanded={open}
                    className="w-full flex items-center gap-3 px-3.5 py-3 text-start"
                  >
                    <span className={`w-9 h-9 shrink-0 rounded-xl border grid place-items-center ${topic.tone}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1 text-[13px] font-bold text-white truncate">
                      {t(topic.title)}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && (
                    <div className="px-4 pb-4 flex flex-col gap-3">
                      {Array.isArray(topic.symptoms) && topic.symptoms.length > 0 && (
                        <div className="rounded-xl bg-amber-500/[0.08] border border-amber-400/25 p-3">
                          <p className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            {t('الأعراض والعلامات')}
                          </p>
                          <ul className="mt-2 flex flex-col gap-1.5">
                            {topic.symptoms.map((sym, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 mt-1.5 shrink-0" />
                                <p className="text-[12px] text-amber-100/90 leading-relaxed">{t(sym)}</p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div>
                        <p className="text-[11px] font-bold text-zinc-400 mb-2">
                          {t('خطوات الإسعاف')}
                        </p>
                        <ol className="flex flex-col gap-2.5">
                          {topic.steps.map((step, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="shrink-0 w-5 h-5 mt-0.5 rounded-full bg-white/10 border border-white/15 grid place-items-center text-[10px] font-bold text-gray-200">
                                {i + 1}
                              </span>
                              <p className="text-[12px] text-gray-300 leading-relaxed">{t(step)}</p>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        )}

        <p className="text-[10px] text-gray-600 mt-4 leading-relaxed">
          {t('إرشاد أولي سريع — مش بديل عن الإسعاف أو الطبيب. في أي حالة خطيرة اتصل بالإسعاف فورًا.')}
        </p>
      </div>
    </div>
  )
}
