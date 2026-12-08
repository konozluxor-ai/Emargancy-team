import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { HeartHandshake, Wind, Sparkles, BookHeart, RefreshCw, X, Check } from 'lucide-react'
import { onPsychSupportTrigger } from '../lib/psychModal'
import { t } from '../i18n'

const DECOMPRESSION_MESSAGES = [
  {
    title: 'يعطيك العافية — إنت عملت اللي عليك',
    body: 'انتهى الموقف دلوقتي، وإنت بذلت أقصى ما عندك. مش مطلوب منك تشيل التوتر في جسمك بعد ما الأزمة خلصت.',
    action: 'خد نفس عميق، فك كتافك، وافتكر إن سلامتك النفسية جزء من شغلك في الفريق.',
  },
  {
    title: 'رد فعل جسمك طبيعي جدًا',
    body: 'بعد أي أزمة أو مهمة صعبة، طبيعي تحس بسرعة نبض، رعشة خفيفة في الإيد، صداع، أو هبوط مفاجئ لما الأدرينالين ينزل.',
    action: 'اقعد 5 دقايق في مكان هادي، اشرب مية ببطء، وكل حاجة خفيفة ترجّعلك توازنك.',
  },
  {
    title: 'اتنفس 4 – 2 – 6 لتهدئة جسمك',
    body: 'الزفير الأطول بيبعت إشارة فورية لجهازك العصبي إن الخطر خلص وإنك دلوقتي في أمان.',
    action: 'شهيق 4 ثواني من الأنف · حبس ثانيتين · زفير هادي 6 ثواني من الفم (كرّرها 3 مرات).',
  },
  {
    title: 'التفريغ مع زميل بيحميك',
    body: 'كتم المشاهد الصعبة أو القلق جواك بيتراكم مع الوقت. الكلام البسيط مع زميل أو قائدك عن اللي حسّيت بيه بيخفف الحمل النص.',
    action: 'لو لسه حاسس بضغط، اتكلم مع حد بتثق فيه من الفريق أو ارتاح واطلب تبديل لو مرهق.',
  },
  {
    title: 'ماتقسى على نفسك',
    body: 'في لحظات الطوارئ بتتصرف بأسرع وأفضل قرار متاح وقتها. افتكر الحاجات اللي ساعدت فيها وماتسيبش دماغك يعيد اللوم.',
    action: 'لو الأثر أو الكوابيس أو القلق استمروا أكتر من أسبوعين، استشارة مختص نفسي علامة قوة ووعي.',
  },
]

const BREATH_PHASES = [
  { key: 'inhale', label: 'شهيق هادي', seconds: 4, tone: 'text-sky-300 border-sky-400/40 bg-sky-500/15' },
  { key: 'hold', label: 'احبس النفس', seconds: 2, tone: 'text-amber-300 border-amber-400/40 bg-amber-500/15' },
  { key: 'exhale', label: 'زفير بطيء', seconds: 6, tone: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15' },
]

export default function PsychSupportModal() {
  const navigate = useNavigate()
  const [payload, setPayload] = useState(null)
  const [msgIndex, setMsgIndex] = useState(0)
  const [breathing, setBreathing] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [secLeft, setSecLeft] = useState(BREATH_PHASES[0].seconds)

  useEffect(() => {
    return onPsychSupportTrigger((detail) => {
      setPayload(detail)
      setMsgIndex(Math.floor(Math.random() * DECOMPRESSION_MESSAGES.length))
      setBreathing(false)
      setPhaseIdx(0)
      setSecLeft(BREATH_PHASES[0].seconds)
    })
  }, [])

  useEffect(() => {
    if (!breathing || !payload) return undefined
    const timer = window.setInterval(() => {
      setSecLeft((prev) => {
        if (prev > 1) return prev - 1
        setPhaseIdx((pi) => {
          const next = (pi + 1) % BREATH_PHASES.length
          setSecLeft(BREATH_PHASES[next].seconds)
          return next
        })
        return 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [breathing, payload])

  if (!payload) return null

  const current = DECOMPRESSION_MESSAGES[msgIndex % DECOMPRESSION_MESSAGES.length]
  const phase = BREATH_PHASES[phaseIdx]
  const isMission = payload.context === 'mission'
  const headerBadge = isMission
    ? t('دعم نفسي بعد إنهاء المهمة')
    : t('دعم نفسي بعد الاستجابة للأزمة')

  const host =
    (typeof document !== 'undefined' && document.getElementById('app-shell')) ||
    (typeof document !== 'undefined' ? document.body : null)
  if (!host) return null

  return createPortal(
    <div className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-md grid place-items-center p-4 overflow-y-auto">
      <div className="w-full max-w-md rounded-3xl bg-[#10141c] border border-emerald-400/25 p-5 shadow-2xl rise my-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 grid place-items-center shrink-0">
              <HeartHandshake className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                {headerBadge}
              </p>
              {payload.label ? (
                <p className="text-xs text-zinc-400 truncate mt-0.5">{payload.label}</p>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPayload(null)}
            className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-400 hover:text-white shrink-0"
            aria-label={t('إغلاق')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-sky-500/[0.06] to-transparent border border-white/10 p-4">
          <div className="flex items-center gap-2 text-emerald-300 text-[11px] font-bold">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{t(current.title)}</span>
          </div>
          <p className="mt-2 text-xs text-zinc-200 leading-relaxed">{t(current.body)}</p>
          <p className="mt-2.5 text-[11px] text-emerald-200/90 leading-relaxed rounded-xl bg-black/30 border border-emerald-400/20 px-3 py-2">
            {t(current.action)}
          </p>
        </div>

        {/* تمرين تنفس 4-2-6 سريع */}
        <div className="mt-3 rounded-2xl bg-white/[0.03] border border-white/10 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Wind className="w-4 h-4 text-sky-300 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-white">{t('تمرين تنفس سريع 4–2–6')}</p>
                <p className="text-[10px] text-zinc-400">
                  {t('دقيقة واحدة تهدّي النبض والتوتر بعد الموقف')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setBreathing((b) => !b)
                setPhaseIdx(0)
                setSecLeft(BREATH_PHASES[0].seconds)
              }}
              className={`shrink-0 h-8 px-3 rounded-xl border text-[11px] font-bold transition ${
                breathing
                  ? 'bg-sky-500/20 border-sky-400/40 text-sky-200'
                  : 'bg-white/[0.06] border-white/10 text-zinc-200 hover:bg-white/[0.1]'
              }`}
            >
              {breathing ? t('إيقاف') : t('ابدأ الآن')}
            </button>
          </div>

          {breathing && (
            <div className={`mt-3 rounded-xl border px-3 py-2.5 flex items-center justify-between ${phase.tone}`}>
              <span className="text-xs font-bold">{t(phase.label)}</span>
              <span className="font-display text-xl tabular-nums">{secLeft}</span>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMsgIndex((i) => (i + 1) % DECOMPRESSION_MESSAGES.length)}
              className="flex-1 h-10 rounded-xl bg-white/[0.06] border border-white/10 text-zinc-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-white/[0.1] transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t('رسالة دعم تانية')}
            </button>
            <button
              type="button"
              onClick={() => {
                setPayload(null)
                navigate('/firstaid/psych')
              }}
              className="flex-1 h-10 rounded-xl bg-violet-500/15 border border-violet-400/30 text-violet-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-violet-500/25 transition"
            >
              <BookHeart className="w-3.5 h-3.5" />
              {t('دليل الإسعاف النفسي')}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPayload(null)}
            className="w-full h-11 rounded-2xl bg-emerald-500 text-black font-display text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            <Check className="w-4 h-4" />
            {t('الحمد لله، تمام')}
          </button>
        </div>
      </div>
    </div>,
    host,
  )
}
