import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Smartphone, X } from 'lucide-react'
import { usePWAInstall } from '../hooks/usePWAInstall'
import { push } from '../lib/push'
import { t } from '../i18n'
import InstallGuide from './InstallGuide'

export default function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall()
  const [showGuide, setShowGuide] = useState(false)

  if (isInstalled) return null

  const onClick = async () => {
    if (isInstallable) {
      const ok = await install()
      if (ok) return
    }
    if (!isIOS && push.canInstall && push.canInstall()) {
      const res = await push.promptInstall()
      if (res === 'accepted') return
    }
    setShowGuide(true)
  }

  const host =
    (typeof document !== 'undefined' && document.getElementById('app-shell')) ||
    (typeof document !== 'undefined' ? document.body : null)

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        className="h-9 px-2.5 sm:px-3 rounded-xl bg-secondary/15 border border-secondary/35 text-secondary text-[11px] font-bold flex items-center gap-1.5 hover:bg-secondary/25 active:scale-95 transition shrink-0"
        title={t('تثبيت التطبيق على الهاتف')}
      >
        {isInstallable ? <Download className="w-3.5 h-3.5 shrink-0" /> : <Smartphone className="w-3.5 h-3.5 shrink-0" />}
        <span>{t('تثبيت التطبيق')}</span>
      </button>

      {showGuide && host
        ? createPortal(
            <div className="fixed inset-0 z-[106] bg-black/80 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto">
              <div className="w-full max-w-md rounded-3xl bg-zinc-900 border border-white/15 p-4 shadow-2xl rise my-auto">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-secondary" />
                    <h3 className="font-display text-sm text-white">
                      {t('تثبيت التطبيق على الهاتف')}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowGuide(false)}
                    className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-400 hover:text-white"
                    aria-label={t('إغلاق')}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <InstallGuide withCopy />

                <p className="mt-3 text-[10px] text-zinc-400 leading-relaxed text-center">
                  {t(
                    'التطبيق يعمل كتطبيق ويب تقدمي (PWA) يُثبّت مباشرة من المتصفح على شاشة الأندرويد أو الآيفون بدون متجر أو ملف APK.',
                  )}
                </p>

                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="mt-3 w-full h-10 rounded-xl bg-white/[0.08] border border-white/10 text-zinc-200 text-xs font-semibold"
                >
                  {t('إغلاق')}
                </button>
              </div>
            </div>,
            host,
          )
        : null}
    </>
  )
}
