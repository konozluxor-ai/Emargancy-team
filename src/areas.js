import { db } from './lib/db'
import { push } from './lib/push'
import { maps } from './lib/maps'
import { GROUP } from './teamStore'

// ── استدعاء خاص حسب المنطقة ──────────────────────────────
// الفريق بيتقسم جغرافيًا لمناطق (اسم + مركز + نطاق). لما يحصل خطر في
// منطقة، أعضاؤها هما اللي بيوصلهم التنبيه الأول (الموجة الأولى)، وبعد
// وقت محدد باقي الفريق بيتنبّه (الموجة التانية) — مش العكس.

export const AREA_RADII = [300, 500, 1000, 2000, 5000]

// خيارات تأخير الموجة التانية بالثواني
export const SECOND_WAVE_CHOICES = [60, 120, 300, 600]
export const DEFAULT_SECOND_WAVE_S = 120

// المناطق بتتقرأ لكل الفريق، وبتتكتب من المسؤول/المساعد بس.
export const AREA_WRITE_OPTS = {
  groupId: GROUP,
  visibleTo: 'group',
  writableBy: 'admins',
}

export function areaRadius(a) {
  const n = Number(a?.radiusM)
  return Number.isFinite(n) && n > 0 ? n : 500
}

export function areaCenter(a) {
  const lat = Number(a?.lat)
  const lng = Number(a?.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng }
}

// بعد نقطة عن مركز المنطقة بالمتر — null لو ناقص إحداثيات.
export function distToArea(a, coords) {
  const c = areaCenter(a)
  if (!c || !coords) return null
  const lat = Number(coords.lat ?? coords[0])
  const lng = Number(coords.lng ?? coords[1])
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return maps.distance(lat, lng, c.lat, c.lng)
}

export function isInsideArea(a, coords) {
  const d = distToArea(a, coords)
  return d != null && d <= areaRadius(a)
}

export function areaIdsOf(a) {
  return Array.isArray(a?.memberIds) ? a.memberIds.filter(Boolean) : []
}

// عضو المنطقة = متعلّم عليها يدوي (memberIds) أو موقعه الحالي جوه نطاقها.
export function isMemberOfArea(m, a) {
  if (!m?.id || !a) return false
  if (areaIdsOf(a).includes(m.id)) return true
  if (typeof m.lat !== 'number' || typeof m.lng !== 'number') return false
  return isInsideArea(a, m)
}

export function membersInArea(a, members) {
  return (Array.isArray(members) ? members : []).filter((m) => m && isMemberOfArea(m, a))
}

// أقرب منطقة بتشمل النقطة دي (بتستخدم مع بلاغ كارثة عشان نعرف منطقته).
export function areaOfCoords(areas, coords) {
  const list = (Array.isArray(areas) ? areas : []).filter(Boolean)
  let best = null
  let bestD = Infinity
  for (const a of list) {
    const d = distToArea(a, coords)
    if (d == null || d > areaRadius(a)) continue
    if (d < bestD) {
      best = a
      bestD = d
    }
  }
  return best
}

// منطقة العضو: التعيين اليدوي الأول، وبعده موقعه.
export function areaForMember(areas, m) {
  if (!m) return null
  const list = (Array.isArray(areas) ? areas : []).filter(Boolean)
  const byId = list.find((a) => areaIdsOf(a).includes(m.id))
  if (byId) return byId
  if (typeof m.lat !== 'number' || typeof m.lng !== 'number') return null
  return areaOfCoords(list, m)
}

// ── كتابة المناطق ───────────────────────────────────────
export async function createArea({ by, byName, name, coords, radiusM }) {
  const lat = Number(coords?.lat)
  const lng = Number(coords?.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) throw new Error('no coords')
  const row = {
    name: String(name || '').trim() || 'منطقة',
    lat,
    lng,
    radiusM: Number(radiusM) > 0 ? Number(radiusM) : 1000,
    memberIds: [],
    byId: by?.id || '',
    byName: byName || '',
    createdAt: new Date().toISOString(),
  }
  const res = await db.insertShared('areas', row, undefined, AREA_WRITE_OPTS)
  return { ...row, id: (Array.isArray(res) ? res[0]?.id : res?.id) || null }
}

export async function updateArea(id, patch) {
  if (!id) throw new Error('no area')
  await db.updateShared(
    'areas',
    id,
    { ...patch, updatedAt: new Date().toISOString() },
    GROUP,
  )
}

export async function setAreaMembers(area, memberIds) {
  if (!area?.id) throw new Error('no area')
  const clean = Array.from(new Set((Array.isArray(memberIds) ? memberIds : []).filter(Boolean)))
  await updateArea(area.id, { memberIds: clean })
}

// الحذف بيحصل بضغطة صريحة من المسؤول — مش تلقائي ولا في الخلفية.
export async function deleteArea(id) {
  if (!id) return false
  return db.deleteShared('areas', id, GROUP)
}

// ── موجات الاستدعاء ─────────────────────────────────────
export function isAreaScope(a) {
  return !!a && a.scope === 'area'
}

export function wave2AtMs(a) {
  const ts = new Date(a?.wave2At || '').getTime()
  return Number.isNaN(ts) ? null : ts
}

// الموجة التانية فتحت؟ (بالوقت ولا لأن حد شغّلها بدري)
export function wave2Open(a, now = Date.now()) {
  if (!isAreaScope(a)) return true
  if (Number(a?.wave) >= 2) return true
  const ts = wave2AtMs(a)
  if (ts == null) return true
  return now >= ts
}

// الموجة التانية اتفعّلت فعلاً؟ (بجدولة السيرفر أو بزرار المسؤول)
export function wave2Done(a) {
  if (!isAreaScope(a)) return true
  return Number(a?.wave) >= 2 || !!a?.wave2SentAt
}

export function inAreaAudience(a, userId) {
  if (!userId) return false
  return Array.isArray(a?.audienceIds) && a.audienceIds.includes(userId)
}

// المفروض الاستدعاء ده يوصلي الآن ولا لسه دوره؟
export function reachesMe(a, userId, now = Date.now()) {
  if (!isAreaScope(a)) return true
  return wave2Open(a, now) || inAreaAudience(a, userId)
}

export function waveCountdownMs(a, now = Date.now()) {
  const ts = wave2AtMs(a)
  if (ts == null || Number(a?.wave) >= 2) return 0
  return Math.max(0, ts - now)
}

// ── بلاغ كارثة: المنطقة الأول وبعدها الفريق ─────────────
// نفس منطق الموجات، بس من غير ما نعمل استدعاء جديد — البلاغ نفسه
// هو الحدث، وإحنا بس بنرتّب مين يتنبّه الأول.
export async function notifyAreaFirst({
  area,
  members,
  excludeId,
  wave1,
  wave2,
  secondWaveSec = DEFAULT_SECOND_WAVE_S,
}) {
  const audience = membersInArea(area, members).filter((m) => m?.id && m.id !== excludeId)
  const ids = audience.map((m) => m.id)
  if (!ids.length) return { audienceCount: 0, wave2At: null, wave2Scheduled: false }

  await Promise.allSettled(ids.map((uid) => push.send(uid, { ...wave1, sound: 'siren' })))

  const secs = Math.max(30, Number(secondWaveSec) || DEFAULT_SECOND_WAVE_S)
  const at = new Date(Date.now() + secs * 1000).toISOString()
  let scheduled = false
  try {
    const sched = await push.schedule({ at: new Date(at), groupId: GROUP, sound: 'siren', ...wave2 })
    scheduled = !!sched?.id
  } catch {
    scheduled = false
  }
  return { audienceCount: ids.length, wave2At: at, wave2Scheduled: scheduled }
}

// ── إطلاق استدعاء منطقة ─────────────────────────────────
// الموجة الأولى: أعضاء المنطقة بس. الموجة التانية: باقي الفريق بعد
// `secondWaveSec` ثانية، ومجدولة على السيرفر عشان تنطلق والتطبيق مقفول.
export async function fireAreaCall({
  user,
  myName,
  area,
  members,
  type = 'other',
  text,
  secondWaveSec = DEFAULT_SECOND_WAVE_S,
  coords,
  wave1Title,
  wave1Body,
  wave2Title,
  wave2Body,
}) {
  const team = Array.isArray(members) ? members : []
  const audience = membersInArea(area, team)
  const audienceIds = audience.map((m) => m.id).filter((id) => id && id !== user?.id)
  const center =
    coords && isInsideArea(area, coords) ? { lat: coords.lat, lng: coords.lng } : areaCenter(area)

  const secs = Math.max(30, Number(secondWaveSec) || DEFAULT_SECOND_WAVE_S)
  const wide = audienceIds.length === 0
  const wave2At = wide
    ? new Date().toISOString()
    : new Date(Date.now() + secs * 1000).toISOString()

  const row = {
    kind: 'sos',
    type,
    scope: 'area',
    areaId: area?.id || '',
    areaName: area?.name || '',
    audienceIds,
    wave: wide ? 2 : 1,
    wave2At,
    text: String(text || '').trim(),
    byId: user?.id || '',
    byName: myName || '',
    lat: center?.lat ?? null,
    lng: center?.lng ?? null,
    status: 'active',
    createdAt: new Date().toISOString(),
  }

  const res = await db.insertShared('alerts', row, undefined, {
    groupId: GROUP,
    visibleTo: 'group',
  })
  const id = (Array.isArray(res) ? res[0]?.id : res?.id) || null

  const payload1 = {
    title: wave1Title || `استدعاء خاص — ${row.areaName}`,
    body: wave1Body || row.text,
    url: '#/alerts',
    sound: 'siren',
  }

  // موجة أولى: أعضاء المنطقة بس — أو الفريق كله لو المنطقة فاضية.
  if (wide) {
    const everyone = team.filter((m) => m?.id && m.id !== user?.id).map((m) => m.id)
    await Promise.allSettled(everyone.map((uid) => push.send(uid, payload1)))
  } else {
    await Promise.allSettled(audienceIds.map((uid) => push.send(uid, payload1)))
  }

  // موجة تانية على السيرفر — بتشتغل والتطبيق مقفول.
  let jobId = null
  if (!wide) {
    try {
      const sched = await push.schedule({
        at: new Date(wave2At),
        groupId: GROUP,
        title: wave2Title || `الموجة التانية — ${row.areaName}`,
        body: wave2Body || 'الاستدعاء امتد لباقي الفريق — اتحرك.',
        url: '#/alerts',
        sound: 'siren',
      })
      jobId = sched?.id || null
    } catch {
      // مش مسموح جدولة مجموعة لكل حد (محتاج مسؤول) — المسؤول يقدر
      // يشغّل الموجة التانية بزرار، وده بيظهر في كارت الاستدعاء.
      jobId = null
    }
  }

  if (id) {
    try {
      await db.updateShared('alerts', id, { wave2JobId: jobId || '', wave2Scheduled: !!jobId }, GROUP)
    } catch {
      /* المعرّف مش حرج — الاستدعاء نفسه اتسجل */
    }
  }

  return {
    id,
    audienceCount: audienceIds.length,
    wide,
    wave2At,
    wave2Scheduled: !!jobId,
    wave2JobId: jobId,
  }
}

// شغّل الموجة التانية بدري (أو بدل الجدولة لو ما اتعملتش).
export async function startSecondWave({ alert, members, excludeId, isManager, title, body }) {
  if (!alert?.id) throw new Error('no alert')
  if (alert.wave2JobId) {
    await push.cancelSchedule(alert.wave2JobId).catch(() => {})
  }
  const ids = (Array.isArray(members) ? members : [])
    .filter((m) => m?.id && m.id !== excludeId)
    .map((m) => m.id)
  const payload = {
    title: title || `الموجة التانية — ${alert.areaName || ''}`,
    body: body || 'الاستدعاء امتد لباقي الفريق — اتحرك.',
    url: '#/alerts',
    sound: 'siren',
  }
  let sent = 0
  if (isManager) {
    try {
      await push.sendToGroup(GROUP, payload)
      sent = ids.length
    } catch {
      sent = 0
    }
  }
  if (!sent && ids.length) {
    await Promise.allSettled(ids.map((uid) => push.send(uid, payload)))
    sent = ids.length
  }
  await db.updateShared(
    'alerts',
    alert.id,
    { wave: 2, wave2SentAt: new Date().toISOString(), wave2JobId: '' },
    GROUP,
  )
  return sent
}
