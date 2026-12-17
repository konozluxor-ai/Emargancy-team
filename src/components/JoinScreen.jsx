import { useEffect, useState } from 'react'
import {
  ShieldAlert,
  LogIn,
  KeyRound,
  Loader2,
  ArrowLeft,
  Hourglass,
  RefreshCw,
  CheckCircle2,
  UserRound,
} from 'lucide-react'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth } from '../lib/auth'
import { firestore } from '../lib/firebase'
import { social } from '../lib/social'
import { db, normalizeJoinCode } from '../lib/db'
import { GROUP, displayNameOf, digitsOnly, waDigits, requestToJoin } from '../teamStore'
import { t } from '../i18n'
import ProfileFields from './ProfileFields'

function parseJoinError(error) {
  if (error?.code === 'SECRET_ATTEMPTS') {
    return t('محاولات كتير — جرّب تاني بعد دقيقة')
  }
  const raw = error instanceof Error ? error.message : String(error || '')
  try {
    const parsed = JSON.parse(raw)
    if (parsed?.authInfo && parsed.authInfo.emailVerified === false) {
      return 'حساب جوجل غير موثّق بالبريد الإلكتروني — سجّل الدخول بحساب موثّق.'
    }
    const inner = String(parsed?.error || '').toLowerCase()
    if (inner.includes('offline') || inner.includes('unavailable')) {
      return 'مفيش اتصال بالإنترنت — تأكد من الشبكة وجرّب تاني.'
    }
    if (inner.includes('permission') || inner.includes('insufficient')) {
      return 'تعذر التحقق من الكود — تأكد من تسجيل الدخول بحساب جوجل موثّق.'
    }
  } catch {
    /* ignore */
  }
  return t('تعذر إرسال طلب الانضمام، جرّب تاني')
}

const POLL_MS = 4000
const POLL_FOR_MS = 3 * 60 * 1000

export default function JoinScreen({ user, onJoined, checking }) {
  const [code, setCode] = useState('')
  const [profile, setProfile] = useState({
    name: '',
    birthdate: '',
    phone: '',
    whatsapp: '',
    address: '',
  })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [waiting, setWaiting] = useState(false)
  const [waitUntil, setWaitUntil] = useState(0)
  const [prefill, setPrefill] = useState(false)

  useEffect(() => {
    if (!user) return
    setProfile((p) => (p.name ? p : { ...p, name: displayNameOf(user) }))
  }, [user?.id, user])

  // Already filed a request on this phone? Pick the wait back up instead of
  // asking for the code again.
  useEffect(() => {
    if (!user || checking) return undefined
    let alive = true
    db.getShared('joinRequests', user.id)
      .then((row) => {
        if (!alive || !row || row.status !== 'pending') return
        setWaiting(true)
        setWaitUntil(Date.now() + POLL_FOR_MS)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [user, checking])

  // A returning member (already approved elsewhere): keep whatever profile we
  // already have instead of asking them to retype it.
  useEffect(() => {
    if (!user || checking || prefill) return
    let alive = true
    db.getShared('members', user.id)
      .then((row) => {
        if (!alive || !row) return
        setPrefill(true)
        setProfile((p) => ({
          name: row.name || p.name || displayNameOf(user),
          birthdate: row.birthdate || p.birthdate,
          phone: row.phone || p.phone,
          whatsapp: row.whatsapp || p.whatsapp,
          address: row.address || p.address,
        }))
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [user, checking, prefill])

  async function signIn() {
    setErr('')
    try {
      await auth.signIn()
    } catch {
      setErr(t('تعذر فتح نافذة الدخول'))
    }
  }

  async function switchAccount() {
    setErr('')
    setWaiting(false)
    try {
      await auth.signOut()
      await auth.signIn()
    } catch {
      setErr(t('تعذر فتح نافذة الدخول'))
    }
  }

  // After the request is filed: watch live + poll for manager approval.
  useEffect(() => {
    if (!waiting || !user?.id) return undefined
    let alive = true
    let timer = null

    const unsub = onSnapshot(
      doc(firestore, 'groupMembers', user.id),
      (snap) => {
        if (alive && snap.exists()) onJoined()
      },
      () => {},
    )

    const tick = async () => {
      const role = await social.getMyRole(GROUP).catch(() => null)
      if (!alive) return
      if (role) {
        onJoined()
        return
      }
      if (Date.now() > waitUntil) {
        setWaiting(false)
        setErr(t('لسه مستني موافقة المسؤول — اضغط «تحقق تاني» بعد شوية.'))
        return
      }
      timer = setTimeout(tick, POLL_MS)
    }
    timer = setTimeout(tick, POLL_MS)
    return () => {
      alive = false
      unsub()
      if (timer) clearTimeout(timer)
    }
  }, [waiting, user?.id, waitUntil, onJoined])

  function validateProfile() {
    if (!String(profile.name || '').trim()) return t('اكتب اسمك في الفريق')
    if (String(profile.phone || '').trim() && digitsOnly(profile.phone).length < 8) {
      return t('رقم الهاتف لازم يكون 8 أرقام على الأقل')
    }
    if (String(profile.whatsapp || '').trim() && waDigits(profile.whatsapp).length < 8) {
      return t('رقم الواتساب لازم يكون 8 أرقام على الأقل')
    }
    return ''
  }

  async function submit(e) {
    e.preventDefault()
    const typed = normalizeJoinCode(code)
    if (!typed) {
      setErr('اكتب كود الانضمام')
      return
    }
    const bad = validateProfile()
    if (bad) {
      setErr(bad)
      return
    }
    setBusy(true)
    setErr('')
    try {
      const roleNow = await social.getMyRole(GROUP).catch(() => null)
      if (roleNow) {
        onJoined()
        return
      }
      const row = await db.checkSecret('config', 'team', 'code', typed)
      if (!row) {
        setErr(t('الكود غير صحيح. راجع قائد الفريق.'))
        return
      }
      await requestToJoin(user, {
        name: profile.name.trim() || displayNameOf(user),
        birthdate: profile.birthdate,
        phone: String(profile.phone || '').trim(),
        whatsapp: String(profile.whatsapp || profile.phone || '').trim(),
        address: String(profile.address || '').trim(),
      })
      setWaiting(true)
      setWaitUntil(Date.now() + POLL_FOR_MS)
    } catch (e2) {
      setErr(parseJoinError(e2))
    } finally {
      setBusy(false)
    }
  }

  async function recheck() {
    setBusy(true)
    setErr('')
    try {
      const role = await social.getMyRole(GROUP).catch(() => null)
      if (role) onJoined()
      else setErr(t('لسه متوافقش عليك — كلّم المسؤول أو المساعد.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto app-surface bg-[rgb(var(--color-bg))]">
      <div className="min-h-full flex flex-col items-center px-5 py-8 pb-12">
        <div className="w-full max-w-md rise">
          <div className="flex flex-col items-center text-center">
            <div className="relative w-20 h-20 rounded-3xl bg-primary/15 border border-primary/30 grid place-items-center">
              <ShieldAlert className="w-10 h-10 text-primary" strokeWidth={2.2} />
            </div>
            <h1 className="font-display text-3xl mt-5 text-white">{t('فريق الطوارئ')}</h1>
            <p className="text-sm text-gray-400 mt-2 leading-relaxed">
              {t('منصة تنسيق مغلقة لفريقك — استدعاء، خريطة مباشرة، ودردشة.')}
            </p>
          </div>

          <div className="mt-8 rounded-3xl bg-white/[0.04] border border-white/10 p-5 backdrop-blur">
            {!user ? (
              <>
                <h2 className="text-sm font-semibold text-white">{t('الدخول للفريق')}</h2>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  {t('سجّل دخولك بحساب جوجل، وبعدها هتكتب بياناتك وكود الانضمام اللي هيوصلك من قائد الفريق.')}
                </p>
                {err && <p className="mt-3 text-xs text-primary">{err}</p>}
                <button
                  type="button"
                  onClick={signIn}
                  className="mt-4 w-full h-12 rounded-2xl bg-primary text-white font-semibold flex items-center justify-center gap-2 active:scale-[0.99] transition"
                >
                  <LogIn className="w-5 h-5" />
                  {t('تسجيل الدخول بحساب جوجل')}
                </button>
              </>
            ) : checking ? (
              <div className="flex items-center justify-center gap-2 py-6 text-gray-400 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t('جاري التحقق من العضوية…')}
              </div>
            ) : waiting ? (
              <>
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Hourglass className="w-4 h-4 text-secondary" />
                  {t('طلبك وصل للمسؤول')}
                </h2>
                <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                  {t('الكود صح. الإضافة بتتم فورًا أول ما المسؤول أو المساعد يضغط «إضافة» قدام طلبك في صفحة الفريق — الصفحة هتفتح لوحدها أول ما يوافق.')}
                </p>
                <div className="mt-4 flex items-center gap-2 text-[11px] text-secondary">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> {t('في انتظار الموافقة…')}
                </div>
                {err && <p className="mt-3 text-xs text-primary">{err}</p>}
                <button
                  type="button"
                  onClick={recheck}
                  disabled={busy}
                  className="mt-4 w-full h-11 rounded-2xl bg-white/[0.08] border border-white/10 text-gray-200 text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                  {t('تحقق تاني')}
                </button>
                <button
                  type="button"
                  onClick={() => setWaiting(false)}
                  className="mt-2 w-full h-9 rounded-xl text-[11px] text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                >
                  تعديل البيانات أو إعادة إدخال الكود
                </button>
                <button
                  type="button"
                  onClick={switchAccount}
                  className="mt-1 w-full h-9 rounded-xl text-[11px] text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                >
                  {t('تبديل الحساب')} ({user.email})
                </button>
              </>
            ) : (
              <form onSubmit={submit}>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <UserRound className="w-4 h-4 text-secondary" />
                    {t('بياناتك')}
                  </h2>
                  <button
                    type="button"
                    onClick={switchAccount}
                    className="text-[11px] text-zinc-400 hover:text-zinc-200 underline underline-offset-4"
                  >
                    {t('تبديل الحساب')}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                  {t('بتتسجل مرة واحدة مع حسابك — المسؤول والمساعد بيستخدموها للتواصل معاك لو محتاجينك.')}
                </p>

                <div className="mt-4">
                  <ProfileFields
                    value={profile}
                    onChange={(next) => {
                      setProfile(next)
                      if (err) setErr('')
                    }}
                    email={user.email}
                    showName
                  />
                </div>

                <div className="mt-5 pt-4 border-t border-white/10">
                  <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-secondary" />
                    {t('كود الانضمام')}
                  </h2>
                  <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                    {t('اطلب الكود من قائد الفريق. بعد الكود، بيوافق عليك المسؤول أو المساعد.')}
                  </p>
                  <input
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value)
                      if (err) setErr('')
                    }}
                    placeholder="••••••"
                    autoComplete="off"
                    dir="ltr"
                    className="mt-3 w-full h-14 rounded-2xl bg-black/40 border border-white/10 px-4 text-center text-2xl tracking-[0.3em] font-display text-white placeholder:text-gray-600 focus:outline-none focus:border-primary/60"
                  />
                </div>

                {err && <p className="mt-3 text-xs text-primary">{err}</p>}

                <button
                  type="submit"
                  disabled={busy || !normalizeJoinCode(code)}
                  className="mt-4 w-full h-12 rounded-2xl bg-primary text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.99] transition cursor-pointer"
                >
                  {busy ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowLeft className="w-5 h-5" />}
                  {t('دخول الفريق')}
                </button>
                <p className="mt-3 text-[10px] text-gray-600 leading-relaxed flex items-start gap-1.5">
                  <CheckCircle2 className="w-3 h-3 mt-0.5 shrink-0" />
                  {t('الكود لوحده مش بيفتح بيانات الفريق — لازم موافقة المسؤول. وبيناتك بتظهر لأعضاء فريقك بس.')}
                </p>
              </form>
            )}
          </div>

          <p className="text-[11px] text-gray-600 text-center mt-6 leading-relaxed">
            {t('الدخول محمي بكود الفريق. الموقع والصوت بيشتغلوا بس وإنت فاتح التطبيق.')}
          </p>
        </div>
      </div>
    </div>
  )
}
