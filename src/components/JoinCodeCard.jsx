import { useEffect, useState } from 'react'
import {
  KeyRound,
  Copy,
  Check,
  Loader2,
  Sparkles,
  MessageCircle,
  Share2,
  Link2,
} from 'lucide-react'
import { db, normalizeJoinCode } from '../lib/db'
import { share } from '../lib/share'
import { GROUP, appUrl } from '../teamStore'

function randomSixDigitCode() {
  const n = Math.floor(100000 + Math.random() * 900000)
  return String(n)
}

function parseSaveError(error) {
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
      return 'الصلاحية متاحة لمسؤول الفريق أو المساعد فقط.'
    }
  } catch {
    /* ignore non-JSON error */
  }
  const lower = raw.toLowerCase()
  if (lower.includes('not authenticated')) {
    return 'سجّل الدخول بحسابك أولاً.'
  }
  if (lower.includes('offline') || lower.includes('network')) {
    return 'مفيش اتصال بالإنترنت — تأكد من الشبكة وجرّب تاني.'
  }
  return 'تعذر حفظ الكود — تأكد من الاتصال وإنك مسؤول أو مساعد الفريق.'
}

export default function JoinCodeCard({
  isManager,
  isOwner,
  onCodeChange,
  compact = false,
}) {
  const [code, setCode] = useState('')
  const [savedCode, setSavedCode] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [copied, setCopied] = useState('')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!isManager) {
      setLoading(false)
      return undefined
    }
    let alive = true
    setLoading(true)
    db.readSecret('config', 'team', 'code')
      .then((v) => {
        if (!alive) return
        const clean = v || null
        setSavedCode(clean)
        if (onCodeChange) onCodeChange(clean)
        if (clean) db.syncJoinCodeHash(clean).catch(() => {})
      })
      .catch(() => {
        if (!alive) return
        setSavedCode(null)
        if (onCodeChange) onCodeChange(null)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [isManager, onCodeChange])

  if (!isManager) return null

  const inviteText = savedCode
    ? `انضم إلى فريق الطوارئ عبر الرابط:\n${appUrl()}\n\nكود الانضمام: ${savedCode}`
    : ''

  async function saveCodeValue(rawValue, generated = false) {
    if (!isManager) {
      setErr('تعديل كود الانضمام متاح للمسؤول أو المساعد فقط')
      return
    }
    const v = normalizeJoinCode(rawValue)
    if (v.length < 4 || v.length > 64) {
      setErr('الكود لازم يكون من 4 إلى 64 حرف أو رقم')
      setMsg('')
      return
    }
    setBusy(generated ? 'gen' : 'save')
    setErr('')
    setMsg('')
    try {
      if (isOwner) {
        await db
          .upsertShared('config', { name: 'فريق الطوارئ' }, 'team', {
            groupId: GROUP,
            visibleTo: 'group',
          })
          .catch(() => {})
      }
      const stored = await db.setSecret('config', 'team', 'code', v, { ownerCanRead: true })
      const finalCode = stored || v
      setSavedCode(finalCode)
      if (onCodeChange) onCodeChange(finalCode)
      setCode('')
      setMsg(
        generated
          ? 'تم توليد وحفظ كود الانضمام — تقدر تنسخه وتبعته للناس دلوقتي'
          : 'تم حفظ كود الانضمام — تقدر تنسخه وتبعته للناس دلوقتي',
      )
    } catch (error) {
      setErr(parseSaveError(error))
    } finally {
      setBusy('')
    }
  }

  async function handleCopy(text, tag) {
    setErr('')
    const ok = await share.copy(text)
    if (ok) {
      setCopied(tag)
      window.setTimeout(() => setCopied(''), 2200)
    } else {
      setErr('تعذر النسخ التلقائي — حدد الكود وانسخه يدويًا')
    }
  }

  async function handleShareInvite() {
    if (!inviteText) return
    setErr('')
    const res = await share.link({
      title: 'دعوة للانضمام إلى فريق الطوارئ',
      text: inviteText,
      url: appUrl(),
    })
    if (res === 'copied') {
      setCopied('invite')
      window.setTimeout(() => setCopied(''), 2200)
    }
  }

  return (
    <div className={compact ? '' : 'mt-3'}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12px] font-bold text-white flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-secondary" /> كود الانضمام
        </p>
        {savedCode ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
            مفعّل
          </span>
        ) : !loading ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200">
            غير مضبوط
          </span>
        ) : null}
      </div>

      <p className="text-[11px] text-zinc-400 leading-relaxed mt-1 mb-2.5">
        اضبط هذا الكود لتحديد الكود المستخدم للانضمام، ثم انسخه مع رابط التطبيق وأرسله للأعضاء.
      </p>

      {loading ? (
        <div className="flex items-center gap-2 text-zinc-400 text-xs py-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> جاري التحقق من الكود…
        </div>
      ) : savedCode ? (
        <div className="rounded-2xl bg-black/45 border border-secondary/30 p-3 mb-3">
          <p className="text-[10px] text-zinc-400 mb-1.5">الكود الحالي للانضمام</p>
          <div className="flex items-center gap-2">
            <div
              dir="ltr"
              className="flex-1 h-11 rounded-xl bg-black/60 border border-white/15 px-4 flex items-center font-display tracking-[0.25em] text-white text-lg truncate select-all"
            >
              {savedCode}
            </div>
            <button
              type="button"
              onClick={() => handleCopy(savedCode, 'code')}
              className="h-11 px-3.5 rounded-xl bg-white/[0.1] border border-white/15 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition"
              aria-label="نسخ الكود"
            >
              {copied === 'code' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">تم</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2.5">
            <button
              type="button"
              onClick={() => handleCopy(inviteText, 'invite')}
              className="h-10 px-3 rounded-xl bg-secondary text-zinc-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition"
            >
              {copied === 'invite' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied === 'invite' ? 'تم نسخ الدعوة' : 'نسخ الدعوة (الرابط + الكود)'}
            </button>
            <button
              type="button"
              onClick={() => share.whatsapp('', inviteText)}
              className="h-10 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/35 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition"
            >
              <MessageCircle className="w-4 h-4" />
              إرسال عبر واتساب
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mt-2">
            <button
              type="button"
              onClick={handleShareInvite}
              className="flex-1 min-w-[140px] h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-zinc-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              مشاركة الدعوة
            </button>
            <button
              type="button"
              onClick={() => handleCopy(appUrl(), 'link')}
              className="flex-1 min-w-[140px] h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-zinc-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Link2 className="w-3.5 h-3.5" />}
              {copied === 'link' ? 'تم نسخ الرابط' : 'نسخ رابط التطبيق فقط'}
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-amber-400/10 border border-amber-300/30 px-3.5 py-2.5 mb-2.5">
          <p className="text-[11px] text-amber-200 leading-relaxed">
            لم يتم إضافة كود انضمام بعد — اكتب كودًا بالأسفل واضغط «حفظ الكود» أو اضغط «توليد كود» لإنشاء كود جاهز فورًا.
          </p>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveCodeValue(code, false)
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            if (err) setErr('')
            if (msg) setMsg('')
          }}
          placeholder={savedCode ? 'تغيير الكود (4 حروف أو أرقام على الأقل)' : 'اكتب الكود هنا (4 حروف أو أرقام على الأقل)'}
          autoComplete="off"
          maxLength={64}
          dir="ltr"
          className="flex-1 min-w-0 h-11 rounded-2xl bg-black/45 border border-white/15 px-4 text-sm text-white placeholder:text-zinc-500 placeholder:text-right focus:outline-none focus:border-secondary/60"
        />
        <div className="flex gap-2 shrink-0">
          <button
            type="submit"
            disabled={!!busy}
            className="flex-1 sm:flex-initial h-11 px-4 rounded-2xl bg-secondary text-zinc-900 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-[0.98] transition"
          >
            {busy === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            {savedCode ? 'تحديث الكود' : 'حفظ الكود'}
          </button>
          <button
            type="button"
            disabled={!!busy}
            onClick={() => saveCodeValue(randomSixDigitCode(), true)}
            className="h-11 px-3.5 rounded-2xl bg-white/[0.08] border border-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-[0.98] transition"
            title="توليد وحفظ كود عشوائي"
          >
            {busy === 'gen' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-secondary" />}
            توليد كود
          </button>
        </div>
      </form>

      {msg && <p className="mt-2 text-[11px] text-emerald-300 font-semibold">{msg}</p>}
      {err && <p className="mt-2 text-[11px] text-primary font-semibold">{err}</p>}
    </div>
  )
}
