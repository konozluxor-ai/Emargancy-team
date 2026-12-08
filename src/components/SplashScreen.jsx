import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ShieldAlert, BadgeCheck } from 'lucide-react'
import { t } from '../i18n'

// الاسم والفرع بيانات ثابتة — مش بتترجم (اسم شخص ومكان).
const DESIGNER = 'إسلام فريد'
const BRANCH = 'فرع الأقصر'

// شاشة البداية: تظهر لحظة فتح التطبيق، وبعدها تسيب الشاشة لوحدها.
// الضغط عليها بيقفلها على طول.
export default function SplashScreen() {
  const [phase, setPhase] = useState('in')

  useEffect(() => {
    const fade = setTimeout(() => setPhase('out'), 2700)
    const gone = setTimeout(() => setPhase('gone'), 3400)
    return () => {
      clearTimeout(fade)
      clearTimeout(gone)
    }
  }, [])

  if (phase === 'gone') return null

  const host =
    (typeof document !== 'undefined' && document.getElementById('app-shell')) ||
    (typeof document !== 'undefined' ? document.body : null)
  if (!host) return null

  const dismiss = () => {
    if (phase !== 'in') return
    setPhase('out')
    setTimeout(() => setPhase('gone'), 520)
  }

  return createPortal(
    <div
      onClick={dismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[rgb(var(--color-bg))] app-surface px-6 text-center transition-opacity duration-700 ${
        phase === 'out' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        paddingTop: 'var(--sat)',
        paddingBottom: 'calc(var(--sab) + 1rem)',
      }}
    >
      {/* هالة خلفية */}
      <div className="absolute w-[26rem] h-[26rem] rounded-full bg-primary/15 blur-[90px] -translate-y-24" />

      <div className="relative flex flex-col items-center">
        <div className="relative w-20 h-20 rounded-3xl bg-primary/15 border border-primary/35 grid place-items-center ring-pulse rise">
          <ShieldAlert className="w-10 h-10 text-primary" />
        </div>

        <h1
          className="font-display text-2xl text-white mt-5 rise"
          style={{ animationDelay: '120ms' }}
        >
          {t('فريق الطوارئ')}
        </h1>

        <div
          className="mt-4 h-px w-24 bg-gradient-to-r from-transparent via-primary/70 to-transparent rise"
          style={{ animationDelay: '240ms' }}
        />

        <p
          className="mt-5 text-[11px] tracking-[0.2em] text-gray-500 uppercase rise"
          style={{ animationDelay: '360ms' }}
        >
          {t('صمم بواسطة')}
        </p>

        <p
          className="font-display text-xl text-white mt-1.5 rise"
          style={{ animationDelay: '460ms' }}
        >
          {DESIGNER}
        </p>

        <p
          className="text-xs text-gray-400 mt-0.5 rise"
          style={{ animationDelay: '540ms' }}
        >
          {BRANCH}
        </p>

        <div
          className="mt-6 flex items-center gap-1.5 rounded-full border border-secondary/40 bg-secondary/10 px-3 py-1.5 rise"
          style={{ animationDelay: '660ms' }}
        >
          <BadgeCheck className="w-3.5 h-3.5 text-secondary" />
          <span className="text-[11px] font-semibold text-secondary">
            {t('مسجل ملكية فكرية لصالحه')}
          </span>
        </div>
      </div>

      <p
        className="absolute bottom-6 text-[10px] text-gray-600 rise"
        style={{ animationDelay: '820ms' }}
      >
        {t('اضغط للمتابعة')}
      </p>
    </div>,
    host,
  )
}
