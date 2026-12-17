import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { BellRing, Check, Info, Loader2, Smartphone, X, ArrowLeft } from 'lucide-react'
import { push } from '../lib/push'
import { t, isRTL } from '../i18n'
import InstallGuide from './InstallGuide'

// أول فتحة للتطبيق في المتصفح المباشر: بنعرض خطوتين سريعين للتنبيهات والتثبيت
// بدون ما نعطّل دخول المستخدم للتطبيق — ويقدر يتخطى أو يتابع في أي لحظة.
const KEY = 'et_push_gate_v1'
const DAY = 24 * 60 * 60 * 1000
let dismissedThisSession = false

function readState() {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || window.sessionStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

function writeState(next) {
  dismissedThisSession = true
  const raw = JSON.stringify(next)
  try {
    window.localStorage.setItem(KEY, raw)
  } catch {
    /* ignore */
  }
  try {
    window.sessionStorage.setItem(KEY, raw)
  } catch {
    /* ignore */
  }
}

export default function PermissionGate({ disabled = false }) {
  const [open, setOpen] = useState(false)
  const [perm, setPerm] = useState('default')
  const [installed, setInstalled] = useState(true)
  const [canInstall, setCanInstall] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (disabled || dismissedThisSession) return undefined
    // جوه نافذة المعاينة (iframe) المتصفح بيمنع أذونات الإشعارات والتثبيت تلقائيًا
    if (push.isEmbedded && push.isEmbedded()) return undefined

    const supported = !!(push.isSupported && push.isSupported())
    const p = supported ? push.getPermission() : 'denied'
    const inst = push.isInstalled ? push.isInstalled() : true
    setPerm(p)
    setInstalled(inst)

    // مفعّل ومثبّت خلاص: مفيش حاجة نسألها
    if (p === 'granted' && inst) return undefined

    const st = readState()
    if (st && st.skipAt && Date.now() - st.skipAt < DAY) return undefined

    const timer = setTimeout(() => {
      if (!dismissedThisSession) setOpen(true)
    }, 600)
    return () => clearTimeout(timer)
  }, [disabled])

  useEffect(() => {
    if (!open) return undefined
    const check = () => setCanInstall(!!(push.canInstall && push.canInstall()))
    check()
    const timer = setTimeout(check, 1200)
    return () => clearTimeout(timer)
  }, [open])

  const close = () => {
    writeState({ skipAt: Date.now() })
    setOpen(false)
  }

  const allow = async () => {
    setBusy(true)
    setNote('')
    try {
      const answer = await push.requestPermission()
      setPerm(answer)
      if (answer === 'granted') {
        const ok = await push.subscribe()
        const installReady = !!(push.canInstall && push.canInstall())
        setCanInstall(installReady)
        setNote(
          ok
            ? t('التنبيهات اتفعّلت على الجهاز ده')
            : t('فعّل التنبيهات من إعدادات الموبايل عشان الاستدعاء يوصلك.'),
        )
        if (ok && (installed || !installReady)) {
          window.setTimeout(() => close(), 650)
        }
      } else if (answer === 'denied') {
        setNote(t('التنبيهات مرفوضة من المتصفح — تقدر تكمّل دخول للتطبيق وتفعّلها لاحقًا من الإعدادات.'))
      } else {
        setNote(t('تقدر تفعّل التنبيهات لاحقًا من الإعدادات — اضغط «المتابعة للتطبيق» للدخول دلوقتي.'))
      }
    } catch {
      setNote(t('تعذر طلب الإذن هنا — اضغط «المتابعة للتطبيق» للدخول دلوقتي.'))
    } finally {
      setBusy(false)
    }
  }

  const install = async () => {
    setBusy(true)
    setNote('')
    try {
      const result = await push.promptInstall()
      if (result === 'accepted') {
        setInstalled(true)
        setNote(t('التطبيق اتثبّت على موبايلك.'))
        if (perm === 'granted') {
          window.setTimeout(() => close(), 650)
        }
      } else if (result === 'unavailable') {
        setNote(
          push.isIOS && push.isIOS()
            ? t('على الآيفون: من سفاري اضغط زر المشاركة ← إضافة إلى الشاشة الرئيسية.')
            : t('تثبيت التطبيق من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية».'),
        )
      }
    } catch {
      setNote(t('تثبيت التطبيق من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية».'))
    } finally {
      setBusy(false)
    }
  }

  if (!open) return null

  const host =
    (typeof document !== 'undefined' && document.getElementById('app-shell')) ||
    (typeof document !== 'undefined' ? document.body : null)
  if (!host) return null

  const granted = perm === 'granted'

  return createPortal(
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      className="fixed inset-0 z-[95] flex items-end md:items-center justify-center bg-black/75 backdrop-blur-sm px-3 md:px-6"
      style={{ height: 'var(--visual-height, 100dvh)' }}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl md:rounded-3xl bg-[rgb(var(--color-bg))] border border-white/15 flex flex-col overflow-hidden app-surface shadow-2xl"
        style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
      >
        <div className="p-5 md:p-6 overflow-y-auto flex-1 min-h-0">
          <div className="flex items-start gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0 ring-pulse">
              <BellRing className="w-6 h-6 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg text-white">{t('إذن التنبيهات')}</h2>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                {t('عشان الاستدعاء يوصل لموبايلك وانت مش فاتح التطبيق، لازم تسمح بالتنبيهات وتثبّت التطبيق.')}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={t('إغلاق')}
              className="shrink-0 w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* الخطوة ١ — التنبيهات */}
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{t('١ · التنبيهات')}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {granted ? t('مفعّلة على الجهاز ده') : t('مش مفعّلة على الجهاز ده')}
                </p>
              </div>
              {granted ? (
                <span className="shrink-0 flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1">
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-[11px] font-semibold text-emerald-300">{t('تم')}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={allow}
                  disabled={busy}
                  className="shrink-0 min-h-[44px] rounded-xl bg-primary text-black font-display text-sm px-4 disabled:opacity-60 flex items-center gap-2 cursor-pointer"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellRing className="w-4 h-4" />}
                  {t('اسمح بالتنبيهات')}
                </button>
              )}
            </div>
          </div>

          {/* الخطوة ٢ — التثبيت */}
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{t('٢ · تثبيت التطبيق')}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {installed ? t('التطبيق متثبّت على موبايلك') : t('اختياري — تقدر تثبّته أو تكمل دخول دلوقتي')}
                </p>
              </div>
              {installed ? (
                <span className="shrink-0 flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1">
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-[11px] font-semibold text-emerald-300">{t('تم')}</span>
                </span>
              ) : push.isIOS && push.isIOS() ? null : (
                <button
                  type="button"
                  onClick={install}
                  disabled={busy}
                  className="shrink-0 min-h-[44px] rounded-xl border border-secondary/50 bg-secondary/10 text-secondary font-display text-sm px-4 disabled:opacity-60 flex items-center gap-2 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4" />
                  {t('تثبيت التطبيق')}
                </button>
              )}
            </div>
            {!installed && push.isIOS && push.isIOS() ? (
              <div className="mt-3">
                <InstallGuide />
              </div>
            ) : null}
            {!installed && canInstall ? (
              <p className="text-[11px] text-gray-500 mt-2">
                {t('دوس «تثبيت التطبيق» وهيظهرلك زرار التثبيت على طول.')}
              </p>
            ) : null}
          </div>

          {note ? (
            <p className="mt-3 text-[11px] text-secondary leading-relaxed">{note}</p>
          ) : null}

          <div className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] p-3.5 flex gap-2.5">
            <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              {t('مفيش إذن «تشغيل في الخلفية» في تطبيقات المتصفح — التطبيق بيشتغل وانت فاتحه، والتنبيهات هي اللي بتوصل وانت مقفله. الموبايل المطفي مش بيوصله حاجة.')}
            </p>
          </div>
        </div>

        {/* أزرار المتابعة والتخطي ظاهرة دايمًا أسفل النافذة بدون الحاجة للتمرير */}
        <div className="shrink-0 border-t border-white/10 bg-black/40 px-5 py-3.5 pb-[calc(0.9rem+env(safe-area-inset-bottom,0px))] flex gap-2">
          <button
            type="button"
            onClick={close}
            className="flex-1 min-h-[46px] rounded-xl bg-primary text-black font-display text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition cursor-pointer"
          >
            {granted ? t('المتابعة للتطبيق') : t('تخطي والمتابعة للتطبيق')}
            <ArrowLeft className={`w-4 h-4 ${isRTL() ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </div>
    </div>,
    host,
  )
}
