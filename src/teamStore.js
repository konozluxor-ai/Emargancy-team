import { db } from './lib/db'
import { push } from './lib/push'
import {
  CLASSIC_SIREN_URI,
  WAIL_SIREN_URI,
  BEEP_SIREN_URI,
  KLAXON_SIREN_URI,
  WHISTLE_SIREN_URI,
  RING_TONE_URI,
} from './lib/sirenAudio'

// One team for the whole app — a stable named audience group.
// Every record is bound to it so only members read it.
export const GROUP = 'key:main'

export const SIREN_URL = CLASSIC_SIREN_URI

// ── أصوات الصفارة ──────────────────────────────────────
// العضو بيختار صوت الصفارة اللي تعجبه من الإعدادات، والاختيار بيتحفظ
// على جهازه، وبيتعزف وقت أي استدعاء على الجهاز ده.
export const SIREN_OPTIONS = [
  {
    key: 'classic',
    label: 'السرينة الأساسية',
    url: CLASSIC_SIREN_URI,
  },
  {
    key: 'wail',
    label: 'عويل الهجوم الجوي',
    url: WAIL_SIREN_URI,
  },
  {
    key: 'beep',
    label: 'صفير إلكتروني سريع',
    url: BEEP_SIREN_URI,
  },
  {
    key: 'klaxon',
    label: 'كلاكسون ثقيل',
    url: KLAXON_SIREN_URI,
  },
  {
    key: 'whistle',
    label: 'صفير حاد عالي',
    url: WHISTLE_SIREN_URI,
  },
]

export const DEFAULT_SIREN = SIREN_OPTIONS[0].key
const SIREN_KEY = 'et_siren_v1'

export function sirenKey() {
  try {
    const key = window.localStorage.getItem(SIREN_KEY)
    return SIREN_OPTIONS.some((o) => o.key === key) ? key : DEFAULT_SIREN
  } catch {
    return DEFAULT_SIREN
  }
}

export function setSirenKey(key) {
  try {
    window.localStorage.setItem(SIREN_KEY, key)
  } catch {
    /* private mode — usually falls back to the default sound */
  }
}

export function sirenUrlFor(key) {
  const opt = SIREN_OPTIONS.find((o) => o.key === key)
  return opt ? opt.url : SIREN_URL
}

// الصوت المختار على الجهاز ده دلوقتي
export function sirenUrl() {
  return sirenUrlFor(sirenKey())
}

const SILENT_KEY = 'et_silent_mode_v1'

export function silentModeEnabled() {
  try {
    return window.localStorage.getItem(SILENT_KEY) === '1'
  } catch {
    return false
  }
}

export function setSilentModeEnabled(enabled) {
  const on = !!enabled
  try {
    window.localStorage.setItem(SILENT_KEY, on ? '1' : '0')
  } catch {
    /* private mode */
  }
  try {
    window.dispatchEvent(new CustomEvent('et:silent-mode', { detail: on }))
  } catch {
    /* ignore */
  }
  return on
}

export const RING_URL = RING_TONE_URI

// How long a call rings before it is written off as missed.
export const RING_TIMEOUT_MS = 45 * 1000
// An active alert blasts the siren for this long after it fired.
export const SIREN_WINDOW_MS = 15 * 60 * 1000

export const CALL_STATES = {
  ringing: { label: 'بيرن…', dot: 'bg-amber-400', text: 'text-amber-300' },
  accepted: { label: 'تم الرد', dot: 'bg-emerald-400', text: 'text-emerald-300' },
  declined: { label: 'مرفوض', dot: 'bg-zinc-500', text: 'text-zinc-400' },
  missed: { label: 'مكالمة فائتة', dot: 'bg-zinc-500', text: 'text-zinc-400' },
  ended: { label: 'انتهت', dot: 'bg-zinc-500', text: 'text-zinc-400' },
}

export function callStateOf(key) {
  return CALL_STATES[key] || CALL_STATES.ringing
}

export const STATUSES = [
  { key: 'available', label: 'متاح', dot: 'bg-emerald-400', text: 'text-emerald-400' },
  { key: 'busy', label: 'مشغول', dot: 'bg-amber-400', text: 'text-amber-400' },
  { key: 'off', label: 'خارج الخدمة', dot: 'bg-gray-500', text: 'text-gray-400' },
]

export const RESPONSE_STATES = {
  going: { label: 'في الطريق', dot: 'bg-amber-400', text: 'text-amber-300' },
  arrived: { label: 'وصلت', dot: 'bg-emerald-400', text: 'text-emerald-300' },
  busy: { label: 'مشغول', dot: 'bg-sky-400', text: 'text-sky-300' },
  cannot: { label: 'مش قادر', dot: 'bg-gray-500', text: 'text-gray-400' },
}

// الردود اللي بتوقف الصفارة وبتخلي المسؤول يبدأ يعدّ الوقت
const ACK_STATES = ['going', 'arrived', 'busy', 'cannot']

export function isAck(state) {
  return ACK_STATES.includes(state)
}

// نوع الاستغاثة — بيتحوّل لبيدج وزرار اختيار سريع
export const ALERT_TYPES = [
  { key: 'medical', label: 'إصابة / حالة طبية', short: 'إصابة' },
  { key: 'fire', label: 'حريق', short: 'حريق' },
  { key: 'rescue', label: 'احتجاز / إنقاذ', short: 'إنقاذ' },
  { key: 'security', label: 'دعم أمني', short: 'أمني' },
  { key: 'other', label: 'استغاثة عامة', short: 'عامة' },
]

export function alertTypeOf(key) {
  return ALERT_TYPES.find((t) => t.key === key) || ALERT_TYPES[ALERT_TYPES.length - 1]
}

export function statusOf(key) {
  return STATUSES.find((s) => s.key === key) || STATUSES[0]
}

export function displayNameOf(user) {
  if (!user) return 'عضو'
  if (user.displayName) return user.displayName
  if (user.email) return String(user.email).split('@')[0]
  return 'عضو'
}

export function appUrl() {
  return import.meta.env.VITE_APP_URL || window.location.origin
}

export function isFresh(iso, minutes = 60) {
  if (!iso) return false
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return false
  return Date.now() - t < minutes * 60 * 1000
}

export function ageMs(iso) {
  if (!iso) return Infinity
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return Infinity
  return Date.now() - t
}

export function timeAgo(iso) {
  if (!iso) return ''
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return ''
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000))
  if (s < 45) return 'الآن'
  const m = Math.floor(s / 60)
  if (m < 60) return `قبل ${m} دقيقة`
  const h = Math.floor(m / 60)
  if (h < 24) return `قبل ${h} ساعة`
  const d = Math.floor(h / 24)
  if (d < 30) return `قبل ${d} يوم`
  return new Date(iso).toLocaleDateString('ar-EG-u-nu-latn')
}

export function clockOf(iso) {
  if (!iso) return ''
  const t = new Date(iso)
  if (Number.isNaN(t.getTime())) return ''
  return t.toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' })
}

// ── بيانات العضو للتواصل ───────────────────────────────
// رقم الهاتف/الواتساب بيتخزن زي ما هو، وبنتعامل معاه بأرقام دولية بس
// (بدون + أو مسافات) عشان wa.me يفتح المحادثة صح.
export function digitsOnly(v) {
  return String(v || '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^\d]/g, '')
}

export function waDigits(v) {
  const d = digitsOnly(v)
  if (!d) return ''
  return d.startsWith('00') ? d.slice(2) : d
}

export function contactOf(m) {
  return {
    phone: digitsOnly(m?.phone),
    whatsapp: waDigits(m?.whatsapp || m?.phone),
    address: String(m?.address || ''),
    birthdate: String(m?.birthdate || ''),
    email: String(m?.email || ''),
  }
}

// أرقام محلية بتبدأ بصفر (01012345678) مش هتفتح واتساب — لازم كود الدولة.
export function looksLocalNumber(v) {
  const d = waDigits(v)
  return d.length > 0 && d.startsWith('0')
}

// اللي ناقص من بيانات العضو (اسم/هاتف/واتساب)
export function profileMissing(m) {
  const missing = []
  if (!String(m?.name || '').trim()) missing.push('الاسم')
  if (digitsOnly(m?.phone).length < 8) missing.push('رقم الهاتف')
  if (waDigits(m?.whatsapp || m?.phone).length < 8) missing.push('رقم واتساب')
  return missing
}

// ── رقم العضوية ─────────────────────────────────────────
// رقم قصير بيميّز كل عضو في المهمات والسجلات. المسؤول والمساعد فقط
// بيخصّصوا الأرقام اللي لسه ناقصة، والأرقام الموجودة مش بتتغير أبدًا.
export function memberNoLabel(m) {
  const n = String(m?.memberNo || '').trim()
  return n ? `#${n}` : ''
}

export async function assignMemberNumbers(members) {
  const list = Array.isArray(members) ? members : []
  const taken = new Set(list.map((m) => String(m?.memberNo || '').trim()).filter(Boolean))
  let next = 1
  const peek = () => {
    while (taken.has(String(next))) next += 1
    return next
  }
  let assigned = 0
  for (const m of list) {
    if (!m?.id || String(m.memberNo || '').trim()) continue
    const no = String(peek())
    try {
      await db.updateShared('members', m.id, { memberNo: no }, GROUP)
      taken.add(no)
      assigned += 1
    } catch {
      /* رقم واحد فشل — الباقي يكمل */
    }
  }
  return assigned
}

// ── المهمات ─────────────────────────────────────────────
// مهمة بتتسجل قبل ما العضو يتحرك، وبيربطها المسؤول/المساعد بعضو واحد
// برقم عضويته. العضو نفسه بيعلّم إنه بدأ التحرك وإنه خلّص.
export const MISSION_STATES = {
  planned: { key: 'planned', label: 'قبل التحرك', dot: 'bg-secondary', text: 'text-secondary', chip: 'bg-secondary/15 border-secondary/30 text-secondary' },
  moving: { key: 'moving', label: 'في التحرك', dot: 'bg-sky-400', text: 'text-sky-300', chip: 'bg-sky-500/15 border-sky-400/30 text-sky-300' },
  done: { key: 'done', label: 'خلصها', dot: 'bg-emerald-400', text: 'text-emerald-300', chip: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' },
  cancelled: { key: 'cancelled', label: 'ملغية', dot: 'bg-zinc-500', text: 'text-zinc-400', chip: 'bg-white/[0.06] border-white/10 text-zinc-400' },
}

export function missionStateOf(key) {
  return MISSION_STATES[key] || MISSION_STATES.planned
}

// ── تذكيرات المهمة ──────────────────────────────────────
// المهمة اللي ليها تاريخ بيوصل لصاحبها تذكيرين على السيرفر (يعني حتى
// لو التطبيق مقفول): قبلها بيوم، وقبل ميعادها بساعة.
export const DAY_MS = 24 * 60 * 60 * 1000
export const HOUR_MS = 60 * 60 * 1000

// تاريخ + وقت المهمة كـ Date في ساعة الجهاز
function localDate(dateStr, timeStr) {
  const date = String(dateStr || '').trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const raw = String(timeStr || '').trim()
  const hhmm = /^\d{1,2}:\d{2}$/.test(raw) ? raw.padStart(5, '0') : '09:00'
  const d = new Date(`${date}T${hhmm}:00`)
  return Number.isNaN(d.getTime()) ? null : d
}

export function missionDueAt(m) {
  return localDate(m?.dueDate, m?.plannedAt)
}

// التذكيرات اللي لسه قدامنا (اللي فات وقته بيتجاهل)
export function reminderPlan(m) {
  const due = missionDueAt(m)
  if (!due) return []
  const now = Date.now()
  const out = []
  const day = due.getTime() - DAY_MS
  if (day > now + 5 * 60 * 1000) out.push({ key: 'day', at: new Date(day) })
  const hour = due.getTime() - HOUR_MS
  if (hour > now + 60 * 1000) out.push({ key: 'hour', at: new Date(hour) })
  return out
}

export async function scheduleMissionReminders(mission) {
  const plan = reminderPlan(mission)
  const ids = {}
  if (!plan.length) return ids
  const who = String(mission?.memberName || '')
  const title = String(mission?.title || 'مهمة')
  const at = String(mission?.plannedAt || '')
  for (const step of plan) {
    const payload =
      step.key === 'day'
        ? {
            title: 'تذكير: مهمة بكرة',
            body: `«${title}»${at ? ` الساعة ${at}` : ''}${who ? ` — ${who}` : ''}. استعد من دلوقتي.`,
            sound: 'chime',
          }
        : {
            title: 'تذكير: مهمتك بعد ساعة',
            body: `«${title}»${at ? ` الساعة ${at}` : ''}${who ? ` — ${who}` : ''}. اتحرك.`,
            sound: 'alarm',
          }
    try {
      const res = await push.schedule({
        at: step.at,
        userId: mission?.memberId || undefined,
        url: '#/missions',
        ...payload,
      })
      if (res && res.id) {
        ids[step.key === 'day' ? 'reminderDayId' : 'reminderHourId'] = res.id
      }
    } catch {
      /* التذكير مش حرج — المهمة بتتسجل عادي */
    }
  }
  return ids
}

export async function cancelMissionReminders(m) {
  const ids = [m?.reminderDayId, m?.reminderHourId].filter(Boolean)
  if (!ids.length) return
  await Promise.allSettled(ids.map((id) => push.cancelSchedule(id)))
}

export async function createMission({ by, member, title, place, notes, plannedAt, dueDate }) {
  const id = `ms-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const row = {
    title: String(title || '').trim(),
    place: String(place || '').trim(),
    notes: String(notes || '').trim(),
    plannedAt: String(plannedAt || ''),
    dueDate: String(dueDate || ''),
    memberId: member?.id || '',
    memberName: member?.name || 'عضو',
    memberNo: String(member?.memberNo || ''),
    byId: by?.id || '',
    byName: by?.name || '',
    status: 'planned',
    createdAt: new Date().toISOString(),
  }
  await db.insertShared('missions', row, id, {
    groupId: GROUP,
    visibleTo: 'group',
    writableBy: 'members',
    writableFields: ['status', 'startedAt', 'doneAt', 'updatedAt'],
  })
  const ids = await scheduleMissionReminders({ ...row, memberId: member?.id || '' })
  if (Object.keys(ids).length) {
    try {
      await db.updateShared('missions', id, ids, GROUP)
    } catch {
      /* التذكيرات اتجدولت — حفظ معرّفاتها مش حرج */
    }
  }
  return id
}

export async function setMissionStatus(mission, status) {
  const id = typeof mission === 'string' ? mission : mission?.id
  if (!id) return
  const now = new Date().toISOString()
  const patch = { status, updatedAt: now }
  if (status === 'moving') patch.startedAt = now
  if (status === 'done') patch.doneAt = now
  await db.updateShared('missions', id, patch, GROUP)
  if (status === 'done' || status === 'cancelled') {
    await cancelMissionReminders(typeof mission === 'string' ? null : mission)
  }
}

export async function deleteMission(mission) {
  const id = typeof mission === 'string' ? mission : mission?.id
  if (!id) return
  await cancelMissionReminders(typeof mission === 'string' ? null : mission)
  await db.deleteShared('missions', id, GROUP)
}

// ── فكر القائد بمهمة ─────────────────────────────────────
// أي عضو بيبعت فكرة مهمة للمسؤول/المساعد على الخاص، وهو اللي يقبلها
// فبتتحوّل مهمة حقيقية، أو يرفضها. الفكرة نفسها مش بتظهر لباقي الفريق.
export const IDEA_STATES = {
  pending: {
    key: 'pending',
    label: 'بانتظار القرار',
    chip: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
  },
  accepted: {
    key: 'accepted',
    label: 'اتقبلت',
    chip: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
  },
  rejected: {
    key: 'rejected',
    label: 'اترفضت',
    chip: 'bg-white/[0.06] border-white/10 text-zinc-400',
  },
}

export function ideaStateOf(key) {
  return IDEA_STATES[key] || IDEA_STATES.pending
}

export async function submitMissionIdea({ by, name, memberNo, title, place, notes, dueDate, plannedAt }) {
  if (!by?.id) throw new Error('no user')
  const row = {
    userId: by.id,
    userName: name || 'عضو',
    memberNo: String(memberNo || ''),
    title: String(title || '').trim(),
    place: String(place || '').trim(),
    notes: String(notes || '').trim(),
    dueDate: String(dueDate || ''),
    plannedAt: String(plannedAt || ''),
    status: 'pending',
    at: new Date().toISOString(),
  }
  const res = await db.insertShared('missionIdeas', row, undefined, {
    groupId: GROUP,
    visibleTo: 'creator-and-admin',
    writableBy: 'admins',
  })
  return (Array.isArray(res) ? res[0]?.id : res?.id) || null
}

export async function decideMissionIdea(idea, patch) {
  if (!idea?.id) throw new Error('no idea')
  await db.updateShared(
    'missionIdeas',
    idea.id,
    { ...patch, decidedAt: new Date().toISOString() },
    GROUP,
  )
}

// متوسط سرعة تقريبية لحساب الوقت المتوقع للوصول (زحمة/شوارع داخلية)
export const AVG_SPEED_KMH = 30

export function etaMs(meters) {
  if (meters == null || Number.isNaN(meters)) return null
  return Math.max(45 * 1000, (meters / 1000 / AVG_SPEED_KMH) * 3600 * 1000)
}

export function fmtDuration(ms) {
  if (ms == null || !Number.isFinite(ms) || ms < 0) return '—'
  const total = Math.round(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h > 0) return `${h} س ${m} د`
  if (m > 0) return `${m} د ${s} ث`
  return `${s} ث`
}

export function distanceLabel(meters) {
  if (meters == null || Number.isNaN(meters)) return ''
  if (meters < 950) return `${Math.round(meters / 10) * 10} م`
  return `${(meters / 1000).toFixed(1)} كم`
}

// Members a manager has taken off the roster stay in the group
// but disappear from every list, from calls and from the alert fan-out.
export function activeMembers(list) {
  return (Array.isArray(list) ? list : []).filter((m) => m && m.removed !== true)
}

// Is this member row a real, still-fresh location?
export function hasLiveLocation(m, minutes = 60) {
  return typeof m?.lat === 'number' && typeof m?.lng === 'number' && isFresh(m.updatedAt, minutes)
}

// Create (or quietly refresh) the signed-in person's own team row.
export async function ensureMyMemberRow(user) {
  if (!user) return
  const existing = await db.getShared('members', user.id).catch(() => null)
  if (existing && existing.name) {
    // بريد الحساب بيتسجل لوحده — التعديل اليدوي بيحصل من صفحة الفريق.
    if (!existing.email && user.email) {
      await db
        .upsertShared('members', { email: user.email }, user.id, {
          groupId: GROUP,
          visibleTo: 'group',
        })
        .catch(() => {})
    }
    return
  }
  await db.upsertShared(
    'members',
    {
      name: existing?.name || displayNameOf(user),
      email: user.email || '',
      status: existing?.status || 'available',
      updatedAt: new Date().toISOString(),
    },
    user.id,
    { groupId: GROUP, visibleTo: 'group' },
  )
}

export async function saveMembershipFields(user, patch) {
  if (!user) return
  await db.upsertShared('members', patch, user.id, { groupId: GROUP, visibleTo: 'group' })
}

// Ask to be let into the team. Written only after the join code checked out;
// the manager approves it from the Team screen.
export async function requestToJoin(user, profile = {}) {
  if (!user) throw new Error('no user')
  const row = {
    userId: user.id,
    name: profile.name || displayNameOf(user),
    email: user.email || '',
    birthdate: profile.birthdate || '',
    phone: profile.phone || '',
    whatsapp: profile.whatsapp || profile.phone || '',
    address: profile.address || '',
    at: new Date().toISOString(),
    status: 'pending',
  }
  await db.upsertShared('joinRequests', row, user.id, { groupId: GROUP, visibleTo: 'group' })
}

export async function clearJoinRequest(userId) {
  await db.updateShared('joinRequests', userId, {
    status: 'approved',
  })
}

// One-to-one call request: an admin/assistant rings ONE chosen member.
export async function placeDirectCall({ by, to }) {
  const row = {
    byId: by.id,
    byName: by.name,
    toId: to.id,
    toName: to.name,
    kind: 'direct',
    status: 'ringing',
    createdAt: new Date().toISOString(),
  }
  const res = await db.insertShared('calls', row, undefined, {
    groupId: GROUP,
    visibleTo: 'group',
    writableBy: 'members',
    writableFields: ['status', 'answeredAt', 'endedAt'],
  })
  return { ...row, id: (Array.isArray(res) ? res[0]?.id : res?.id) || null }
}

export async function setCallStatus(callId, status) {
  const stamp = status === 'ringing' ? null : new Date().toISOString()
  const patch = { status }
  if (status === 'accepted') patch.answeredAt = stamp
  if (status === 'declined' || status === 'ended' || status === 'missed') patch.endedAt = stamp
  await db.updateShared('calls', callId, patch, GROUP)
}

export async function mapAlertResponse(alertId, user, name, state) {
  await db.upsertShared(
    'responses',
    { alertId, userId: user.id, name, state, at: new Date().toISOString() },
    `${alertId}_${user.id}`,
    { groupId: GROUP, visibleTo: 'group' },
  )
}

// Siren dismissals survive a reload — otherwise the same alert blares again on
// every refresh of the app.
const DISMISS_KEY = 'et_siren_dismissed_v1'

export function dismissedSirenIds() {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export function dismissSiren(id) {
  try {
    const list = dismissedSirenIds()
    const next = [...list.filter((x) => x !== id), id].slice(-50)
    window.localStorage.setItem(DISMISS_KEY, JSON.stringify(next))
  } catch {
    /* private mode — the siren simply may replay */
  }
}

// ── الاستدعاء من الدردشة ────────────────────────────────
// المسؤول أو المساعد: أي جملة بين قوسين ( ) بتضرب الصفارة فورًا،
// والجملة اللي بين القوسين هي اللي بتظهر في الاستدعاء.
// أي عضو في الفريق: كلمة «استدعاء الفريق» بتعمل نفس الاستدعاء.
const PAREN_RE = /[\(\（]([^\)）]{2,300})[\)）]/
const TEAM_CALL_RE = /(استدعاء|نداء|استغاثة)\s*الفريق/
const ON_WAY_RE = /في\s*الطريق|جاي\s*في\s*الطريق|طريقي|على\s*الطريق|on\s*my\s*way/i
const AVAILABLE_RE = /^متاح|\bمتاح\b|available|verfügbar|disponibile|대기\s*중/i

export function chatTriggerOf(text, isManager) {
  const raw = String(text || '').trim()
  if (!raw) return null
  if (isManager) {
    const m = raw.match(PAREN_RE)
    if (m) {
      const body = String(m[1] || '').trim() || raw
      return { body, fromManager: true, via: 'chat', kind: 'paren' }
    }
  }
  if (TEAM_CALL_RE.test(raw)) {
    return { body: raw, fromManager: !!isManager, via: 'chat', kind: 'teamcall' }
  }
  return null
}

// اللي بيكتب «في الطريق» أو «متاح» في الدردشة بيتسجل استجابته
// على الاستدعاء النشط، فيبدأ عدّاد الوقت والمسافة ليه.
export function presenceResponseOf(text) {
  const raw = String(text || '').trim()
  if (!raw) return null
  if (ON_WAY_RE.test(raw)) return 'going'
  if (AVAILABLE_RE.test(raw)) return 'going'
  return null
}

// عنوان الاستدعاء اللي جاي من الدردشة
export function alertHeadlineOf(a) {
  if (!a || a.via !== 'chat') return ''
  return a.fromManager ? 'استدعاء عاجل من مسؤول الفريق' : 'استدعاء عاجل من عضو الفريق'
}

export function isChatAlert(a) {
  return !!a && a.via === 'chat'
}

// بيسجّل الاستدعاء في نفس مجموعة الاستدعاءات العادية — فالصفارة
// وصفحة الاستدعاء شغالين زي أي استدعاء تاني.
export async function fireChatAlert({ by, byName, body, fromManager, coords }) {
  const row = {
    kind: 'sos',
    type: 'other',
    text: String(body || '').slice(0, 300),
    byId: by?.id || '',
    byName: byName || '',
    via: 'chat',
    fromManager: !!fromManager,
    lat: coords?.lat ?? null,
    lng: coords?.lng ?? null,
    status: 'active',
    createdAt: new Date().toISOString(),
  }
  const res = await db.insertShared('alerts', row, undefined, {
    groupId: GROUP,
    visibleTo: 'group',
  })
  return (Array.isArray(res) ? res[0]?.id : res?.id) || null
}

// تنبيه على موبايلات الفريق: المسؤول والمساعد بيبعتوا لمجموعة واحدة،
// وأي عضو تاني بيبعت لكل واحد لوحده.
export async function notifyTeamPush({ isManager, members, excludeId, payload }) {
  const note = { ...payload }
  if (isManager) {
    try {
      await push.sendToGroup(GROUP, note)
      return true
    } catch {
      /* falls back to individual sends */
    }
  }
  const ids = (Array.isArray(members) ? members : [])
    .filter((m) => m && m.id && m.id !== excludeId)
    .map((m) => m.id)
  if (!ids.length) return false
  await Promise.allSettled(ids.map((id) => push.send(id, note)))
  return true
}

// ── اللاسلكي ────────────────────────────────────────────
export const WAVES = [
  { key: 'w1', label: 'الموجة الأولى' },
  { key: 'w2', label: 'الموجة التانية' },
  { key: 'w3', label: 'الموجة التالتة' },
  { key: 'custom', label: 'موجة مخصصة', custom: true },
]

export const CHANNEL_COUNT = 50

export function channelAddress(n) {
  return `192.168.1.${n}`
}

export function waveLabelOf(key) {
  const w = WAVES.find((x) => x.key === key)
  return w ? w.label : WAVES[0].label
}
