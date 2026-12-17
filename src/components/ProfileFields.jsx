import { MapPin, Phone, MessageCircle, Cake, Mail, User } from 'lucide-react'
import { looksLocalNumber } from '../teamStore'
import { t } from '../i18n'

function Field({ label, Icon, children, hint }) {
  return (
    <label className="block">
      <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 mb-1.5">
        {Icon ? <Icon className="w-3.5 h-3.5" /> : null}
        {label}
      </span>
      {children}
      {hint ? <span className="block text-[10px] text-amber-300/90 mt-1 leading-relaxed">{hint}</span> : null}
    </label>
  )
}

const inputCls =
  'w-full h-11 rounded-2xl bg-black/40 border border-white/10 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-primary/50'

/**
 * بيانات العضو: تاريخ الميلاد، هاتف للتواصل، رقم واتساب، والعنوان.
 * مشترك بين شاشة الانضمام (وقت التسجيل) وصفحة الفريق (تعديل لاحق).
 */
export default function ProfileFields({ value, onChange, email, showName = true }) {
  const v = value || {}
  const set = (patch) => onChange({ ...v, ...patch })
  const waHint =
    looksLocalNumber(v.whatsapp || v.phone) && String(v.whatsapp || '') !== ''
      ? t('الرقم بيبدأ بصفر — زوّد كود الدولة (مثال: 201012345678) عشان واتساب يفتح صح.')
      : ''

  return (
    <div className="flex flex-col gap-3">
      {showName && (
        <Field label={t('الاسم في الفريق')} Icon={User}>
          <input
            value={v.name || ''}
            onChange={(e) => set({ name: e.target.value })}
            placeholder={t('اسمك الكامل')}
            className={inputCls}
          />
        </Field>
      )}

      <Field label={t('البريد الإلكتروني (بريد الحساب)')} Icon={Mail}>
        <div className="w-full h-11 rounded-2xl bg-black/25 border border-white/[0.07] px-4 flex items-center text-sm text-zinc-400 truncate">
          {email || v.email || t('غير متاح')}
        </div>
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label={t('تاريخ الميلاد')} Icon={Cake}>
          <input
            type="date"
            value={v.birthdate || ''}
            onChange={(e) => set({ birthdate: e.target.value })}
            className={inputCls}
          />
        </Field>

        <Field label={t('رقم الهاتف للتواصل')} Icon={Phone}>
          <input
            type="tel"
            inputMode="tel"
            dir="ltr"
            value={v.phone || ''}
            onChange={(e) => set({ phone: e.target.value })}
            placeholder="مثال: 201012345678 (اختياري)"
            className={inputCls}
          />
        </Field>
      </div>

      <Field label={t('رقم الواتساب')} Icon={MessageCircle} hint={waHint}>
        <div className="flex gap-2">
          <input
            type="tel"
            inputMode="tel"
            dir="ltr"
            value={v.whatsapp || ''}
            onChange={(e) => set({ whatsapp: e.target.value })}
            placeholder="مثال: 201012345678 (اختياري)"
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => set({ whatsapp: v.phone || '' })}
            className="shrink-0 h-11 px-3 rounded-2xl bg-white/[0.08] border border-white/10 text-zinc-300 text-[11px] font-semibold"
          >
            {t('نفس الهاتف')}
          </button>
        </div>
      </Field>

      <Field label={t('العنوان')} Icon={MapPin}>
        <textarea
          value={v.address || ''}
          onChange={(e) => set({ address: e.target.value })}
          rows={2}
          placeholder={t('المدينة، الشارع، أقرب علامة مميزة')}
          className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-primary/50 resize-none"
        />
      </Field>
    </div>
  )
}
