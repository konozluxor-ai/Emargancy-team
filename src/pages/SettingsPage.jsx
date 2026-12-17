import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Settings as SettingsIcon,
  UserRound,
  BellRing,
  Volume2,
  Globe,
  Info,
  Check,
  Loader2,
  Smartphone,
  Copy,
  Power,
  Save,
  Square,
  ShieldAlert,
  ImagePlus,
  Trash2,
  RefreshCw,
  LogOut,
  Vibrate,
  KeyRound,
} from 'lucide-react'
import { auth } from '../lib/auth'
import { push } from '../lib/push'
import { storage } from '../lib/storage'
import { share } from '../lib/share'
import { t, LANGS } from '../i18n'
import { useSilentMode } from '../hooks/useSilentMode'
import ProfileFields from '../components/ProfileFields'
import InstallGuide from '../components/InstallGuide'
import JoinCodeCard from '../components/JoinCodeCard'
import Flag from '../components/Flags'
import {
  SIREN_OPTIONS,
  STATUSES,
  appUrl,
  saveMembershipFields,
  setSirenKey,
  sirenKey,
  sirenUrlFor,
} from '../teamStore'

function Section({ Icon, title, subtitle, children, accent = 'text-primary' }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 md:p-5 rise">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-2xl bg-white/[0.06] border border-white/10 grid place-items-center shrink-0">
          <Icon className={`w-4 h-4 ${accent}`} />
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-sm text-white">{title}</h2>
          {subtitle ? <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{subtitle}</p> : null}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Toggle({ on, onClick, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onClick}
      disabled={disabled}
      className={`shrink-0 w-12 h-7 rounded-full transition relative disabled:opacity-50 ${
        on ? 'bg-emerald-400' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 w-6 h-6 rounded-full bg-white transition-all ${
          on ? 'left-[1.4rem]' : 'left-0.5'
        }`}
      />
    </button>
  )
}

export default function SettingsPage({ user, member, isManager, isOwner, lang, onPick, keepAwake, onShowWelcome }) {
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(member?.status || 'available')
  const [perm, setPerm] = useState('default')
  const [installed, setInstalled] = useState(true)
  const [busyPush, setBusyPush] = useState(false)
  const [toast, setToast] = useState('')
  const [copied, setCopied] = useState(false)
  const [sirenOn, setSirenOn] = useState(false)
  const [sirenChoice, setSirenChoice] = useState(() => sirenKey())
  const [photo, setPhoto] = useState(member?.photo || '')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [silentMode, setSilentMode] = useSilentMode()
  const sirenRef = useRef(null)
  const sirenTimer = useRef(null)
  const previewRef = useRef(null)
  const previewTimer = useRef(null)
  const photoInput = useRef(null)

  const myEmail = user?.email || ''
  const myName = (form?.name || member?.name || user?.displayName || '').trim()
  const initials = useMemo(() => {
    const parts = String(myName || '?').trim().split(/\s+/).slice(0, 2)
    return parts.map((p) => p[0]).join('') || '?'
  }, [myName])

  useEffect(() => {
    if (form !== null) return
    if (!member && !user) return
    setForm({
      name: member?.name || user?.displayName || '',
      phone: member?.phone || '',
      whatsapp: member?.whatsapp || '',
      birthdate: member?.birthdate || '',
      address: member?.address || '',
    })
  }, [member, user, form])

  useEffect(() => {
    if (member?.status) setStatus(member.status)
  }, [member?.status])

  useEffect(() => {
    if (member?.photo !== undefined) setPhoto(member.photo || '')
  }, [member?.photo])

  useEffect(() => {
    const supported = !!(push.isSupported && push.isSupported())
    setPerm(supported ? push.getPermission() : 'denied')
    setInstalled(push.isInstalled ? push.isInstalled() : true)
  }, [])

  const flash = (msg) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2600)
  }

  const stopSiren = () => {
    if (sirenTimer.current) {
      window.clearTimeout(sirenTimer.current)
      sirenTimer.current = null
    }
    const a = sirenRef.current
    sirenRef.current = null
    if (a) {
      try {
        a.pause()
        a.currentTime = 0
      } catch {
        /* ignore */
      }
    }
    setSirenOn(false)
  }

  const stopPreview = () => {
    if (previewTimer.current) {
      window.clearTimeout(previewTimer.current)
      previewTimer.current = null
    }
    const a = previewRef.current
    previewRef.current = null
    if (a) {
      try {
        a.pause()
        a.currentTime = 0
      } catch {
        /* ignore */
      }
    }
  }

  useEffect(
    () => () => {
      stopSiren()
      stopPreview()
    },
    [],
  )

  const previewSiren = (key) => {
    stopPreview()
    try {
      const a = new Audio(sirenUrlFor(key))
      a.volume = 0.7
      previewRef.current = a
      const p = a.play()
      if (p && typeof p.then === 'function') {
        p.then(() => {
          previewTimer.current = window.setTimeout(stopPreview, 4000)
        }).catch(() => {
          previewRef.current = null
          flash(t('المتصفح منع الصوت — اضغط لتشغيل الصفارة'))
        })
      }
    } catch {
      flash(t('المتصفح منع الصوت — اضغط لتشغيل الصفارة'))
    }
  }

  const chooseSiren = (key) => {
    setSirenKey(key)
    setSirenChoice(key)
    flash(t('اتحفظ صوت الصفارة على الجهاز ده'))
  }

  const uploadPhoto = async (e) => {
    const file = e?.target?.files && e.target.files[0]
    if (e?.target) e.target.value = ''
    if (!file) return
    setPhotoBusy(true)
    try {
      const { url } = await storage.upload(file, file.name || 'photo.jpg')
      await saveMembershipFields(user, { photo: url, updatedAt: new Date().toISOString() })
      setPhoto(url)
      flash(t('اترفعت صورتك'))
    } catch {
      flash(t('تعذر رفع الصورة، جرّب تاني'))
    }
    setPhotoBusy(false)
  }

  const removePhoto = async () => {
    if (!photo || photoBusy) return
    setPhotoBusy(true)
    try {
      await saveMembershipFields(user, { photo: '', updatedAt: new Date().toISOString() })
      setPhoto('')
      flash(t('اتشالت صورتك'))
    } catch {
      flash(t('تعذر الحفظ، جرّب تاني'))
    }
    setPhotoBusy(false)
  }

  const testSiren = () => {
    if (sirenOn) {
      stopSiren()
      return
    }
    try {
      const a = new Audio(sirenUrlFor(sirenChoice))
      a.volume = 0.7
      sirenRef.current = a
      const p = a.play()
      if (p && typeof p.then === 'function') {
        p.then(() => {
          setSirenOn(true)
          sirenTimer.current = window.setTimeout(stopSiren, 6000)
        }).catch(() => {
          sirenRef.current = null
          flash(t('المتصفح منع الصوت — اضغط لتشغيل الصفارة'))
        })
      }
    } catch {
      flash(t('المتصفح منع الصوت — اضغط لتشغيل الصفارة'))
    }
  }

  const saveProfile = async () => {
    if (!form) return
    if (!String(form.name || '').trim()) {
      flash(t('الاسم لازم يكون مكتوب'))
      return
    }
    setSaving(true)
    try {
      await saveMembershipFields(user, {
        name: String(form.name).trim(),
        phone: String(form.phone || '').trim(),
        whatsapp: String(form.whatsapp || form.phone || '').trim(),
        birthdate: form.birthdate || '',
        address: String(form.address || '').trim(),
        email: myEmail,
        status,
        updatedAt: new Date().toISOString(),
      })
      flash(t('اتحفظت بياناتك'))
    } catch {
      flash(t('تعذر الحفظ، جرّب تاني'))
    }
    setSaving(false)
  }

  const pickStatus = async (key) => {
    const prev = status
    setStatus(key)
    try {
      await saveMembershipFields(user, { status: key, updatedAt: new Date().toISOString() })
      flash(t('اتحفظت حالتك'))
    } catch {
      setStatus(prev)
      flash(t('تعذر الحفظ، جرّب تاني'))
    }
  }

  const allow = async () => {
    setBusyPush(true)
    try {
      const answer = await push.requestPermission()
      setPerm(answer)
      if (answer === 'granted') {
        await push.subscribe()
        flash(t('التنبيهات اتفعّلت على الجهاز ده'))
      } else {
        flash(t('فعّل التنبيهات من إعدادات الموبايل عشان الاستدعاء يوصلك.'))
      }
    } catch {
      flash(t('مش عارفين نطلب الإذن على الجهاز ده — فعّلها من إعدادات الموبايل.'))
    }
    setBusyPush(false)
  }

  const install = async () => {
    setBusyPush(true)
    try {
      const result = await push.promptInstall()
      if (result === 'accepted') {
        setInstalled(true)
        flash(t('التطبيق اتثبّت على موبايلك.'))
      } else {
        flash(
          push.isIOS && push.isIOS()
            ? t('على الآيفون: من سفاري اضغط زر المشاركة ← إضافة إلى الشاشة الرئيسية.')
            : t('تثبيت التطبيق من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية».'),
        )
      }
    } catch {
      flash(t('تثبيت التطبيق من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية».'))
    }
    setBusyPush(false)
  }

  const copyLink = async () => {
    const url = appUrl()
    const ok = await share.copy(url)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } else {
      flash(url)
    }
  }

  const granted = perm === 'granted'

  return (
    <div className="h-full overflow-y-auto app-surface bg-[rgb(var(--color-bg))]">
      <div className="max-w-3xl mx-auto w-full px-4 md:px-8 py-5 pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-primary/15 border border-primary/30 grid place-items-center">
            <SettingsIcon className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl text-white">{t('الإعدادات')}</h1>
            <p className="text-[11px] text-zinc-500">
              {isOwner ? t('مسؤول الفريق') : isManager ? t('مساعد المسؤول') : t('عضو')} · {t('فريق الطوارئ')}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3">
          <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-4 md:p-5 rise">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-primary/20 border border-primary/30 grid place-items-center shrink-0">
                {photo ? (
                  <img
                    src={photo}
                    alt={myName || t('عضو')}
                    className="w-full h-full object-cover"
                    onError={() => setPhoto('')}
                  />
                ) : (
                  <span className="font-display text-lg text-white">{initials}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-base text-white truncate">{myName || t('عضو')}</p>
                <p className="text-[11px] text-zinc-500 truncate" dir="ltr">
                  {myEmail || t('غير متاح')}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                  isManager
                    ? 'border-secondary/40 bg-secondary/10 text-secondary'
                    : 'border-white/15 bg-white/[0.06] text-zinc-300'
                }`}
              >
                {isOwner ? t('مسؤول الفريق') : isManager ? t('مساعد المسؤول') : t('عضو')}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={uploadPhoto}
              />
              <button
                type="button"
                onClick={() => photoInput.current && photoInput.current.click()}
                disabled={photoBusy}
                className="flex-1 min-h-[42px] rounded-2xl bg-white/[0.06] border border-white/10 text-zinc-200 font-display text-[12px] flex items-center justify-center gap-2 hover:bg-white/[0.1] transition disabled:opacity-50"
              >
                {photoBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                {photo ? t('غيّر الصورة') : t('ارفع صورة')}
              </button>
              {photo ? (
                <button
                  type="button"
                  onClick={removePhoto}
                  disabled={photoBusy}
                  className="shrink-0 w-[42px] min-h-[42px] rounded-2xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-400 hover:text-primary hover:bg-primary/15 transition disabled:opacity-50"
                  aria-label={t('شيل الصورة')}
                  title={t('شيل الصورة')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : null}
            </div>
            <p className="text-[10px] text-zinc-600 mt-1.5 leading-relaxed">
              {t('صورتك بتظهر للفريق جنب اسمك في الدردشة والخريطة.')}
            </p>

            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              className="mt-3 w-full min-h-[46px] rounded-2xl bg-white/[0.06] border border-white/10 text-zinc-200 font-display text-sm flex items-center justify-center gap-2 hover:bg-white/[0.1] transition"
            >
              <UserRound className="w-4 h-4" />
              {t('إدارة الحساب')}
            </button>
          </div>

          {isManager && (
            <Section
              Icon={KeyRound}
              title={t('كود الانضمام والدعوة')}
              subtitle={t('اضبط الكود وانسخ رسالة الدعوة لإرسالها للأعضاء.')}
              accent="text-secondary"
            >
              <JoinCodeCard isManager={isManager} isOwner={isOwner} compact />
            </Section>
          )}

          <Section Icon={UserRound} title={t('بياناتي')} subtitle={t('بياناتك بتظهر للمسؤول والمساعد بس، وانت اللي تعدّلها من هنا.')}>
            {form ? (
              <>
                <ProfileFields
                  value={form}
                  onChange={setForm}
                  email={myEmail}
                  showName
                />
                <button
                  type="button"
                  onClick={saveProfile}
                  disabled={saving}
                  className="mt-3 w-full min-h-[46px] rounded-2xl bg-primary text-black font-display text-sm flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.99] transition"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  {t('حفظ البيانات')}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 text-zinc-500 text-xs">
                <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري التحميل…')}
              </div>
            )}
          </Section>

          <Section Icon={ShieldAlert} title={t('حالتي')} subtitle={t('الحالة دي بيشوفها الفريق في الدردشة والخريطة.')}>
            <div className="grid grid-cols-3 gap-2">
              {STATUSES.map((s) => {
                const active = status === s.key
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => pickStatus(s.key)}
                    className={`min-h-[52px] rounded-2xl border text-[12px] font-semibold flex flex-col items-center justify-center gap-1 transition ${
                      active
                        ? 'bg-white/[0.09] border-white/25 text-white'
                        : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${s.dot}`} />
                    {t(s.label)}
                  </button>
                )
              })}
            </div>
          </Section>

          <Section Icon={Globe} title={t('اللغة')} subtitle={t('كل النصوص والأزرار بتتغير مع اللغة، واتجاه الصفحة بيتظبط لوحده.')}>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LANGS.map((l) => {
                const active = l.code === lang
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onPick(l.code)}
                    className={`relative min-h-[92px] rounded-2xl border px-2 pt-3 pb-2 flex flex-col items-center justify-center gap-1.5 transition ${
                      active
                        ? 'bg-primary/15 border-primary/40 text-white'
                        : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    {active && (
                      <Check className="w-3.5 h-3.5 text-primary absolute top-1.5 end-1.5" />
                    )}
                    <Flag code={l.code} className="w-11 h-[30px]" />
                    <span className="text-[12px] font-semibold truncate max-w-full">{l.label}</span>
                  </button>
                )
              })}
            </div>
          </Section>

          <Section
            Icon={BellRing}
            title={t('التنبيهات والتثبيت')}
            subtitle={t('عشان الاستدعاء يوصل لموبايلك وانت مش فاتح التطبيق.')}
            accent="text-secondary"
          >
            <div className="flex flex-col gap-2">
              <div className="rounded-2xl border border-white/10 bg-black/25 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-white">{t('١ · التنبيهات')}</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    {granted ? t('مفعّلة على الجهاز ده') : t('مش مفعّلة على الجهاز ده')}
                  </p>
                </div>
                {granted ? (
                  <span className="shrink-0 flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1">
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span className="text-[10px] font-semibold text-emerald-300">{t('تم')}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={allow}
                    disabled={busyPush}
                    className="shrink-0 min-h-[40px] rounded-xl bg-primary text-black font-display text-[12px] px-3 disabled:opacity-60"
                  >
                    {t('اسمح بالتنبيهات')}
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/25 p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-white">{t('٢ · تثبيت التطبيق')}</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    {installed ? t('التطبيق متثبّت على موبايلك') : t('مش متثبّت — ثبّته عشان يفتح من غير متصفح')}
                  </p>
                </div>
                {installed ? (
                  <span className="shrink-0 flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1">
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span className="text-[10px] font-semibold text-emerald-300">{t('تم')}</span>
                  </span>
                ) : push.isIOS && push.isIOS() ? null : (
                  <button
                    type="button"
                    onClick={install}
                    disabled={busyPush}
                    className="shrink-0 min-h-[40px] rounded-xl border border-secondary/50 bg-secondary/10 text-secondary font-display text-[12px] px-3 flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    {t('تثبيت التطبيق')}
                  </button>
                )}
              </div>

              {!installed ? <InstallGuide /> : null}

              <p className="text-[10px] text-amber-200/80 leading-relaxed px-1">
                {t('مفيش إذن «تشغيل في الخلفية» في تطبيقات المتصفح — التطبيق بيشتغل وانت فاتحه، والتنبيهات هي اللي بتوصل وانت مقفله. الموبايل المطفي مش بيوصله حاجة.')}
              </p>
            </div>
          </Section>

          <Section Icon={Volume2} title={t('الشاشة والصفارة')} subtitle={t('افتح «تشغيل مستمر» في المناوبات الطويلة عشان الشاشة متقفلش وانت فاتح التطبيق.')}>
            <div className="flex flex-col gap-2">
              <div className="rounded-2xl border border-white/10 bg-black/25 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Power className="w-4 h-4 text-emerald-300 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-white">{t('تشغيل مستمر')}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">
                      {keepAwake?.enabled
                        ? keepAwake?.locked
                          ? t('مفعّل — الشاشة مش هتقفل')
                          : t('مفعّل')
                        : t('متوقف')}
                    </p>
                  </div>
                </div>
                <Toggle
                  on={!!keepAwake?.enabled}
                  onClick={() => keepAwake && keepAwake.setEnabled(!keepAwake.enabled)}
                />
              </div>

              {keepAwake?.enabled && (!keepAwake?.supported || keepAwake?.denied) ? (
                <p className="text-[10px] text-amber-200/80 leading-relaxed px-1">
                  {t('المتصفح ده مش سايب التطبيق يمنع قفل الشاشة — سيب الشاشة مفتوحة، وافتح التطبيق من الرابط المنشور.')}
                </p>
              ) : null}

              <div className="rounded-2xl border border-white/10 bg-black/25 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Vibrate className="w-4 h-4 text-amber-300 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-white">{t('وضع الصامت')}</p>
                    <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">
                      {silentMode
                        ? t('مفعّل — إخفاء واجهات التنبيه الصاخبة والاكتفاء بهزات الهاتف')
                        : t('متوقف — تظهر واجهات التنبيه الصاخبة مع صوت الصفارة')}
                    </p>
                  </div>
                </div>
                <Toggle
                  on={silentMode}
                  onClick={() => setSilentMode(!silentMode)}
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/25 p-2.5">
                <p className="text-[12px] font-semibold text-white px-1">{t('صوت الصفارة')}</p>
                <p className="text-[10px] text-zinc-500 px-1 mt-0.5 leading-relaxed">
                  {t('اختار الصوت — بيتحفظ على الجهاز ده وبيتعزف وقت أي استدعاء.')}
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {SIREN_OPTIONS.map((o) => {
                    const active = sirenChoice === o.key
                    return (
                      <div
                        key={o.key}
                        className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 transition ${
                          active ? 'bg-primary/15 border-primary/40' : 'bg-white/[0.03] border-white/10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => chooseSiren(o.key)}
                          className="flex-1 min-w-0 min-h-[36px] flex items-center gap-2 text-start"
                        >
                          <span
                            className={`w-4 h-4 rounded-full border grid place-items-center shrink-0 ${
                              active ? 'border-primary bg-primary' : 'border-white/30'
                            }`}
                          >
                            {active ? <Check className="w-3 h-3 text-black" /> : null}
                          </span>
                          <span
                            className={`text-[12px] truncate ${
                              active ? 'text-white font-semibold' : 'text-zinc-300'
                            }`}
                          >
                            {t(o.label)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => previewSiren(o.key)}
                          className="shrink-0 w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-200 active:scale-95 transition"
                          aria-label={t('استمع')}
                          title={t('استمع')}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={testSiren}
                className={`min-h-[46px] rounded-2xl border font-display text-sm flex items-center justify-center gap-2 transition ${
                  sirenOn
                    ? 'bg-primary/20 border-primary/50 text-primary'
                    : 'bg-white/[0.05] border-white/10 text-zinc-200 hover:bg-white/[0.09]'
                }`}
              >
                {sirenOn ? <Square className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                {sirenOn ? t('إيقاف الصفارة') : t('جرّب الصفارة')}
              </button>
              <p className="text-[10px] text-zinc-600 text-center">
                {t('الصفارة بتقف لوحدها بعد ثواني — جرّبها قبل المناوبة.')}
              </p>
            </div>
          </Section>

          <Section Icon={Info} title={t('عن التطبيق')} subtitle={t('فريق الطوارئ — منصة تنسيق مغلقة لفريقك.')} accent="text-zinc-300">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-3">
              <p className="text-[11px] text-zinc-500">{t('صمم بواسطة')}</p>
              <p className="font-display text-sm text-white mt-0.5">إسلام فريد — فرع الأقصر</p>
              <p className="text-[10px] text-secondary/90 mt-1">{t('مسجل ملكية فكرية لصالحه')}</p>
            </div>

            <button
              type="button"
              onClick={copyLink}
              className="mt-2 w-full min-h-[46px] rounded-2xl bg-white/[0.05] border border-white/10 text-zinc-200 font-display text-sm flex items-center justify-center gap-2 hover:bg-white/[0.09] transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              {copied ? t('اتنسخ') : t('نسخ رابط التطبيق')}
            </button>
            <p className="text-[10px] text-zinc-600 mt-2 text-center leading-relaxed">
              {t('ده رابط التطبيق المنشور — ابعت للناس تتثبّته منه، والتنبيهات بتشتغل عليه بس.')}
            </p>

            {onShowWelcome ? (
              <button
                type="button"
                onClick={onShowWelcome}
                className="mt-2 w-full min-h-[46px] rounded-2xl bg-white/[0.05] border border-white/10 text-zinc-200 font-display text-sm flex items-center justify-center gap-2 hover:bg-white/[0.09] transition"
              >
                <ShieldAlert className="w-4 h-4 text-primary" />
                {t('اعرض صفحة الترحيب')}
              </button>
            ) : null}
          </Section>
        </div>
      </div>

      {accountOpen && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm grid place-items-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-zinc-900 border border-white/15 p-5 shadow-2xl">
            <h3 className="font-display text-base text-white">{t('إدارة الحساب')}</h3>
            <p className="text-xs text-zinc-400 mt-1 truncate" dir="ltr">
              {myEmail}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={async () => {
                  setAccountOpen(false)
                  try {
                    await auth.signOut()
                    await auth.signIn()
                  } catch {
                    flash(t('تعذر فتح نافذة الدخول'))
                  }
                }}
                className="h-11 rounded-2xl bg-white/[0.08] border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                {t('تبديل حساب جوجل')}
              </button>
              <button
                type="button"
                onClick={async () => {
                  setAccountOpen(false)
                  try {
                    await auth.signOut()
                  } catch {
                    flash(t('تعذر تسجيل الخروج'))
                  }
                }}
                className="h-11 rounded-2xl bg-primary/20 border border-primary/40 text-primary text-xs font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                {t('تسجيل الخروج')}
              </button>
              <button
                type="button"
                onClick={() => setAccountOpen(false)}
                className="h-10 rounded-2xl text-zinc-400 text-xs font-semibold"
              >
                {t('إلغاء')}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast ? (
        <div className="fixed left-0 right-0 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] md:bottom-6 flex justify-center px-4 pointer-events-none z-50">
          <div className="rounded-2xl bg-white text-black text-[12px] font-semibold px-4 py-2.5 shadow-lg">
            {toast}
          </div>
        </div>
      ) : null}
    </div>
  )
}
