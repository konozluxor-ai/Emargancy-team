import { WifiOff, Wifi, RefreshCw } from 'lucide-react'
import { t } from '../i18n'

/**
 * شريط حالة الشبكة — بيظهر تحت الشريط العلوي على كل الصفحات،
 * وبيقول بصراحة اللي بيحصل بدل ما الشاشة تقف أو التطبيق يقفل.
 * online=false → مفيش شبكة | flash='changed' → الشبكة اتغيّرت وبنعيد الاتصال
 * flash='back' → الشبكة رجعت والتطبيق كمّل.
 */
export default function ConnectionBanner({ online, flash }) {
  if (online && !flash) return null

  const offline = !online
  const tone = offline
    ? 'bg-amber-400/15 border-amber-300/40 text-amber-100'
    : flash === 'back'
      ? 'bg-emerald-400/15 border-emerald-300/40 text-emerald-100'
      : 'bg-primary/15 border-primary/40 text-primary'

  const Icon = offline ? WifiOff : flash === 'back' ? Wifi : RefreshCw
  const text = offline
    ? t('مفيش شبكة — التطبيق مستني، وكل حاجة بتتحفظ وتتبعت لوحدها لما ترجع.')
    : flash === 'back'
      ? t('رجعت الشبكة — التطبيق كمّل من غير ما يقفل.')
      : t('الشبكة اتغيّرت — بنعيد الاتصال…')

  return (
    <div className={`shrink-0 border-b px-4 md:px-6 py-2 ${tone}`}>
      <div className="max-w-full md:max-w-6xl mx-auto w-full flex items-center gap-2">
        <Icon className={`w-4 h-4 shrink-0 ${offline ? '' : flash === 'back' ? '' : 'animate-spin'}`} />
        <p className="text-[11px] font-semibold leading-snug">{text}</p>
      </div>
    </div>
  )
}
