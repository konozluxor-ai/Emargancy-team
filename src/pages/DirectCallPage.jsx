import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ChevronRight,
  PhoneCall,
  PhoneOff,
  Send,
  Mic,
  Square,
  Play,
  Loader2,
  Info,
} from 'lucide-react'
import { audio } from '../lib/audio'
import { messaging } from '../lib/messaging'
import { push } from '../lib/push'
import { useLiveShared } from '../lib/useLive'
import {
  RING_URL,
  RING_TIMEOUT_MS,
  ageMs,
  statusOf,
  callStateOf,
  clockOf,
  timeAgo,
  placeDirectCall,
  setCallStatus,
} from '../teamStore'
import { t, timeAgoT, clockT } from '../i18n'

export default function DirectCallPage({ user, myName, isManager }) {
  const { id: peerId } = useParams()
  const navigate = useNavigate()
  const { data: members } = useLiveShared('members', { limit: 200, order: '-updatedAt' })
  const { data: calls } = useLiveShared('calls', { limit: 20, order: '-createdAt' })

  const peer = (members || []).find((m) => m.id === peerId)
  const peerName = peer?.name || t('عضو')
  const st = statusOf(peer?.status)

  const [channelId, setChannelId] = useState(null)
  const [msgs, setMsgs] = useState([])
  const [loadingMsgs, setLoadingMsgs] = useState(true)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [recorder, setRecorder] = useState(null)
  const [recBusy, setRecBusy] = useState(false)
  const [err, setErr] = useState('')
  const [callErr, setCallErr] = useState('')
  const [calling, setCalling] = useState(false)
  const bottomRef = useRef(null)

  // The private thread between me and this member
  useEffect(() => {
    let alive = true
    if (!peerId || !user?.id || peerId === user.id) {
      setLoadingMsgs(false)
      return undefined
    }
    setChannelId(null)
    setMsgs([])
    setLoadingMsgs(true)
    ;(async () => {
      try {
        const ch = await messaging.createDM(peerId)
        if (!alive) return
        setChannelId(ch.id)
        const history = await messaging.getMessages(ch.id, { limit: 80 })
        if (alive) setMsgs(history || [])
      } catch {
        if (alive) setErr(t('تعذر فتح الشات الخاص — تأكد إن الطرف التاني داخل بحسابه.'))
      } finally {
        if (alive) setLoadingMsgs(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [peerId, user?.id])

  useEffect(() => {
    if (!channelId) return undefined
    const sub = messaging.onMessage(channelId, (msg) => {
      setMsgs((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
    })
    return () => sub.unsubscribe()
  }, [channelId])

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ block: 'end' })
  }, [msgs.length])

  // Outgoing call status between me and this member
  const myCall = (calls || []).find(
    (c) =>
      (c.byId === user?.id && c.toId === peerId) || (c.byId === peerId && c.toId === user?.id),
  )
  const myCallState = myCall ? callStateOf(myCall.status) : null
  // Only a FRESH ring counts as "still ringing" — an old one left the button
  // stuck on "إنهاء", which made re-calling that member impossible.
  const ringingOut =
    myCall &&
    myCall.status === 'ringing' &&
    myCall.byId === user?.id &&
    ageMs(myCall.createdAt) < RING_TIMEOUT_MS

  // Write off a ring nobody answered, so the row never stays 'ringing' forever.
  useEffect(() => {
    if (!myCall || myCall.status !== 'ringing' || myCall.byId !== user?.id) return
    if (ageMs(myCall.createdAt) < RING_TIMEOUT_MS) return
    setCallStatus(myCall.id, 'missed').catch(() => {})
  }, [myCall, user?.id])

  async function startCall() {
    if (!peer || calling) return
    setCalling(true)
    setCallErr('')
    try {
      await placeDirectCall({ by: { id: user.id, name: myName }, to: { id: peer.id, name: peerName } })
      try {
        await push.send(peer.id, {
          title: t('اتصال مباشر من {n}', { n: myName }),
          body: t('بيحاول يتصل بيك — افتح التطبيق للرد'),
          url: `#/call/${user.id}`,
        })
      } catch {
        /* push is best effort — the ringing screen still shows while they have the app open */
      }
      const el = new Audio(RING_URL)
      el.volume = 0.35
      const p = el.play()
      if (p && p.catch) p.catch(() => {})
    } catch {
      setCallErr(t('تعذر بدء الاتصال — جرّب تاني'))
    } finally {
      setCalling(false)
    }
  }

  async function endCall() {
    if (!myCall) return
    try {
      await setCallStatus(myCall.id, 'ended')
    } catch {
      setCallErr(t('تعذر إنهاء الاتصال'))
    }
  }

  async function sendText(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || !channelId || sending) return
    setSending(true)
    setErr('')
    try {
      const sent = await messaging.send(channelId, { text: body })
      setMsgs((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]))
      setText('')
    } catch {
      setErr(t('تعذر إرسال الرسالة'))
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
      setRecorder(rec)
    } catch {
      setErr(t('تعذر الوصول للمايك'))
    }
  }

  async function stopRec(send) {
    const rec = recorder
    setRecorder(null)
    if (!rec) return
    if (!send) {
      try {
        rec.cancel()
      } catch {
        /* ignore */
      }
      return
    }
    if (!channelId) {
      setErr(t('الشات الخاص مش جاهز لسه'))
      return
    }
    setRecBusy(true)
    try {
      const { url } = await rec.save()
      const sent = await messaging.send(channelId, { audio: url })
      setMsgs((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]))
    } catch {
      setErr(t('تعذر إرسال الرسالة الصوتية'))
    } finally {
      setRecBusy(false)
    }
  }

  function playVoice(url) {
    try {
      audio.play(url, { title: t('رسالة صوتية'), artist: peerName })
    } catch {
      setErr(t('تعذر تشغيل الرسالة'))
    }
  }

  const isSelf = peerId === user?.id
  const peerGone = peer && peer.removed === true

  return (
    <div className="h-full flex flex-col app-surface">
      <header className="shrink-0 px-4 md:px-8 pt-4 pb-3 border-b border-white/[0.06]">
        <div className="max-w-3xl mx-auto w-full flex items-center gap-3">
          <button
            onClick={() => navigate('/calls')}
            className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 grid place-items-center text-zinc-300 shrink-0"
            aria-label={t('رجوع')}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-lg md:text-xl text-white truncate">{peerName}</h1>
            <p className="text-[11px] text-zinc-400 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
              {t(st.label)}
              {peer?.updatedAt && <span className="text-zinc-600">· {timeAgoT(peer.updatedAt)}</span>}
            </p>
          </div>
          {isManager && !isSelf && (
            <button
              onClick={ringingOut ? endCall : startCall}
              disabled={calling}
              className={`shrink-0 h-10 px-4 rounded-2xl text-xs font-bold flex items-center gap-2 transition active:scale-95 disabled:opacity-50 ${
                ringingOut
                  ? 'bg-white/[0.08] border border-white/15 text-zinc-200'
                  : 'bg-emerald-500 text-white'
              }`}
            >
              {ringingOut ? <PhoneOff className="w-4 h-4" /> : <PhoneCall className="w-4 h-4" />}
              {calling ? '…' : ringingOut ? t('إنهاء') : t('اتصال')}
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 py-4">
        <div className="max-w-3xl mx-auto w-full flex flex-col gap-2.5">
          {myCallState && (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2 h-2 rounded-full ${myCallState.dot}`} />
                <p className="text-[11px] text-zinc-300 truncate">
                  {t('اتصال {k} · {s} · {c}', {
                    k: myCall.byId === user?.id ? t('صادر') : t('وارد'),
                    s: t(myCallState.label),
                    c: clockT(myCall.createdAt),
                  })}
                </p>
              </div>
              {myCall.status === 'ringing' && (
                <button
                  onClick={endCall}
                  className="shrink-0 h-8 px-3 rounded-lg bg-white/[0.08] border border-white/10 text-[10px] font-bold text-zinc-200"
                >
                  {t('إنهاء')}
                </button>
              )}
            </div>
          )}

          {callErr && (
            <p className="text-[11px] text-primary px-1">{callErr}</p>
          )}

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] px-3.5 py-2.5 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-zinc-500 mt-0.5 shrink-0" />
            <p className="text-[10px] leading-relaxed text-zinc-500">
              {t('الاتصال بيوصل كتنبيه رنين على جهازه. الكلام بينكم هنا في الشات الخاص — رسائل صوتية ونص. مفيش مكالمة صوتية مباشرة.')}
            </p>
          </div>

          {loadingMsgs && (
            <div className="flex items-center justify-center gap-2 py-10 text-zinc-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري تحميل المحادثة…')}
            </div>
          )}
          {!loadingMsgs && msgs.length === 0 && (
            <div className="text-center py-10">
              <p className="text-sm text-zinc-400">{t('مفيش كلام بينكم لسه.')}</p>
              <p className="text-xs text-zinc-600 mt-1">{t('ابعت رسالة أو اتصل بيه.')}</p>
            </div>
          )}

          {msgs.map((m) => {
            const own = m.senderId === user?.id
            const isAudio = m.type === 'audio'
            return (
              <div key={m.id} className={`flex ${own ? 'justify-start' : 'justify-end'}`}>
                <div
                  className={`max-w-[85%] md:max-w-[70%] rounded-3xl px-4 py-2.5 border ${
                    own
                      ? 'bg-primary/15 border-primary/25 rounded-bl-lg'
                      : 'bg-white/[0.06] border-white/10 rounded-br-lg'
                  }`}
                >
                  {isAudio ? (
                    <button
                      onClick={() => playVoice(m.metadata?.audioUrl)}
                      className="flex items-center gap-2.5 text-white"
                    >
                      <span className="w-9 h-9 rounded-full bg-white/10 grid place-items-center">
                        <Play className="w-4 h-4" />
                      </span>
                      <span className="text-xs text-zinc-300">{t('رسالة صوتية — اضغط للتشغيل')}</span>
                    </button>
                  ) : (
                    <p className="text-sm text-white leading-relaxed whitespace-pre-wrap break-words">
                      {m.content}
                    </p>
                  )}
                  <p className="text-[10px] text-zinc-500 mt-1 text-start">{clockT(m.createdAt)}</p>
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="shrink-0 border-t border-white/[0.06] px-3 md:px-8 py-3 pb-[calc(env(safe-area-inset-bottom)+0.6rem)] md:pb-4 bg-black/30 backdrop-blur">
        <div className="max-w-3xl mx-auto w-full">
          {err && <p className="text-[11px] text-primary mb-2">{err}</p>}
          {!peer || isSelf || peerGone ? (
            <p className="text-[11px] text-zinc-500 py-2">
              {isSelf
                ? t('ده حسابك انت.')
                : peerGone
                  ? t('العضو ده اتشال من قايمة الفريق.')
                  : t('العضو مش موجود في الفريق.')}
            </p>          ) : recorder ? (
            <div className="flex items-center gap-3 rounded-2xl bg-primary/15 border border-primary/30 px-4 py-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary blink-dot" />
              <p className="flex-1 text-xs text-white">{t('جاري التسجيل…')}</p>
              <button
                onClick={() => stopRec(false)}
                className="h-9 px-3 rounded-xl bg-white/10 text-zinc-300 text-xs font-semibold"
              >
                {t('إلغاء')}
              </button>
              <button
                onClick={() => stopRec(true)}
                className="h-9 px-3 rounded-xl bg-primary text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Square className="w-3.5 h-3.5" /> {t('إرسال')}
              </button>
            </div>
          ) : (
            <form onSubmit={sendText} className="flex items-center gap-2">
              <button
                type="button"
                onClick={startRec}
                disabled={recBusy || !channelId}
                className="shrink-0 w-11 h-11 rounded-2xl bg-white/[0.07] border border-white/10 grid place-items-center text-zinc-300 active:scale-95 transition disabled:opacity-40"
                aria-label={t('تسجيل صوتي')}
              >
                {recBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mic className="w-5 h-5" />}
              </button>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('اكتب للعضو…')}
                className="flex-1 min-w-0 h-11 rounded-2xl bg-white/[0.07] border border-white/10 px-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-primary/50"
              />
              <button
                type="submit"
                disabled={!text.trim() || sending || !channelId}
                className="shrink-0 w-11 h-11 rounded-2xl bg-primary grid place-items-center text-white active:scale-95 transition disabled:opacity-40"
                aria-label={t('إرسال')}
              >
                {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
