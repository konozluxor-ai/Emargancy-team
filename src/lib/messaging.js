import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit as fsLimit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { firebaseAuth, firestore, handleFirestoreError, OperationType } from './firebase'
import { GROUP_KEY, makeId, normalizeDoc, safeId } from './db'

function dmChannelId(uidA, uidB) {
  return [safeId(uidA), safeId(uidB)].sort().join('_')
}

export const messaging = {
  async createDM(peerId) {
    const me = firebaseAuth.currentUser?.uid
    if (!me || !peerId) throw new Error('missing participants')
    const id = dmChannelId(me, peerId)
    const [participantA, participantB] = [safeId(me), safeId(peerId)].sort()
    const ref = doc(firestore, 'dmChannels', id)
    try {
      const snap = await getDoc(ref)
      if (!snap.exists()) {
        await setDoc(ref, {
          groupId: GROUP_KEY,
          participantA,
          participantB,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      }
      return { id, participantA, participantB }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `dmChannels/${id}`)
    }
  },

  async getMessages(channelId, opts = {}) {
    const cid = safeId(channelId)
    if (!cid) return []
    try {
      const q = query(
        collection(firestore, 'dmChannels', cid, 'messages'),
        orderBy('createdAt', 'asc'),
        fsLimit(opts.limit || 80),
      )
      const snap = await getDocs(q)
      return snap.docs.map(normalizeDoc).filter(Boolean)
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, `dmChannels/${cid}/messages`)
      return []
    }
  },

  onMessage(channelId, cb) {
    const cid = safeId(channelId)
    if (!cid) return { unsubscribe: () => {} }
    const q = query(collection(firestore, 'dmChannels', cid, 'messages'), orderBy('createdAt', 'asc'))
    const seen = new Set()
    let initial = true
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (initial) {
          snap.docs.forEach((d) => seen.add(d.id))
          initial = false
          return
        }
        snap.docChanges().forEach((ch) => {
          if (ch.type === 'added' && !seen.has(ch.doc.id)) {
            seen.add(ch.doc.id)
            const msg = normalizeDoc(ch.doc)
            if (msg) cb(msg)
          }
        })
      },
      (err) => {
        if (err?.code === 'permission-denied') {
          try {
            handleFirestoreError(err, OperationType.LIST, `dmChannels/${cid}/messages`)
          } catch {
            /* logged */
          }
        }
      },
    )
    return { unsubscribe: unsub }
  },

  async send(channelId, payload = {}) {
    const cid = safeId(channelId)
    const me = firebaseAuth.currentUser?.uid
    if (!cid || !me) throw new Error('missing channel or user')
    const msgId = makeId('dm')
    const isAudio = !!payload.audio
    const data = isAudio
      ? {
          senderId: me,
          type: 'audio',
          audioUrl: String(payload.audio || '').slice(0, 400000),
          createdAt: serverTimestamp(),
        }
      : {
          senderId: me,
          type: 'text',
          content: String(payload.text || '').slice(0, 2000),
          createdAt: serverTimestamp(),
        }
    try {
      await setDoc(doc(firestore, 'dmChannels', cid, 'messages', msgId), data)
      return {
        id: msgId,
        ...data,
        createdAt: new Date().toISOString(),
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `dmChannels/${cid}/messages/${msgId}`)
    }
  },
}
