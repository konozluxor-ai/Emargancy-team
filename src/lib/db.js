import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { firebaseAuth, firestore, handleFirestoreError, OperationType } from './firebase'

export const GROUP_KEY = 'key:main'

function isTs(v) {
  return (
    v &&
    typeof v === 'object' &&
    (typeof v.toDate === 'function' || (typeof v.seconds === 'number' && typeof v.nanoseconds === 'number'))
  )
}

export function tsToIso(v) {
  if (!v) return ''
  if (typeof v === 'string') return v
  if (typeof v.toDate === 'function') return v.toDate().toISOString()
  if (typeof v.seconds === 'number') return new Date(v.seconds * 1000).toISOString()
  return String(v)
}

export function normalizeDoc(snap) {
  if (!snap || !snap.exists()) return null
  const raw = snap.data() || {}
  const out = { id: snap.id }
  for (const [k, v] of Object.entries(raw)) {
    out[k] = isTs(v) ? tsToIso(v) : v
  }
  return out
}

export function safeId(id) {
  return String(id || '')
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 128)
}

export function makeId(prefix = 'id') {
  const rand = Math.random().toString(36).slice(2, 8)
  return safeId(`${prefix}-${Date.now()}-${rand}`)
}

export function normalizeJoinCode(text) {
  return String(text || '')
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
}

function sha256FallbackBytes(str) {
  const utf8 = new TextEncoder().encode(str)
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ])
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  const bitLen = utf8.length * 8
  const paddedLen = Math.ceil((utf8.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(utf8)
  padded[utf8.length] = 0x80
  const dv = new DataView(padded.buffer)
  dv.setUint32(paddedLen - 4, bitLen >>> 0, false)
  dv.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000) >>> 0, false)

  const W = new Uint32Array(64)
  const rrot = (x, n) => (x >>> n) | (x << (32 - n))
  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t += 1) W[t] = dv.getUint32(i + t * 4, false)
    for (let t = 16; t < 64; t += 1) {
      const s0 = rrot(W[t - 15], 7) ^ rrot(W[t - 15], 18) ^ (W[t - 15] >>> 3)
      const s1 = rrot(W[t - 2], 17) ^ rrot(W[t - 2], 19) ^ (W[t - 2] >>> 10)
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let t = 0; t < 64; t += 1) {
      const S1 = rrot(e, 6) ^ rrot(e, 11) ^ rrot(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[t] + W[t]) >>> 0
      const S0 = rrot(a, 2) ^ rrot(a, 13) ^ rrot(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0
      h = g; g = f; f = e; e = (d + temp1) >>> 0
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0
  }
  return Array.from(H)
    .map((w) => w.toString(16).padStart(8, '0'))
    .join('')
}

export async function sha256Hex(text) {
  const clean = String(text || '').trim()
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(clean)
    const hash = await globalThis.crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return sha256FallbackBytes(clean)
}

function pick(obj, allowed) {
  const out = {}
  for (const k of allowed) {
    if (Object.prototype.hasOwnProperty.call(obj, k) && obj[k] !== undefined) {
      out[k] = obj[k]
    }
  }
  return out
}

function currentUid() {
  return firebaseAuth.currentUser?.uid || ''
}

function currentEmail() {
  return firebaseAuth.currentUser?.email || ''
}

const MEMBER_FIELDS = ['name', 'status', 'memberNo', 'photo', 'lat', 'lng', 'removed']
const CONTACT_FIELDS = ['email', 'phone', 'whatsapp', 'birthdate', 'address']

function buildCreatePayload(table, data, id) {
  const uid = currentUid()
  switch (table) {
    case 'joinRequests':
      return {
        userId: id,
        groupId: GROUP_KEY,
        name: String(data.name || 'عضو').slice(0, 100),
        email: String(data.email || '').slice(0, 200),
        birthdate: String(data.birthdate || '').slice(0, 32),
        phone: String(data.phone || '').slice(0, 40),
        whatsapp: String(data.whatsapp || '').slice(0, 40),
        address: String(data.address || '').slice(0, 300),
        status: 'pending',
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'alerts': {
      const base = {
        groupId: GROUP_KEY,
        kind: 'sos',
        type: ['medical', 'fire', 'rescue', 'security', 'other'].includes(data.type) ? data.type : 'other',
        text: String(data.text || '').slice(0, 1000),
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      if (data.via) base.via = String(data.via).slice(0, 32)
      if (typeof data.fromManager === 'boolean') base.fromManager = data.fromManager
      if (data.scope) base.scope = String(data.scope).slice(0, 32)
      if (data.areaId) base.areaId = String(data.areaId).slice(0, 128)
      if (data.areaName) base.areaName = String(data.areaName).slice(0, 120)
      if (Array.isArray(data.audienceIds)) base.audienceIds = data.audienceIds.slice(0, 200).map((x) => String(x).slice(0, 128))
      if (typeof data.wave === 'number') base.wave = data.wave
      if (data.wave2At) base.wave2At = String(data.wave2At).slice(0, 64)
      if (data.wave2SentAt) base.wave2SentAt = String(data.wave2SentAt).slice(0, 64)
      if (data.wave2JobId) base.wave2JobId = String(data.wave2JobId).slice(0, 128)
      if (typeof data.wave2Scheduled === 'boolean') base.wave2Scheduled = data.wave2Scheduled
      if (typeof data.documented === 'boolean') base.documented = data.documented
      if (Array.isArray(data.photos)) base.photos = data.photos.slice(0, 3).filter((p) => typeof p === 'string' && p.length <= 300000)
      base.lat = typeof data.lat === 'number' ? data.lat : null
      base.lng = typeof data.lng === 'number' ? data.lng : null
      return base
    }
    case 'responses':
      return {
        groupId: GROUP_KEY,
        alertId: safeId(data.alertId),
        userId: uid,
        name: String(data.name || '').slice(0, 100),
        state: ['going', 'arrived', 'busy', 'cannot'].includes(data.state) ? data.state : 'going',
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'areas':
      return {
        groupId: GROUP_KEY,
        name: String(data.name || 'منطقة').slice(0, 120),
        lat: Number(data.lat),
        lng: Number(data.lng),
        radiusM: Number(data.radiusM) > 0 ? Math.min(100000, Number(data.radiusM)) : 1000,
        memberIds: Array.isArray(data.memberIds) ? data.memberIds.slice(0, 200).map(String) : [],
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'disasters':
      return {
        groupId: GROUP_KEY,
        type: String(data.type || 'other').slice(0, 40),
        severity: ['high', 'medium', 'low'].includes(data.severity) ? data.severity : 'medium',
        radiusM: Number(data.radiusM) > 0 ? Math.min(100000, Number(data.radiusM)) : 300,
        lat: Number(data.lat),
        lng: Number(data.lng),
        accuracy: typeof data.accuracy === 'number' ? data.accuracy : null,
        note: String(data.note || '').slice(0, 1000),
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'calls':
      return {
        groupId: GROUP_KEY,
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        toId: safeId(data.toId),
        toName: String(data.toName || '').slice(0, 100),
        kind: 'direct',
        status: 'ringing',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'missions':
      return {
        groupId: GROUP_KEY,
        title: String(data.title || '').slice(0, 200),
        place: String(data.place || '').slice(0, 200),
        notes: String(data.notes || '').slice(0, 1000),
        plannedAt: String(data.plannedAt || '').slice(0, 32),
        dueDate: String(data.dueDate || '').slice(0, 32),
        memberId: String(data.memberId || '').slice(0, 128),
        memberName: String(data.memberName || '').slice(0, 100),
        memberNo: String(data.memberNo || '').slice(0, 10),
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        status: 'planned',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'missionIdeas':
      return {
        groupId: GROUP_KEY,
        userId: uid,
        userName: String(data.userName || '').slice(0, 100),
        memberNo: String(data.memberNo || '').slice(0, 10),
        title: String(data.title || '').slice(0, 200),
        place: String(data.place || '').slice(0, 200),
        notes: String(data.notes || '').slice(0, 1000),
        dueDate: String(data.dueDate || '').slice(0, 32),
        plannedAt: String(data.plannedAt || '').slice(0, 32),
        status: 'pending',
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'messages': {
      const base = {
        groupId: GROUP_KEY,
        kind: data.kind === 'voice' ? 'voice' : 'text',
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      if (data.text !== undefined) base.text = String(data.text || '').slice(0, 2000)
      if (data.audioUrl !== undefined) base.audioUrl = String(data.audioUrl || '').slice(0, 400000)
      base.duration = typeof data.duration === 'number' ? data.duration : null
      return base
    }
    case 'wireless':
      return {
        groupId: GROUP_KEY,
        userId: id,
        name: String(data.name || '').slice(0, 100),
        wave: ['w1', 'w2', 'w3', 'custom'].includes(data.wave) ? data.wave : 'w1',
        channel: Math.max(0, Math.min(50, Math.round(Number(data.channel) || 0))),
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'wirelessCustom':
      return {
        groupId: GROUP_KEY,
        userId: id,
        name: String(data.name || '').slice(0, 100),
        addedById: uid,
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'wirelessMessages': {
      const base = {
        groupId: GROUP_KEY,
        wave: ['w1', 'w2', 'w3', 'custom'].includes(data.wave) ? data.wave : 'w1',
        channel: Math.max(0, Math.min(50, Math.round(Number(data.channel) || 0))),
        byId: uid,
        byName: String(data.byName || '').slice(0, 100),
        at: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      if (data.kind === 'voice' || data.kind === 'text') base.kind = data.kind
      if (data.text !== undefined) base.text = String(data.text || '').slice(0, 2000)
      if (data.audioUrl !== undefined) base.audioUrl = String(data.audioUrl || '').slice(0, 400000)
      return base
    }
    default:
      return { ...data, groupId: GROUP_KEY, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }
  }
}

function buildUpdatePayload(table, patch) {
  switch (table) {
    case 'joinRequests':
      return {
        ...pick(patch, ['status']),
        updatedAt: serverTimestamp(),
      }
    case 'alerts': {
      const out = pick(patch, ['status', 'wave', 'wave2SentAt', 'wave2JobId', 'wave2Scheduled'])
      if (patch.closedAt) out.closedAt = serverTimestamp()
      out.updatedAt = serverTimestamp()
      return out
    }
    case 'responses':
      return {
        ...pick(patch, ['name', 'state']),
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'areas':
      return {
        ...pick(patch, ['name', 'lat', 'lng', 'radiusM', 'memberIds']),
        updatedAt: serverTimestamp(),
      }
    case 'disasters': {
      const out = pick(patch, ['status', 'clearedByName'])
      out.clearedAt = serverTimestamp()
      out.clearedBy = patch.clearedBy || currentUid()
      out.updatedAt = serverTimestamp()
      return out
    }
    case 'calls': {
      const out = pick(patch, ['status'])
      if (patch.answeredAt) out.answeredAt = serverTimestamp()
      if (patch.endedAt) out.endedAt = serverTimestamp()
      out.updatedAt = serverTimestamp()
      return out
    }
    case 'missions': {
      const out = pick(patch, [
        'title',
        'place',
        'notes',
        'plannedAt',
        'dueDate',
        'memberId',
        'memberName',
        'memberNo',
        'status',
        'reminderDayId',
        'reminderHourId',
      ])
      if (patch.startedAt) out.startedAt = serverTimestamp()
      if (patch.doneAt) out.doneAt = serverTimestamp()
      out.updatedAt = serverTimestamp()
      return out
    }
    case 'missionIdeas': {
      const out = pick(patch, ['status', 'missionId'])
      out.decidedAt = serverTimestamp()
      out.updatedAt = serverTimestamp()
      return out
    }
    case 'messages':
      return {
        ...pick(patch, ['text', 'edited']),
        edited: true,
        editedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'wireless':
      return {
        ...pick(patch, ['name', 'wave', 'channel']),
        ...(patch.channel !== undefined ? { channel: Math.max(0, Math.min(50, Math.round(Number(patch.channel) || 0))) } : {}),
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    case 'wirelessCustom':
      return {
        ...pick(patch, ['name']),
        addedById: currentUid(),
        at: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    default:
      return { ...patch, updatedAt: serverTimestamp() }
  }
}

export function applyClientFilters(rows, filters) {
  if (!filters || typeof filters !== 'object') return rows
  const entries = Object.entries(filters)
  if (!entries.length) return rows
  return rows.filter((row) => {
    for (const [field, cond] of entries) {
      const val = row?.[field]
      if (cond && typeof cond === 'object' && !Array.isArray(cond)) {
        if (Array.isArray(cond.in)) {
          if (!cond.in.includes(val)) return false
        }
        if (cond.lt !== undefined) {
          if (val == null || String(val) >= String(cond.lt)) return false
        }
        if (cond.gt !== undefined) {
          if (val == null || String(val) <= String(cond.gt)) return false
        }
      } else if (val !== cond) {
        return false
      }
    }
    return true
  })
}

export function applyClientOrder(rows, order) {
  if (!order || typeof order !== 'string') return rows
  const desc = order.startsWith('-')
  const field = desc ? order.slice(1) : order
  return [...rows].sort((a, b) => {
    const va = a?.[field] ?? ''
    const vb = b?.[field] ?? ''
    if (va === vb) return 0
    const cmp = va < vb ? -1 : 1
    return desc ? -cmp : cmp
  })
}

async function upsertMemberAndContacts(uid, data) {
  const memberPatch = pick(data, MEMBER_FIELDS)
  const contactPatch = pick(data, CONTACT_FIELDS)

  if (memberPatch.photo !== undefined) {
    memberPatch.photo = String(memberPatch.photo || '').slice(0, 300000)
  }
  if (memberPatch.memberNo !== undefined) {
    memberPatch.memberNo = String(memberPatch.memberNo || '').slice(0, 10)
  }
  if (memberPatch.name !== undefined) {
    memberPatch.name = String(memberPatch.name || 'عضو').slice(0, 100)
  }

  const mRef = doc(firestore, 'members', uid)
  const shouldTouchMember = Object.keys(memberPatch).length > 0 || (contactPatch && Object.keys(contactPatch).length === 0)
  if (shouldTouchMember) {
    try {
      const snap = await getDoc(mRef)
      if (snap.exists()) {
        const cur = snap.data()
        const upd = { ...memberPatch, updatedAt: serverTimestamp() }
        // Keep existing `removed` unchanged for self updates unless caller changed it
        if (upd.removed === undefined || upd.removed === cur.removed) {
          delete upd.removed
        }
        if (Object.keys(upd).length > 1 || memberPatch.removed !== undefined) {
          await updateDoc(mRef, upd)
        }
      } else {
        await setDoc(mRef, {
          userId: uid,
          groupId: GROUP_KEY,
          name: memberPatch.name || 'عضو',
          status: memberPatch.status || 'available',
          removed: false,
          ...memberPatch,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `members/${uid}`)
    }
  }

  if (Object.keys(contactPatch).length > 0) {
    const cRef = doc(firestore, 'memberContacts', uid)
    try {
      const snap = await getDoc(cRef)
      if (snap.exists()) {
        await updateDoc(cRef, {
          ...contactPatch,
          updatedAt: serverTimestamp(),
        })
      } else {
        await setDoc(cRef, {
          userId: uid,
          groupId: GROUP_KEY,
          ...contactPatch,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `memberContacts/${uid}`)
    }
  }
}

export const db = {
  async getShared(table, id) {
    if (!id) return null
    const docId = safeId(id)
    if (table === 'config' && docId === 'team') {
      try {
        const snap = await getDoc(doc(firestore, 'groupConfig', 'main'))
        return normalizeDoc(snap)
      } catch (err) {
        if (err?.code === 'permission-denied') return null
        handleFirestoreError(err, OperationType.GET, 'groupConfig/main')
      }
    }
    if (table === 'members') {
      try {
        const mSnap = await getDoc(doc(firestore, 'members', docId))
        const m = normalizeDoc(mSnap)
        let c = null
        try {
          const cSnap = await getDoc(doc(firestore, 'memberContacts', docId))
          c = normalizeDoc(cSnap)
        } catch {
          /* non-manager cannot read another user's contact row */
        }
        if (!m && !c) return null
        return { ...(m || {}), ...(c || {}), id: docId }
      } catch (err) {
        if (err?.code === 'permission-denied') return null
        handleFirestoreError(err, OperationType.GET, `members/${docId}`)
      }
    }
    try {
      const snap = await getDoc(doc(firestore, table, docId))
      return normalizeDoc(snap)
    } catch (err) {
      if (err?.code === 'permission-denied') return null
      handleFirestoreError(err, OperationType.GET, `${table}/${docId}`)
    }
    return null
  },

  async selectShared(table, filters = {}, opts = {}) {
    try {
      const constraints = [where('groupId', '==', GROUP_KEY)]
      if (filters && typeof filters.userId === 'string') {
        constraints.push(where('userId', '==', filters.userId))
      }
      const q = query(collection(firestore, table), ...constraints)
      const snap = await getDocs(q)
      let rows = snap.docs.map(normalizeDoc).filter(Boolean)
      rows = applyClientFilters(rows, filters)
      rows = applyClientOrder(rows, opts.order)
      if (opts.limit && rows.length > opts.limit) rows = rows.slice(0, opts.limit)
      return rows
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, table)
      return []
    }
  },

  async insertShared(table, row, customId) {
    const id = customId ? safeId(customId) : makeId(table.slice(0, 4))
    if (table === 'members') {
      await upsertMemberAndContacts(id, row)
      return { id, ...row }
    }
    const payload = buildCreatePayload(table, row, id)
    try {
      await setDoc(doc(firestore, table, id), payload)
      return { id, ...row }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `${table}/${id}`)
    }
  },

  async upsertShared(table, data, id) {
    const docId = safeId(id || makeId(table.slice(0, 4)))
    if (table === 'config' && docId === 'team') {
      const ref = doc(firestore, 'groupConfig', 'main')
      try {
        const snap = await getDoc(ref)
        if (snap.exists()) {
          const patch = {}
          if (typeof data.name === 'string' && data.name.trim()) patch.name = data.name.trim().slice(0, 100)
          if (typeof data.closed === 'boolean') patch.closed = data.closed
          if (snap.data().ownerId === currentUid() && currentEmail()) {
            patch.ownerEmail = currentEmail()
          }
          patch.updatedAt = serverTimestamp()
          await updateDoc(ref, patch)
        } else {
          await setDoc(ref, {
            ownerId: currentUid(),
            ownerEmail: currentEmail() || 'konozluxor@gmail.com',
            closed: typeof data.closed === 'boolean' ? data.closed : true,
            name: String(data.name || 'فريق الطوارئ').slice(0, 100),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
        return { id: 'main', ...data }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'groupConfig/main')
      }
    }

    if (table === 'members') {
      await upsertMemberAndContacts(docId, data)
      return { id: docId, ...data }
    }

    if (table === 'joinRequests') {
      const ref = doc(firestore, 'joinRequests', docId)
      try {
        const snap = await getDoc(ref)
        if (snap.exists()) {
          if (snap.data().status === 'pending' && docId === currentUid()) {
            await updateDoc(ref, {
              name: String(data.name || 'عضو').slice(0, 100),
              email: String(data.email || '').slice(0, 200),
              birthdate: String(data.birthdate || '').slice(0, 32),
              phone: String(data.phone || '').slice(0, 40),
              whatsapp: String(data.whatsapp || '').slice(0, 40),
              address: String(data.address || '').slice(0, 300),
              status: 'pending',
              at: serverTimestamp(),
              updatedAt: serverTimestamp(),
            })
            return { id: docId, ...data }
          }
          // Existing request already resolved/rejected -> delete and recreate cleanly
          await deleteDoc(ref)
        }
        await setDoc(ref, buildCreatePayload('joinRequests', data, docId))
        return { id: docId, ...data }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `joinRequests/${docId}`)
      }
    }

    const ref = doc(firestore, table, docId)
    try {
      const snap = await getDoc(ref)
      if (snap.exists()) {
        await updateDoc(ref, buildUpdatePayload(table, data))
      } else {
        await setDoc(ref, buildCreatePayload(table, data, docId))
      }
      return { id: docId, ...data }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${table}/${docId}`)
    }
  },

  async updateShared(table, id, patch) {
    const docId = safeId(id)
    if (!docId) return
    if (table === 'members') {
      await upsertMemberAndContacts(docId, patch)
      return
    }
    try {
      await updateDoc(doc(firestore, table, docId), buildUpdatePayload(table, patch))
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${table}/${docId}`)
    }
  },

  async deleteShared(table, id) {
    const docId = safeId(id)
    if (!docId) return false
    const ref = doc(firestore, table, docId)
    try {
      const snap = await getDoc(ref)
      if (!snap.exists()) return false
      await deleteDoc(ref)
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${table}/${docId}`)
      return false
    }
  },

  async readSecret() {
    try {
      const snap = await getDoc(doc(firestore, 'configSecrets', 'team'))
      if (!snap.exists()) return null
      return snap.data()?.code || null
    } catch {
      return null
    }
  },

  async syncJoinCodeHash(value) {
    const code = normalizeJoinCode(value)
    if (code.length < 4 || code.length > 64) return false
    const uid = currentUid()
    if (!uid) return false
    try {
      const hash = await sha256Hex(code)
      const hashRef = doc(firestore, 'joinCodeHashes', hash)
      const hashSnap = await getDoc(hashRef)
      if (!hashSnap.exists()) {
        await setDoc(hashRef, {
          groupId: GROUP_KEY,
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      return true
    } catch {
      return false
    }
  },

  async setSecret(_table, _id, _key, value) {
    const code = normalizeJoinCode(value)
    if (code.length < 4 || code.length > 64) {
      throw new Error('Code must be 4-64 chars')
    }
    const uid = currentUid()
    if (!uid) {
      throw new Error('Not authenticated')
    }
    const secretRef = doc(firestore, 'configSecrets', 'team')
    let prevCode = null
    try {
      const prevSnap = await getDoc(secretRef)
      if (prevSnap.exists()) {
        const cur = prevSnap.data() || {}
        prevCode = cur.code || null
        const patch = {
          code,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        }
        if (!cur.groupId) patch.groupId = GROUP_KEY
        if (!cur.createdAt) patch.createdAt = serverTimestamp()
        await updateDoc(secretRef, patch)
      } else {
        await setDoc(secretRef, {
          groupId: GROUP_KEY,
          code,
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }

      const hash = await sha256Hex(code)
      const hashRef = doc(firestore, 'joinCodeHashes', hash)
      const hashSnap = await getDoc(hashRef)
      if (hashSnap.exists()) {
        const hCur = hashSnap.data() || {}
        const hPatch = { updatedBy: uid, updatedAt: serverTimestamp() }
        if (!hCur.groupId) hPatch.groupId = GROUP_KEY
        if (!hCur.createdAt) hPatch.createdAt = serverTimestamp()
        await updateDoc(hashRef, hPatch)
      } else {
        await setDoc(hashRef, {
          groupId: GROUP_KEY,
          updatedBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }

      if (prevCode && prevCode !== code) {
        const oldHash = await sha256Hex(prevCode)
        if (oldHash !== hash) {
          await deleteDoc(doc(firestore, 'joinCodeHashes', oldHash)).catch(() => {})
        }
      }
      return code
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'configSecrets/team')
    }
  },

  async checkSecret(_table, _id, _key, typed) {
    const raw = String(typed || '').trim()
    const clean = normalizeJoinCode(raw)
    if (!clean) return false
    try {
      const candidates = clean === raw ? [clean] : [clean, raw]
      for (const candidate of candidates) {
        const hash = await sha256Hex(candidate)
        const snap = await getDoc(doc(firestore, 'joinCodeHashes', hash))
        if (snap.exists()) return { match: true }
      }
      return false
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'joinCodeHashes')
      return false
    }
  },
}
