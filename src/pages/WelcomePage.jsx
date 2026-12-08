import { useRef } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, ShieldAlert, ArrowRight, ArrowLeft } from 'lucide-react'
import { t, isRTL } from '../i18n'
import LanguageSwitcher from '../components/LanguageSwitcher'
import PWAInstallButton from '../components/PWAInstallButton'

/**
 * صفحة الترحيب: أول حاجة تظهر لو حد فتح التطبيق.
 * فوق كارت ترحيب وسهم مكتوب عليه «دور الفريق» — تدوس عليه ينزّلك للتعريف.
 * وتحت عنوان الفرق وتعريفها، وفي الآخر زرار الدخول للتطبيق.
 */
export default function WelcomePage({ lang, onPick, onClose }) {
  const scrollRef = useRef(null)
  const introRef = useRef(null)

  const goIntro = () => {
    const box = scrollRef.current
    const target = introRef.current
    if (!box || !target) return
    box.scrollTo({ top: target.offsetTop, behavior: 'smooth' })
  }

  const host =
    (typeof document !== 'undefined' && document.getElementById('app-shell')) ||
    (typeof document !== 'undefined' ? document.body : null)
  if (!host) return null

  const Back = isRTL() ? ArrowRight : ArrowLeft

  return createPortal(
    <div
      ref={scrollRef}
      className="fixed inset-0 z-[97] overflow-y-auto bg-[rgb(var(--color-bg))] app-surface"
      style={{ paddingTop: 'var(--sat)', paddingBottom: 'calc(var(--sab) + 0.5rem)' }}
    >
      {/* ── الترحيب ── */}
      <section className="relative min-h-full flex flex-col px-5 md:px-8">
        <div className="flex items-center justify-between gap-3 pt-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
              <ShieldAlert className="w-4 h-4 text-primary" />
            </span>
            <p className="text-[11px] font-semibold text-zinc-400 truncate">
              {t('الهلال الأحمر المصري')}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <LanguageSwitcher lang={lang} onPick={onPick} />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
          {/* الهلال */}
          <div className="relative w-28 h-28 rise">
            <div className="absolute inset-0 rounded-full bg-primary shadow-[0_0_70px_rgba(239,68,68,0.45)]" />
            <div
              className="absolute rounded-full bg-[rgb(var(--color-bg))]"
              style={{ width: '84%', height: '84%', right: '-6%', top: '-8%' }}
            />
            <div className="absolute inset-0 rounded-full ring-1 ring-white/15" />
          </div>

          <p
            className="mt-8 text-[10px] tracking-[0.32em] text-primary/90 uppercase rise"
            style={{ animationDelay: '90ms' }}
          >
            {t('مرحبًا بك في فريق الطوارئ')}
          </p>

          <h1
            className="font-display text-[2rem] md:text-5xl leading-tight text-white mt-2 rise"
            style={{ animationDelay: '160ms' }}
          >
            {t('فريق الطوارئ')}
          </h1>

          <p
            className="mt-3 max-w-md text-[13px] md:text-sm text-zinc-400 leading-relaxed rise"
            style={{ animationDelay: '240ms' }}
          >
            {t('منصة تنسيق ميداني لفرق التدخل أثناء الطوارئ')}
          </p>
        </div>

        {/* السهم */}
        <button
          type="button"
          onClick={goIntro}
          className="mx-auto mb-6 flex flex-col items-center gap-1.5 rounded-2xl px-5 py-3 border border-white/10 bg-white/[0.04] text-zinc-200 active:scale-[0.97] transition hover:bg-white/[0.08] rise"
          style={{ animationDelay: '340ms' }}
        >
          <span className="text-[12px] font-display">{t('دور الفريق')}</span>
          <ChevronDown className="w-5 h-5 text-primary animate-bounce" />
        </button>
      </section>

      {/* ── تعريف الفريق ── */}
      <section
        ref={introRef}
        className="px-5 md:px-8 pt-8 pb-10 max-w-3xl mx-auto w-full border-t border-white/10"
      >
        <h2 className="font-display text-lg md:text-2xl text-white leading-snug">
          {t('فرق التدخل أثناء الطوارئ: الهلال الأحمر المصري')}
        </h2>

        <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.03] p-4 md:p-6">
          <p className="text-[10px] tracking-[0.2em] text-primary/90 uppercase">
            {t('التعريف')}
          </p>
          <p className="mt-2.5 text-[13px] md:text-[15px] leading-[1.95] text-zinc-300">
            {t(
              'شهدت مصر خلال السنوات الثلاث الماضية أحداث عنف متكررة، نجم عنها العديد من الإصابات والوفيات. ومن ثم كان تشكيل فرق الإسعافات الأولية في حالات الطوارئ ضروريًا. وفي ضوء هذه الأحداث، زودت اللجنة الدولية الهلال الأحمر المصري بمعدات التدريب اللازمة والدعم الذي يحتاجه لتشكيل فرق العمل في حالات الطوارئ. ومنذ ذلك الحين، تدخلت فرق العمل في حالات الطوارئ بنجاح في حالات عديدة، حيث وفرت الإسعافات الأولية وساعدت على إجلاء آلاف المصابين خلال أحداث عنف متكررة في مصر.',
            )}
          </p>
        </div>

        <div className="mt-6 rounded-3xl border border-primary/30 bg-primary/[0.08] p-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[54px] rounded-2xl bg-primary text-black font-display text-base flex items-center justify-center gap-2 active:scale-[0.98] transition shadow-[0_10px_30px_rgba(239,68,68,0.28)]"
          >
            {t('الدخول إلى التطبيق')}
            <Back className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>,
    host,
  )
}
