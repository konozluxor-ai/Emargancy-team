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

export async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text || '').trim())
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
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
          patch.ownerEmail = currentEmail() || snap.data().ownerEmail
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

  async setSecret(_table, _id, _key, value) {
    const code = String(value || '').trim()
    if (code.length < 4 || code.length > 64) {
      throw new Error('Code must be 4-64 chars')
    }
    const uid = currentUid()
    const secretRef = doc(firestore, 'configSecrets', 'team')
    let prevCode = null
    try {
      const prevSnap = await getDoc(secretRef)
      if (prevSnap.exists()) {
        prevCode = prevSnap.data()?.code || null
        await updateDoc(secretRef, {
          code,
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        })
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
        await updateDoc(hashRef, { updatedBy: uid, updatedAt: serverTimestamp() })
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
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'configSecrets/team')
    }
  },

  async checkSecret(_table, _id, _key, typed) {
    const clean = String(typed || '').trim()
    if (!clean) return false
    try {
      const hash = await sha256Hex(clean)
      const snap = await getDoc(doc(firestore, 'joinCodeHashes', hash))
      return snap.exists() ? { match: true } : false
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'joinCodeHashes')
      return false
    }
  },
}
