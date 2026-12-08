import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, X } from 'lucide-react'
import { LANGS, t } from '../i18n'
import Flag from './Flags'

/**
 * زرار اللغة اللي بيظهر في أعلى كل الصفحات.
 * بيفتح شيت صغير فيه اللغات المتاحة، والاختيار بيتحفظ على الجهاز.
 */
export default function LanguageSwitcher({ lang, onPick }) {
  const [open, setOpen] = useState(false)
  const current = LANGS.find((l) => l.code === lang) || LANGS[0]

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('اللغة')}
        className="shrink-0 h-9 pl-2.5 pr-2 rounded-xl bg-white/[0.07] border border-white/10 text-gray-200 flex items-center gap-1.5 active:scale-95 transition hover:bg-white/[0.12]"
      >
        <Flag code={current.code} className="w-5 h-3.5" />
        <span className="text-[11px] font-bold tracking-wide">{current.short}</span>
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center"
            style={{ height: 'var(--visual-height, 100dvh)' }}
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-sm md:max-w-md bg-[rgb(var(--color-bg))] border border-white/10 rounded-t-3xl md:rounded-3xl p-4 md:p-6 overflow-y-auto"
              style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 2rem)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-display text-lg text-white">{t('اللغة')}</h2>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {LANGS.length} languages · {current.label}
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-300"
                  aria-label={t('إلغاء')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {LANGS.map((l) => {
                  const active = l.code === current.code
                  return (
                    <button
                      key={l.code}
                      onClick={() => {
                        onPick(l.code)
                        setOpen(false)
                      }}
                      className={`relative rounded-2xl border p-3 pt-3.5 flex flex-col items-center gap-2 transition active:scale-[0.98] ${
                        active
                          ? 'bg-primary/15 border-primary/40 text-white'
                          : 'bg-white/[0.04] border-white/10 text-zinc-200 hover:bg-white/[0.07]'
                      }`}
                    >
                      {active && (
                        <span className="absolute top-1.5 end-1.5 w-5 h-5 rounded-full bg-primary grid place-items-center">
                          <Check className="w-3 h-3 text-black" />
                        </span>
                      )}
                      <Flag code={l.code} className="w-12 h-8" />
                      <span className="text-[13px] font-semibold truncate max-w-full">{l.label}</span>
                      <span className="text-[9px] font-bold tracking-wider text-zinc-500">{l.short}</span>
                    </button>
                  )
                })}
              </div>

              <p className="mt-3 text-[10px] text-zinc-600 leading-relaxed">
                {t('كل النصوص والأزرار بتتغير مع اللغة، واتجاه الصفحة بيتظبط لوحده.')}
              </p>
            </div>
          </div>,
          document.getElementById('app-shell') || document.body,
        )}
    </>
  )
}
