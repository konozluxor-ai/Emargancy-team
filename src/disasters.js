import { db } from './lib/db'
import { GROUP } from './teamStore'

// ── رصد الكوارث القريبة ────────────────────────────────────────
// الفكرة: أي عضو بيبلّغ عن كارثة حواليه بضغطة واحدة، والتطبيق بياخد
// إحداثياته تلقائي (من غيره ما يكتبش حاجة). البلاغ بيظهر عند كل الفريق،
// وكل جهاز بيحسب بعده هو عن الكارثة، واللي يبقى جوه نطاق الخطر بيوصله
// تنبيه على طول — من غير استدعاء ومن غير ما حد يطلبه.

export const DISASTER_TYPES = [
  { key: 'fire', label: 'حريق', radiusM: 300 },
  { key: 'explosion', label: 'انفجار', radiusM: 500 },
  { key: 'gas', label: 'تسرب غاز', radiusM: 400 },
  { key: 'chemical', label: 'تسرب مواد كيميائية', radiusM: 600 },
  { key: 'collapse', label: 'انهيار مبنى', radiusM: 300 },
  { key: 'flood', label: 'فيضان / سيل', radiusM: 800 },
  { key: 'quake', label: 'زلزال', radiusM: 2000 },
  { key: 'storm', label: 'عاصفة قوية', radiusM: 1500 },
  { key: 'road', label: 'حادث كبير على الطريق', radiusM: 250 },
  { key: 'power', label: 'خطر كهربائي', radiusM: 200 },
  { key: 'security', label: 'تهديد أمني', radiusM: 400 },
  { key: 'other', label: 'كارثة أخرى', radiusM: 300 },
]

export function typeOf(key) {
  return DISASTER_TYPES.find((x) => x.key === key) || DISASTER_TYPES[DISASTER_TYPES.length - 1]
}

export const SEVERITIES = [
  { key: 'high', label: 'خطر مباشر' },
  { key: 'medium', label: 'خطر محتمل' },
  { key: 'low', label: 'متابعة فقط' },
]

export function severityOf(key) {
  return SEVERITIES.find((s) => s.key === key) || SEVERITIES[1]
}

// أنصاف أقطار يختار منها العضو — النطاق اللي جوّاه يعتبر «جوه الخطر».
export const RADIUS_CHOICES = [150, 300, 500, 1000, 2000]

// البلاغ بيفضل «نشط» 6 ساعات. بعده بيقف تنبيهه لوحده — كارثة من إمبارح
// مش المفروض تفزّع حد الساعة 3 الفجر.
export const DISASTER_WINDOW_MS = 6 * 60 * 60 * 1000

export function radiusOf(d) {
  const n = Number(d?.radiusM)
  if (Number.isFinite(n) && n > 0) return n
  return typeOf(d?.type).radiusM
}

export function ageMsOfDisaster(d) {
  const ts = new Date(d?.createdAt || '').getTime()
  if (Number.isNaN(ts)) return Infinity
  return Date.now() - ts
}

export function isLiveDisaster(d, now = Date.now()) {
  if (!d || d.status !== 'active') return false
  const ts = new Date(d.createdAt || '').getTime()
  if (Number.isNaN(ts)) return false
  return now - ts < DISASTER_WINDOW_MS
}

export function liveDisasters(rows, now = Date.now()) {
  return (Array.isArray(rows) ? rows : []).filter((d) => isLiveDisaster(d, now))
}

export function hasCoords(d) {
  return typeof d?.lat === 'number' && typeof d?.lng === 'number'
}

// بعد الكارثة عن نقطة معيّنة بالمتر — null لو أي حد ناقصه إحداثيات.
export function distanceTo(d, coords, mapsDistance) {
  if (!hasCoords(d) || !coords) return null
  const lat = Number(coords.lat ?? coords[0])
  const lng = Number(coords.lng ?? coords[1])
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return mapsDistance(lat, lng, d.lat, d.lng)
}

// عدد أعضاء الفريق اللي جوه نطاق الخطر (اللي بيشاركوا موقعهم بس).
export function membersInside(d, members, mapsDistance) {
  const r = radiusOf(d)
  return (Array.isArray(members) ? members : []).filter((m) => {
    if (!m || typeof m.lat !== 'number' || typeof m.lng !== 'number') return false
    return mapsDistance(m.lat, m.lng, d.lat, d.lng) <= r
  })
}

// صلاحيات كتابة البلاغ: كل الفريق بيقراه، وأي عضو بيكتب بلاغ، وأي حد
// بيمسحه/يقفله بيغيّر حالة بس — مش نص البلاغ.
export const DISASTER_WRITE_OPTS = {
  groupId: GROUP,
  visibleTo: 'group',
  writableBy: 'members',
  writableFields: ['status', 'clearedAt', 'clearedBy', 'clearedByName'],
}

export function buildDisasterRow({ by, byName, type, severity, radiusM, coords, accuracy, note }) {
  const meta = typeOf(type)
  return {
    type: meta.key,
    severity: severityOf(severity).key,
    radiusM: Number(radiusM) > 0 ? Number(radiusM) : meta.radiusM,
    lat: typeof coords?.lat === 'number' ? coords.lat : null,
    lng: typeof coords?.lng === 'number' ? coords.lng : null,
    accuracy: typeof accuracy === 'number' ? Math.round(accuracy) : null,
    note: String(note || '').trim(),
    byId: by?.id || '',
    byName: byName || '',
    status: 'active',
    createdAt: new Date().toISOString(),
  }
}

export async function reportDisaster({ by, byName, type, severity, radiusM, coords, accuracy, note }) {
  const row = buildDisasterRow({ by, byName, type, severity, radiusM, coords, accuracy, note })
  const res = await db.insertShared('disasters', row, undefined, DISASTER_WRITE_OPTS)
  const id = (Array.isArray(res) ? res[0]?.id : res?.id) || null
  return { ...row, id }
}

export async function clearDisaster(d, by, byName) {
  if (!d?.id) throw new Error('no disaster')
  await db.updateShared(
    'disasters',
    d.id,
    {
      status: 'cleared',
      clearedAt: new Date().toISOString(),
      clearedBy: by?.id || '',
      clearedByName: byName || '',
    },
    GROUP,
  )
}

// تنبيه «الكارثة اللي أنا جواها» بيتقفل على الجهاز ده لو العضو قال إنه بعيد.
const DISMISS_KEY = 'et_disaster_dismissed_v1'

export function dismissedDisasterIds() {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

export function dismissDisaster(id) {
  if (!id) return
  try {
    const list = dismissedDisasterIds()
    const next = [...list.filter((x) => x !== id), id].slice(-60)
    window.localStorage.setItem(DISMISS_KEY, JSON.stringify(next))
  } catch {
    /* private mode — التنبيه ممكن يرجع تاني، مش مشكلة */
  }
}
