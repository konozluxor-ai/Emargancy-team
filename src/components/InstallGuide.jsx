import { useState } from 'react'
import {
  Share,
  Plus,
  Check,
  Copy,
  ExternalLink,
  Info,
  Smartphone,
  Apple,
  Bot,
  Download,
  Loader2,
} from 'lucide-react'
import { t } from '../i18n'
import { appUrl } from '../teamStore'
import { push } from '../lib/push'

// هل التطبيق مفتوح جوه متصفح تطبيق تاني (إنستجرام/فيسبوك/واتساب...) —
// ده أشهر سبب إن زرار «إضافة إلى الشاشة الرئيسية» مش بيظهر على الآيفون.
function inAppBrowser() {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  return /FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|LinkedIn|Pinterest|Snapchat|TikTok|MicroMessenger|WhatsApp/i.test(
    ua,
  )
}

// ── دليل التثبيت ────────────────────────────────────────
// التطبيق بيشتغل على الآيفون والأندرويد. الدليل بيوضح الاتنين، وبيبدأ
// بالجهاز اللي العضو فاتح منه عشان ما يدورش.
export default function InstallGuide({ withCopy = true }) {
  const [copied, setCopied] = useState(false)
  const [tab, setTab] = useState(() => (push.isIOS && push.isIOS() ? 'ios' : 'android'))
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const inside = inAppBrowser()
  const installed = push.isInstalled ? push.isInstalled() : false

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(appUrl())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* the link is shown in the steps anyway */
    }
  }

  const install = async () => {
    setMsg('')
    setBusy(true)
    try {
      const res = await push.promptInstall()
      if (res === 'accepted') setMsg(t('التطبيق اتثبّت على موبايلك.'))
      else if (res === 'dismissed') setMsg(t('قفلت نافذة التثبيت — تقدر تجرّب تاني من قائمة المتصفح.'))
      else setMsg(t('متصفحك مش سايب زرار تثبيت — من قائمة المتصفح (⋮) اختار «تثبيت التطبيق».'))
    } catch {
      setMsg(t('تعذر فتح نافذة التثبيت — جرّب من قائمة المتصفح.'))
    } finally {
      setBusy(false)
    }
  }

  const iosSteps = [
    {
      key: 'safari',
      text: inside
        ? t('إنت فاتح التطبيق من جوه تطبيق تاني — اضغط ⋯ أو القائمة واختار «فتح في المتصفح»، والأفضل سفاري.')
        : t('افتح التطبيق من متصفح سفاري (لو مفتوح في كروم: القائمة ← «فتح في سفاري»).'),
    },
    { key: 'share', text: t('اضغط زر المشاركة تحت — المربع اللي بسهم لفوق.') },
    { key: 'add', text: t('اختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة».') },
    {
      key: 'open',
      text: t('افتح التطبيق من الأيقونة اللي ظهرت على الشاشة، وبعد كده دوس «اسمح بالتنبيهات» جوه التطبيق.'),
    },
  ]

  const androidSteps = [
    t('افتح رابط التطبيق في متصفح كروم على الموبايل.'),
    t('من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'),
    t('افتح التطبيق من الأيقونة اللي ظهرت على الشاشة، وفعّل التنبيهات من جوه التطبيق.'),
  ]

  return (
    <div className="rounded-2xl border border-secondary/30 bg-secondary/[0.07] p-3.5">
      <div className="flex items-start gap-2">
        <Smartphone className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-white">
            {t('التطبيق بيشتغل على الآيفون والأندرويد')}
          </p>
          <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">
            {installed
              ? t('التطبيق متثبّت على الجهاز ده — افتحه من الأيقونة عشان التنبيهات تشتغل.')
              : t('اختار جهازك واتبع خطوتين — وبعدها التطبيق بيفتح من غير متصفح.')}
          </p>
        </div>
      </div>

      {/* اختيار الجهاز — افتراضيًا الجهاز اللي إنت عليه */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab('ios')}
          className={`h-9 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition ${
            tab === 'ios'
              ? 'bg-white text-gray-900 border-white'
              : 'bg-black/25 border-white/10 text-zinc-300'
          }`}
        >
          <Apple className="w-3.5 h-3.5" />
          {t('الآيفون')}
        </button>
        <button
          type="button"
          onClick={() => setTab('android')}
          className={`h-9 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1.5 transition ${
            tab === 'android'
              ? 'bg-white text-gray-900 border-white'
              : 'bg-black/25 border-white/10 text-zinc-300'
          }`}
        >
          <Bot className="w-3.5 h-3.5" />
          {t('الأندرويد')}
        </button>
      </div>

      {tab === 'ios' ? (
        <>
          <p className="mt-3 text-[11px] font-semibold text-white">{t('تثبيت على الآيفون')}</p>
          <ol className="mt-2 flex flex-col gap-2">
            {iosSteps.map((s, i) => (
              <li key={s.key} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-secondary/20 border border-secondary/40 grid place-items-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-secondary">{i + 1}</span>
                </span>
                <span className="text-[11px] text-zinc-300 leading-relaxed flex-1">{s.text}</span>
                {s.key === 'share' ? (
                  <Share className="w-3.5 h-3.5 text-secondary shrink-0 mt-1" />
                ) : null}
                {s.key === 'add' ? (
                  <Plus className="w-3.5 h-3.5 text-secondary shrink-0 mt-1" />
                ) : null}
              </li>
            ))}
          </ol>
          <div className="mt-2.5 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-200/85 leading-relaxed">
              {t('التنبيهات على الآيفون بتشتغل من iOS 16.4 وأحدث، وبعد التثبيت على الشاشة الرئيسية بس — من المتصفح نفسه مفيش تنبيهات.')}
            </p>
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-[11px] font-semibold text-white">{t('تثبيت على الأندرويد')}</p>
          <ol className="mt-2 flex flex-col gap-2">
            {androidSteps.map((text, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-secondary/20 border border-secondary/40 grid place-items-center shrink-0 mt-0.5">
                  <span className="text-[10px] font-bold text-secondary">{i + 1}</span>
                </span>
                <span className="text-[11px] text-zinc-300 leading-relaxed flex-1">{text}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={install}
            disabled={busy}
            className="mt-3 w-full h-10 rounded-xl bg-secondary text-black text-[11px] font-bold flex items-center justify-center gap-1.5 active:scale-[0.99] transition disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            {t('ثبّت التطبيق دلوقتي')}
          </button>
          {msg ? <p className="mt-2 text-[10px] text-zinc-300 leading-relaxed">{msg}</p> : null}
          <div className="mt-2.5 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
            <p className="text-[10px] text-emerald-200/85 leading-relaxed">
              {t('التنبيهات على الأندرويد بتشتغل والتطبيق مفتوح في المتصفح، وبتفضل تشتغل بعد التثبيت — التثبيت بس بيخليه أسرع وأثبت.')}
            </p>
          </div>
        </>
      )}

      <div className="mt-3 rounded-xl border border-white/10 bg-black/30 px-2.5 py-2 flex items-center gap-2">
        <p className="flex-1 min-w-0 text-[10px] text-zinc-400 truncate" dir="ltr">
          {appUrl()}
        </p>
        {withCopy ? (
          <button
            type="button"
            onClick={copy}
            className="shrink-0 min-h-[32px] rounded-lg bg-white/[0.07] border border-white/10 px-2 flex items-center gap-1 text-[10px] font-semibold text-zinc-200"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
            {copied ? t('اتنسخ') : t('نسخ')}
          </button>
        ) : null}
        <a
          href={appUrl()}
          target="_blank"
          rel="noreferrer"
          className="shrink-0 w-8 h-8 rounded-lg bg-white/[0.07] border border-white/10 grid place-items-center text-zinc-200"
          aria-label={t('فتح')}
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}
