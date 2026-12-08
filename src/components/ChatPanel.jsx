import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Send,
  Mic,
  Square,
  Play,
  Loader2,
  History,
  Siren,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react'
import { db } from '../lib/db'
import { audio } from '../lib/audio'
import { maps } from '../lib/maps'
import { useLiveShared } from '../lib/useLive'
import { t, clockT } from '../i18n'
import {
  GROUP,
  alertHeadlineOf,
  chatTriggerOf,
  fireChatAlert,
  mapAlertResponse,
  notifyTeamPush,
  presenceResponseOf,
} from '../teamStore'

const PAGE = 50

export default function ChatPanel({ user, myName, members = [], isManager, compact = false }) {
  const navigate = useNavigate()
  const { data: messages, loading } = useLiveShared('messages', { limit: 200, order: '-createdAt' })
  const { data: alerts } = useLiveShared('alerts', { limit: 10, order: '-createdAt' })
  const activeAlert = (alerts || []).find(
    (a) => a.status === 'active' && (!a.kind || a.kind === 'sos'),
  )
  const [older, setOlder] = useState([])
  const [olderBusy, setOlderBusy] = useState(false)
  const [exhausted, setExhausted] = useState(false)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [recorder, setRecorder] = useState(null)
  const [recBusy, setRecBusy] = useState(false)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [editing, setEditing] = useState(null)
  const [busyId, setBusyId] = useState('')
  const bottomRef = useRef(null)
  const recorderRef = useRef(null)

  const photoById = useMemo(() => {
    const map = new Map()
    ;(members || []).forEach((m) => {
      if (m && m.id && m.photo) map.set(m.id, m.photo)
    })
    return map
  }, [members])

  const live = useMemo(() => (messages || []).slice().reverse(), [messages])
  const list = useMemo(() => {
    const seen = new Set(older.map((m) => m.id))
    return [...older, ...live.filter((m) => !seen.has(m.id))]
  }, [older, live])

  useEffect(() => {
    if (bottomRef.current) bottomRef.current.scrollIntoView({ block: 'end' })
  }, [list.length])

  useEffect(() => {
    if (!toast) return undefined
    const id = setTimeout(() => setToast(''), 4200)
    return () => clearTimeout(id)
  }, [toast])

  useEffect(
    () => () => {
      try {
        recorderRef.current?.cancel()
      } catch {
        /* ignore */
      }
      recorderRef.current = null
    },
    [],
  )

  async function loadOlder() {
    if (olderBusy || exhausted) return
    const cursor = list[0]?.createdAt
    if (!cursor) return
    setOlderBusy(true)
    setErr('')
    try {
      const rows = await db.selectShared(
        'messages',
        { createdAt: { lt: cursor } },
        { limit: PAGE, order: '-createdAt' },
      )
      const batch = (rows || []).slice().reverse()
      if (batch.length < PAGE) setExhausted(true)
      setOlder((prev) => {
        const seen = new Set(prev.map((m) => m.id))
        return [...batch.filter((m) => !seen.has(m.id)), ...prev]
      })
    } catch {
      setErr(t('تعذر تحميل الرسائل الأقدم'))
    } finally {
      setOlderBusy(false)
    }
  }

  async function raiseFromChat(trigger) {
    let coords = null
    try {
      coords = await maps.getCurrentLocation()
    } catch {
      coords = null
    }
    await fireChatAlert({
      by: user,
      byName: myName,
      body: trigger.body,
      fromManager: trigger.fromManager,
      coords,
    })
    const headline = trigger.fromManager
      ? t('استدعاء عاجل من مسؤول الفريق')
      : t('استدعاء عاجل من عضو الفريق')
    setToast(t('الصفارة شغالة — الجملة بقت استدعاء'))
    notifyTeamPush({
      isManager,
      members,
      excludeId: user?.id,
      payload: {
        title: `${headline} — ${myName}`,
        body: trigger.body,
        url: '#/alerts',
        sound: 'siren',
      },
    }).catch(() => {})
  }

  async function sendText(e) {
    e.preventDefault()
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    setErr('')
    try {
      await db.insertShared(
        'messages',
        { kind: 'text', text: body, byId: user.id, byName: myName },
        undefined,
        { groupId: GROUP, visibleTo: 'group' },
      )
      setText('')

      const presence = presenceResponseOf(body)
      if (presence && activeAlert) {
        try {
          await mapAlertResponse(activeAlert.id, user, myName, presence)
          setToast(t('تم تسجيل إنك في الطريق — الوقت والمسافة بيتحسبو'))
        } catch {
          /* the message itself already went through */
        }
      }

      const trigger = chatTriggerOf(body, isManager)
      if (trigger) {
        try {
          await raiseFromChat(trigger)
        } catch {
          setErr(t('تعذر إرسال الاستدعاء — تأكد من الاتصال وجرّب تاني'))
        }
      } else {
        notifyTeamPush({
          isManager,
          members,
          excludeId: user?.id,
          payload: { title: myName, body: body.slice(0, 140), url: '#/contacts?tab=chat' },
        }).catch(() => {})
      }
    } catch {
      setErr(t('تعذر إرسال الرسالة'))
    } finally {
      setSending(false)
    }
  }

  function startEdit(m) {
    if (!m || m.kind === 'voice') return
    setErr('')
    setEditing({ id: m.id, text: String(m.text || '') })
  }

  async function saveEdit() {
    const target = editing
    if (!target) return
    const body = target.text.trim()
    if (!body) {
      setErr(t('الرسالة فاضية — اكتب حاجة أو الغي التعديل'))
      return
    }
    setBusyId(target.id)
    setErr('')
    try {
      await db.updateShared(
        'messages',
        target.id,
        { text: body, edited: true, editedAt: new Date().toISOString() },
        GROUP,
      )
      setEditing(null)
      setToast(t('اتعدلت الرسالة'))
    } catch {
      setErr(t('تعذر تعديل الرسالة — المسموح لصاحبها بس'))
    } finally {
      setBusyId('')
    }
  }

  async function removeMessage(m) {
    if (!m?.id || busyId) return
    const mine = m.byId === user?.id
    const question = mine
      ? t('حذف الرسالة دي؟ مش هتظهر تاني عند حد.')
      : t('حذف رسالة {n}؟ مش هتظهر تاني عند حد.', { n: m.byName || t('عضو') })
    if (!window.confirm(question)) return
    setBusyId(m.id)
    setErr('')
    try {
      await db.deleteShared('messages', m.id, GROUP)
      if (editing?.id === m.id) setEditing(null)
      setToast(t('تم حذف الرسالة'))
    } catch {
      setErr(t('تعذر حذف الرسالة — المسموح لصاحبها أو المسؤول'))
    } finally {
      setBusyId('')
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

  async function stopRec(send) {
    const rec = recorder
    recorderRef.current = null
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
    setRecBusy(true)
    try {
      const { url } = await rec.save()
      await db.insertShared(
        'messages',
        { kind: 'voice', audioUrl: url, duration: null, byId: user.id, byName: myName },
        undefined,
        { groupId: GROUP, visibleTo: 'group' },
      )
      notifyTeamPush({
        isManager,
        members,
        excludeId: user?.id,
        payload: { title: myName, body: t('رسالة صوتية — اضغط للتشغيل'), url: '#/contacts?tab=chat' },
      }).catch(() => {})
    } catch {
      setErr(t('تعذر إرسال الرسالة الصوتية'))
    } finally {
      setRecBusy(false)
    }
  }

  function playVoice(url) {
    try {
      audio.play(url, { title: t('رسالة صوتية'), artist: t('فريق الطوارئ') })
    } catch {
      setErr(t('تعذر تشغيل الرسالة'))
    }
  }

  return (
    <div className="h-full min-h-0 flex flex-col">
      {activeAlert && activeAlert.via === 'chat' && (
        <button
          onClick={() => navigate('/alerts')}
          className="shrink-0 w-full px-4 md:px-8 py-2 bg-primary/15 border-b border-primary/30 flex items-center gap-2 justify-center"
        >
          <Siren className="w-4 h-4 text-primary shrink-0" />
          <span className="text-[11px] font-bold text-white truncate">
            {t(alertHeadlineOf(activeAlert))} · {activeAlert.byName} — {activeAlert.text}
          </span>
        </button>
      )}

      <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 py-4">
        <div className="max-w-3xl mx-auto w-full flex flex-col gap-2.5">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-10 text-gray-500 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري تحميل الرسائل…')}
            </div>
          )}
          {!loading && list.length === 0 && (
            <div className="text-center py-14">
              <p className="text-sm text-gray-400">{t('مفيش رسائل لسه.')}</p>
              <p className="text-xs text-gray-600 mt-1">{t('ابعت أول رسالة أو تسجيل صوتي للفريق.')}</p>
            </div>
          )}

          {!loading && list.length > 0 && (
            <div className="flex justify-center pb-1">
              {exhausted ? (
                <p className="text-[10px] text-gray-600">{t('دي بداية المحادثة')}</p>
              ) : (
                <button
                  onClick={loadOlder}
                  disabled={olderBusy}
                  className="h-9 px-3 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-semibold text-gray-300 flex items-center gap-1.5 disabled:opacity-50"
                >
                  {olderBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <History className="w-3.5 h-3.5" />
                  )}
                  {t('تحميل رسائل أقدم')}
                </button>
              )}
            </div>
          )}

          {list.map((m) => {
            const own = m.byId === user?.id
            return (
              <div key={m.id} className={`flex ${own ? 'justify-start' : 'justify-end'}`}>
                <div
                  className={`max-w-[85%] md:max-w-[70%] rounded-3xl px-4 py-2.5 border ${
                    own
                      ? 'bg-primary/15 border-primary/25 rounded-bl-lg'
                      : 'bg-white/[0.06] border-white/10 rounded-br-lg'
                  }`}
                >
                  {!own && (
                    <div className="flex items-center gap-1.5 mb-1">
                      {photoById.get(m.byId) ? (
                        <img
                          src={photoById.get(m.byId)}
                          alt={m.byName || t('عضو')}
                          className="w-5 h-5 rounded-full object-cover border border-white/20 shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : null}
                      <p className="text-[11px] font-semibold text-secondary">{m.byName || t('عضو')}</p>
                    </div>
                  )}
                  {editing && editing.id === m.id ? (
                    <div className="w-[min(64vw,22rem)]">
                      <textarea
                        value={editing.text}
                        onChange={(e) => setEditing({ id: m.id, text: e.target.value })}
                        rows={2}
                        autoFocus
                        className="w-full rounded-2xl bg-black/40 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/60 resize-none select-text [-webkit-touch-callout:default]"
                      />
                      <div className="flex items-center justify-end gap-2 mt-2">
                        <button
                          onClick={() => setEditing(null)}
                          className="h-9 px-3 rounded-xl bg-white/10 text-gray-300 text-xs font-semibold flex items-center gap-1.5"
                        >
                          <X className="w-3.5 h-3.5" /> {t('إلغاء')}
                        </button>
                        <button
                          onClick={saveEdit}
                          disabled={busyId === m.id || !editing.text.trim()}
                          className="h-9 px-3 rounded-xl bg-primary text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {busyId === m.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          {t('حفظ')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {m.kind === 'voice' ? (
                        <button
                          onClick={() => playVoice(m.audioUrl)}
                          className="flex items-center gap-2.5 text-white"
                        >
                          <span className="w-9 h-9 rounded-full bg-white/10 grid place-items-center">
                            <Play className="w-4 h-4" />
                          </span>
                          <span className="text-xs text-gray-300">
                            {t('رسالة صوتية — اضغط للتشغيل')}
                          </span>
                        </button>
                      ) : (
                        <p className="text-sm text-white leading-relaxed whitespace-pre-wrap break-words select-text [-webkit-touch-callout:default]">
                          {m.text}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <p className="text-[10px] text-gray-500">{clockT(m.createdAt)}</p>
                        {m.edited && <span className="text-[10px] text-gray-600">{t('اتعدلت')}</span>}
                        {own && m.kind !== 'voice' && (
                          <button
                            onClick={() => startEdit(m)}
                            className="w-7 h-7 -my-1 rounded-lg grid place-items-center text-gray-400 active:scale-90 transition hover:bg-white/10"
                            aria-label={t('تعديل الرسالة')}
                            title={t('تعديل الرسالة')}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {(own || isManager) && (
                          <button
                            onClick={() => removeMessage(m)}
                            disabled={busyId === m.id}
                            className="w-7 h-7 -my-1 rounded-lg grid place-items-center text-gray-400 active:scale-90 transition hover:bg-primary/20 hover:text-primary disabled:opacity-40"
                            aria-label={t('حذف الرسالة')}
                            title={t('حذف الرسالة')}
                          >
                            {busyId === m.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            )
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      <div
        className={`shrink-0 border-t border-white/[0.06] px-3 md:px-8 py-3 bg-black/30 backdrop-blur ${
          compact
            ? 'pb-2'
            : 'pb-[calc(env(safe-area-inset-bottom)+0.6rem)] md:pb-4'
        }`}
      >
        <div className="max-w-3xl mx-auto w-full">
          {err && <p className="text-[11px] text-primary mb-2">{err}</p>}
          {toast && <p className="text-[11px] text-emerald-400 mb-2">{toast}</p>}
          {isManager && (
            <p className="text-[10px] text-gray-500 mb-2 leading-relaxed">
              {t(
                'المسؤول والمساعد: اكتب أي جملة بين قوسين وبتضرب الصفارة فورًا على كل الأجهزة. أي عضو يكتب «استدعاء الفريق» بيعمل نفس الحاجة.',
              )}
            </p>
          )}
          {recorder ? (
            <div className="flex items-center gap-3 rounded-2xl bg-primary/15 border border-primary/30 px-4 py-3">
              <span className="w-2.5 h-2.5 rounded-full bg-primary blink-dot" />
              <p className="flex-1 text-xs text-white">{t('جاري التسجيل…')}</p>
              <button
                onClick={() => stopRec(false)}
                className="h-9 px-3 rounded-xl bg-white/10 text-gray-300 text-xs font-semibold"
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
                disabled={recBusy}
                className="shrink-0 w-11 h-11 rounded-2xl bg-white/[0.07] border border-white/10 grid place-items-center text-gray-300 active:scale-95 transition disabled:opacity-40"
                aria-label={t('تسجيل صوتي')}
              >
                {recBusy ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mic className="w-5 h-5" />}
              </button>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t('اكتب رسالة للفريق…')}
                className="flex-1 min-w-0 h-11 rounded-2xl bg-white/[0.07] border border-white/10 px-4 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50"
              />
              <button
                type="submit"
                disabled={!text.trim() || sending}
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
