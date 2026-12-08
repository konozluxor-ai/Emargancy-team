import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Radio,
  Send,
  Loader2,
  Lock,
  UserPlus,
  UserMinus,
  Users2,
  SignalHigh,
  SignalLow,
  Mic,
  Square,
  Play,
  Trash2,
} from 'lucide-react'
import { db } from '../lib/db'
import { audio } from '../lib/audio'
import { useLiveShared } from '../lib/useLive'
import { t, clockT } from '../i18n'
import {
  GROUP,
  WAVES,
  CHANNEL_COUNT,
  channelAddress,
  activeMembers,
} from '../teamStore'

// اللاسلكي: موجات وقنوات. كل موجة شبكة من 50 قناة (192.168.1.1 → .50)،
// والموجة المخصصة للمسؤول والمساعد واللي يضيفوه بس.
// الضبط اليدوي: العضو بيكتب رقم القناة (12) أو العنوان كامل (192.168.1.12).
function parseChannel(v) {
  const raw = String(v || '').trim().replace(/\s+/g, '')
  if (!raw) return null
  const tail = raw.includes('.') ? raw.split('.').pop() : raw
  if (!/^\d{1,3}$/.test(tail)) return null
  const n = Number(tail)
  if (!Number.isFinite(n) || n < 1 || n > CHANNEL_COUNT) return null
  return n
}

export default function WirelessPage({ user, myName, members = [], isManager }) {
  const team = useMemo(() => activeMembers(members), [members])
  const [wave, setWave] = useState('w1')
  const [tuned, setTuned] = useState(null)
  const [manual, setManual] = useState('')
  const [manualErr, setManualErr] = useState('')
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [picker, setPicker] = useState(false)
  const [recorder, setRecorder] = useState(null)
  const [recBusy, setRecBusy] = useState(false)
  const [playingId, setPlayingId] = useState('')
  const recorderRef = useRef(null)
  const seenVoiceRef = useRef(null)

  const { data: presence } = useLiveShared('wireless', { limit: 200 })
  const { data: customRows } = useLiveShared('wirelessCustom', { limit: 100 })

  const isCustom = wave === 'custom'
  const channel = !isCustom && tuned && tuned.wave === wave ? tuned.channel : null

  const customIds = useMemo(
    () => new Set((customRows || []).map((r) => r.userId || r.id).filter(Boolean)),
    [customRows],
  )
  const canCustom = isManager || customIds.has(user?.id)

  const { data: messages } = useLiveShared('wirelessMessages', {
    filters: { wave, channel: isCustom ? 0 : channel == null ? -1 : channel },
    limit: 40,
    order: '-createdAt',
  })

  const rows = useMemo(() => (messages || []).slice().reverse(), [messages])
  const peers = useMemo(
    () =>
      (presence || []).filter(
        (r) => r && r.wave === wave && (isCustom ? r.channel === 0 : r.channel === channel),
      ),
    [presence, wave, channel, isCustom],
  )

  // الرسائل الصوتية: الجديدة من غيرك بتتعزف لوحدها — كل اللي على القناة يسمعها.
  // (بس اللي وصلوا في آخر دقيقة ونص، عشان التنقّل بين القنوات ما يشغّلش القديم)
  useEffect(() => {
    const voices = (rows || []).filter((m) => m.kind === 'voice' && m.audioUrl)
    if (seenVoiceRef.current === null) {
      seenVoiceRef.current = new Set(voices.map((m) => m.id))
      return
    }
    const fresh = voices.filter((m) => !seenVoiceRef.current.has(m.id))
    voices.forEach((m) => seenVoiceRef.current.add(m.id))
    const now = Date.now()
    const incoming = fresh
      .filter((m) => {
        if (m.byId === user?.id) return false
        const at = new Date(m.at || m.createdAt || 0).getTime()
        return Number.isFinite(at) && now - at < 90_000
      })
      .pop()
    if (!incoming) return
    try {
      audio.play(incoming.audioUrl, {
        title: t('رسالة صوتية'),
        artist: incoming.byName || t('اللاسلكي'),
        onEnd: () => setPlayingId(''),
      })
      setPlayingId(incoming.id)
    } catch {
      /* التشغيل محتاج لمسة — الزرار موجود في الرسالة */
    }
  }, [rows, user?.id])

  // لو الصفحة اتقفلت والسجل شغال — نقفل المايك (مرة واحدة عند الخروج بس)
  useEffect(
    () => () => {
      const rec = recorderRef.current
      if (rec) {
        try {
          rec.cancel()
        } catch {
          /* ignore */
        }
      }
    },
    [],
  )

  // عدد اللي على كل قناة — بيظهر جنب رقم القناة
  const occupancy = useMemo(() => {
    const map = {}
    ;(presence || []).forEach((r) => {
      if (!r || r.wave !== wave) return
      const c = Number(r.channel) || 0
      map[c] = (map[c] || 0) + 1
    })
    return map
  }, [presence, wave])

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(id)
  }, [toast])

  async function tune(ch) {
    setErr('')
    try {
      await db.upsertShared(
        'wireless',
        {
          userId: user.id,
          name: myName,
          wave,
          channel: ch,
          at: new Date().toISOString(),
        },
        user.id,
        { groupId: GROUP, visibleTo: 'group' },
      )
      setTuned({ wave, channel: ch })
      setToast(t('أنت على قناة {c}', { c: channelAddress(ch) }))
    } catch {
      setErr(t('تعذر إرسال الرسالة على القناة'))
    }
  }

  function tuneManual(e) {
    e.preventDefault()
    const n = parseChannel(manual)
    if (n == null) {
      setManualErr(
        t('اكتب رقم قناة من 1 لـ {n} — مثال 192.168.1.12 أو 12.', { n: CHANNEL_COUNT }),
      )
      return
    }
    setManualErr('')
    setManual('')
    tune(n)
  }

  // كارت الضبط اليدوي — بيظهر في اختيار القناة وفي القناة المضبوطة
  const manualForm = (
    <form
      onSubmit={tuneManual}
      className="mt-2 rounded-2xl bg-black/40 border border-emerald-400/25 p-2.5"
    >
      <p className="text-[10px] text-emerald-300/80 flex items-center gap-1.5 mb-1.5">
        <Radio className="w-3 h-3" /> {t('ضبط يدوي')}
      </p>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-1 rounded-xl bg-white/[0.06] border border-emerald-400/25 px-2 focus-within:border-emerald-400/60">
          <span dir="ltr" className="text-[11px] text-emerald-300/70 tabular-nums shrink-0">
            192.168.1.
          </span>
          <input
            value={manual}
            onChange={(e) => {
              setManual(e.target.value)
              setManualErr('')
            }}
            dir="ltr"
            inputMode="numeric"
            placeholder="12"
            aria-label={t('ضبط يدوي')}
            className="flex-1 min-w-0 h-10 bg-transparent text-sm text-white tabular-nums placeholder:text-gray-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="shrink-0 h-10 px-3 rounded-xl bg-emerald-500 text-black text-[11px] font-bold active:scale-95 transition"
        >
          {t('اضبط')}
        </button>
      </div>
      {manualErr && <p className="mt-1.5 text-[10px] text-primary leading-relaxed">{manualErr}</p>}
      <p className="mt-1 text-[9px] text-gray-500 leading-relaxed">
        {t('اكتب آخر رقم بس (12) أو العنوان كامل (192.168.1.12).')}
      </p>
    </form>
  )

  async function leaveChannel() {
    setErr('')
    setTuned(null)
    try {
      await db.deleteShared('wireless', user.id, GROUP)
    } catch {
      /* القناة اتصفّرت عندك على الأقل */
    }
  }

  async function send(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || sending) return
    if (!isCustom && channel == null) return
    setSending(true)
    setErr('')
    try {
      await db.insertShared(
        'wirelessMessages',
        {
          wave,
          channel: isCustom ? 0 : channel,
          text: body,
          byId: user.id,
          byName: myName,
          at: new Date().toISOString(),
        },
        undefined,
        { groupId: GROUP, visibleTo: 'group' },
      )
      setText('')
    } catch {
      setErr(t('تعذر إرسال الرسالة على القناة'))
    } finally {
      setSending(false)
    }
  }

  async function startRec() {
    if (!audio.isSupported) {
      setErr(t('التسجيل الصوتي مش مدعوم في المتصفح ده'))
      return
    }
    setErr('')
    try {
      const rec = await audio.record()
      recorderRef.current = rec
      setRecorder(rec)
    } catch {
      setErr(t('تعذر الوصول للمايك'))
    }
  }

  async function stopRec(carry) {
    const rec = recorder
    recorderRef.current = null
    setRecorder(null)
    if (!rec) return
    if (!carry) {
      try {
        rec.cancel()
      } catch {
        /* ignore */
      }
      return
    }
    if (!isCustom && channel == null) return
    setRecBusy(true)
    setErr('')
    try {
      const { url } = await rec.save()
      await db.insertShared(
        'wirelessMessages',
        {
          wave,
          channel: isCustom ? 0 : channel,
          kind: 'voice',
          audioUrl: url,
          byId: user.id,
          byName: myName,
          at: new Date().toISOString(),
        },
        undefined,
        { groupId: GROUP, visibleTo: 'group' },
      )
      setToast(t('اتبعثت الرسالة الصوتية على القناة'))
    } catch {
      setErr(t('تعذر إرسال الرسالة الصوتية'))
    } finally {
      setRecBusy(false)
    }
  }

  function playVoice(m) {
    if (!m.audioUrl) return
    try {
      audio.play(m.audioUrl, {
        title: t('رسالة صوتية'),
        artist: m.byName || t('اللاسلكي'),
        onEnd: () => setPlayingId(''),
      })
      setPlayingId(m.id)
    } catch {
      setErr(t('تعذر تشغيل الرسالة'))
    }
  }

  async function addToCustom(m) {
    setErr('')
    try {
      await db.upsertShared(
        'wirelessCustom',
        {
          userId: m.id,
          name: m.name || '',
          addedById: user.id,
          at: new Date().toISOString(),
        },
        m.id,
        { groupId: GROUP, visibleTo: 'group' },
      )
      setToast(t('تمت الإضافة'))
    } catch {
      setErr(t('مش مسموح لك تدخل الموجة المخصصة — كلّم المسؤول أو المساعد.'))
    }
  }

  async function removeFromCustom(id) {
    setErr('')
    try {
      await db.deleteShared('wirelessCustom', id, GROUP)
      setToast(t('تمت الإزالة'))
    } catch {
      setErr(t('مش مسموح لك تدخل الموجة المخصصة — كلّم المسؤول أو المساعد.'))
    }
  }

  const chatView = (
    <>
      <div className="mt-3 rounded-2xl bg-black/40 border border-emerald-400/20 p-2.5">
        <p className="text-[10px] text-emerald-300/80 flex items-center gap-1.5 mb-1.5">
          <Users2 className="w-3 h-3" /> {t('اللي على نفس القناة')} ({peers.length})
        </p>
        <div className="flex flex-wrap gap-1.5">
          {peers.map((p) => (
            <span
              key={p.id || p.userId}
              className="text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-200"
            >
              {p.userId === user?.id ? t('أنا') : p.name || t('عضو')}
            </span>
          ))}
          {peers.length === 0 && (
            <p className="text-[10px] text-gray-500">{t('مفيش حد على القناة دي لسه')}</p>
          )}
        </div>
      </div>

      <div className="mt-3 flex-1 min-h-[9rem] max-h-72 overflow-y-auto rounded-2xl bg-black/30 border border-white/10 p-2.5 flex flex-col gap-2">
        {rows.length === 0 && (
          <p className="text-[11px] text-gray-500 text-center py-6">
            {t('مفيش رسائل على القناة دي لسه.')}
          </p>
        )}
        {rows.map((m) => {
          const own = m.byId === user?.id
          return (
            <div key={m.id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-xl px-3 py-1.5 border ${
                  own
                    ? 'bg-emerald-500/15 border-emerald-400/30'
                    : 'bg-white/[0.06] border-white/10'
                }`}
              >
                {!own && (
                  <p className="text-[10px] font-bold text-emerald-300 mb-0.5">
                    {m.byName || t('عضو')}
                  </p>
                )}
                {m.kind === 'voice' && m.audioUrl ? (
                  <button
                    onClick={() => playVoice(m)}
                    className="flex items-center gap-2 text-xs text-white active:scale-[0.98] transition"
                  >
                    <span className="w-8 h-8 shrink-0 rounded-full bg-emerald-500/20 border border-emerald-400/40 grid place-items-center">
                      {playingId === m.id ? (
                        <Square className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-emerald-300" />
                      )}
                    </span>
                    <span>
                      {playingId === m.id
                        ? t('بيتشغل…')
                        : t('رسالة صوتية — اضغط للتشغيل')}
                    </span>
                  </button>
                ) : (
                  <p className="text-xs text-white leading-relaxed break-words">{m.text}</p>
                )}
                <p className="text-[9px] text-gray-500 mt-0.5">{clockT(m.at || m.createdAt)}</p>
              </div>
            </div>
          )
        })}
      </div>

      {recorder ? (
        <div className="mt-2 flex items-center gap-2 rounded-2xl bg-primary/15 border border-primary/50 px-3 py-2">
          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shrink-0" />
          <p className="flex-1 min-w-0 text-xs text-white">{t('جاري التسجيل…')}</p>
          <button
            onClick={() => stopRec(true)}
            disabled={recBusy}
            className="shrink-0 w-9 h-9 rounded-xl bg-emerald-500 grid place-items-center text-black active:scale-95 transition disabled:opacity-40"
            aria-label={t('إرسال')}
          >
            {recBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
          <button
            onClick={() => stopRec(false)}
            disabled={recBusy}
            className="shrink-0 w-9 h-9 rounded-xl bg-white/[0.06] border border-white/15 grid place-items-center text-gray-300 active:scale-95 transition disabled:opacity-40"
            aria-label={t('إلغاء')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={send} className="mt-2 flex items-center gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('اكتب على القناة…')}
            className="flex-1 min-w-0 h-11 rounded-2xl bg-white/[0.06] border border-emerald-400/25 px-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-emerald-400/60"
          />
          <button
            type="button"
            onClick={startRec}
            disabled={recBusy}
            className="shrink-0 w-11 h-11 rounded-2xl bg-white/[0.06] border border-emerald-400/25 grid place-items-center text-emerald-300 active:scale-95 transition disabled:opacity-40"
            aria-label={t('تسجيل صوتي')}
          >
            {recBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mic className="w-5 h-5" />}
          </button>
          <button
            type="submit"
            disabled={!text.trim() || sending}
            className="shrink-0 w-11 h-11 rounded-2xl bg-emerald-500 grid place-items-center text-black active:scale-95 transition disabled:opacity-40"
            aria-label={t('إرسال')}
          >
            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </form>
      )}
      {!recorder && (
        <p className="mt-1.5 text-[9px] text-gray-500 leading-relaxed">
          {t('دوس المايك وسجّل — الرسالة الصوتية بتوصل كل اللي على القناة.')}
        </p>
      )}
      {err && <p className="mt-2 text-[11px] text-primary">{err}</p>}
      {toast && <p className="mt-2 text-[11px] text-emerald-400">{toast}</p>}
    </>
  )

  return (
    <div className="radio-grid-bg rounded-3xl border border-emerald-400/20 bg-[#04140f]/80 p-3 md:p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 grid place-items-center">
            <Radio className="w-5 h-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-lg text-white leading-tight">{t('اللاسلكي')}</p>
            <p className="text-[10px] text-emerald-300/70 truncate">
              {CHANNEL_COUNT} {t('القناة')} · 192.168.1.1 → 192.168.1.{CHANNEL_COUNT}
            </p>
          </div>
        </div>
        <div className="flex items-end gap-[3px] h-6 radio-bars" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="w-[3px] h-full bg-emerald-400 rounded-full origin-bottom"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>
      </div>

      {/* الموجات */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {WAVES.map((w) => (
          <button
            key={w.key}
            onClick={() => {
              setWave(w.key)
              setErr('')
            }}
            className={`shrink-0 h-9 px-3 rounded-xl text-[11px] font-bold border transition ${
              wave === w.key
                ? 'bg-emerald-500 text-black border-emerald-400'
                : 'bg-white/[0.04] text-emerald-200/80 border-emerald-400/20'
            }`}
          >
            {w.custom ? `🔒 ${t(w.label)}` : t(w.label)}
          </button>
        ))}
      </div>

      {/* الموجة المخصصة */}
      {isCustom ? (
        !canCustom ? (
          <div className="mt-4 rounded-2xl bg-black/40 border border-white/10 px-4 py-6 text-center">
            <Lock className="w-5 h-5 text-gray-500 mx-auto" />
            <p className="mt-2 text-[11px] text-gray-400 leading-relaxed">
              {t('مش مسموح لك تدخل الموجة المخصصة — كلّم المسؤول أو المساعد.')}
            </p>
            <p className="mt-1 text-[10px] text-gray-600 leading-relaxed">
              {t('الموجة المخصصة للمسؤول والمساعد واللي يضيفوه بس — مش مفتوحة لباقي الفريق.')}
            </p>
          </div>
        ) : (
          <>
            <div className="mt-3 rounded-2xl bg-black/40 border border-emerald-400/20 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-300" />
                  {t('عضوية الموجة المخصصة')} ({customIds.size})
                </p>
                {isManager && (
                  <button
                    onClick={() => setPicker((p) => !p)}
                    className="h-8 px-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> {t('إضافة عضو')}
                  </button>
                )}
              </div>
              <p className="mt-1 text-[10px] text-gray-400 leading-relaxed">
                {t('المسؤول والمساعد بيضيفوا اللي هما عاوزينه.')}
              </p>

              {isManager && picker && (
                <div className="mt-2 flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                  {team
                    .filter((m) => !customIds.has(m.id))
                    .map((m) => (
                      <button
                        key={m.id}
                        onClick={() => addToCustom(m)}
                        className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-[11px] text-gray-200"
                      >
                        <span className="truncate">{m.name || t('عضو')}</span>
                        <UserPlus className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                      </button>
                    ))}
                  {team.filter((m) => !customIds.has(m.id)).length === 0 && (
                    <p className="text-[10px] text-gray-500 py-2">{t('كل الأعضاء داخلين الموجة.')}</p>
                  )}
                </div>
              )}

              <div className="mt-2 flex flex-wrap gap-1.5">
                {(customRows || []).map((r) => {
                  const id = r.userId || r.id
                  const member = team.find((m) => m.id === id)
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-200"
                    >
                      {member?.name || r.name || t('عضو')}
                      {isManager && id !== user?.id && (
                        <button
                          onClick={() => removeFromCustom(id)}
                          aria-label={t('تمت الإزالة')}
                          className="text-emerald-300/70 hover:text-primary"
                        >
                          <UserMinus className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  )
                })}
                {customIds.size === 0 && (
                  <p className="text-[10px] text-gray-500">{t('مفيش حد في الموجة المخصصة لسه.')}</p>
                )}
              </div>

              {customIds.has(user?.id) && (
                <button
                  onClick={() => removeFromCustom(user.id)}
                  className="mt-2 h-8 px-3 rounded-xl bg-white/[0.05] border border-white/10 text-[10px] text-gray-300"
                >
                  {t('خروج من الموجة المخصصة')}
                </button>
              )}
            </div>
            {chatView}
          </>
        )
      ) : channel == null ? (
        <>
          <p className="mt-3 text-[10px] text-gray-400 flex items-center gap-1.5">
            <SignalLow className="w-3.5 h-3.5 text-emerald-300" /> {t('اضبط على قناة')}
          </p>
          {manualForm}
          <div className="mt-2 grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
            {Array.from({ length: CHANNEL_COUNT }, (_, i) => i + 1).map((n) => {
              const busy = occupancy[n] || 0
              return (
                <button
                  key={n}
                  onClick={() => tune(n)}
                  className={`h-11 rounded-xl border text-[10px] font-bold tabular-nums flex flex-col items-center justify-center transition active:scale-95 ${
                    busy
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/[0.04] border-white/10 text-gray-300'
                  }`}
                >
                  <span dir="ltr">192.168.1.{n}</span>
                  {busy > 0 && (
                    <span className="text-[8px] text-emerald-300/80 flex items-center gap-0.5">
                      <SignalHigh className="w-2.5 h-2.5" /> {busy}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-[10px] text-gray-500 leading-relaxed">
            {t('قناة مفتوحة لكل الفريق — 50 تردد من 1 لـ 50.')}
          </p>
        </>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-3 py-2">
            <div className="min-w-0">
              <p className="text-[10px] text-emerald-300/80">{t('القناة')}</p>
              <p dir="ltr" className="font-display text-base text-white tabular-nums">
                {channelAddress(channel)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTuned(null)}
                className="h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-gray-300"
              >
                {t('تغيير القناة')}
              </button>
              <button
                onClick={leaveChannel}
                className="h-9 px-3 rounded-xl bg-black/40 border border-emerald-400/30 text-[10px] font-semibold text-emerald-300 flex items-center gap-1"
              >
                <SignalLow className="w-3.5 h-3.5" /> {t('خروج من القناة')}
              </button>
            </div>
          </div>
          {manualForm}
          {channel && (occupancy[channel] || 0) > 1 && (
            <p className="mt-1 text-[10px] text-emerald-300/70 leading-relaxed">
              {t('القناة {c} مشغولة — ممكن تنضم أو تختار غيرها.', {
                c: channelAddress(channel),
              })}
            </p>
          )}
          {chatView}
        </>
      )}
    </div>
  )
}
