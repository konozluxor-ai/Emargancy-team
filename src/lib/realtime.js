import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { firebaseAuth, firestore } from './firebase'
import { GROUP_KEY, safeId } from './db'

const STALE_MS = 65 * 1000

export const realtime = {
  presence(_room, info = {}) {
    const uid = safeId(info.userId || firebaseAuth.currentUser?.uid)
    const name = String(info.name || '').slice(0, 100)
    const listeners = new Set()
    let latestRows = []
    let disposed = false

    const publish = async () => {
      if (disposed || !uid || !firebaseAuth.currentUser) return
      const ref = doc(firestore, 'presence', uid)
      try {
        const snap = await getDoc(ref)
        if (snap.exists()) {
          await updateDoc(ref, {
            name,
            lastSeenAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        } else {
          await setDoc(ref, {
            groupId: GROUP_KEY,
            userId: uid,
            name,
            lastSeenAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        }
      } catch {
        /* presence is best-effort */
      }
    }

    const emit = () => {
      const now = Date.now()
      const fresh = latestRows.filter((r) => {
        if (r.userId === uid) return true
        const ts = r.lastSeenAt ? new Date(r.lastSeenAt).getTime() : 0
        return ts && now - ts < STALE_MS
      })
      listeners.forEach((cb) => {
        try {
          cb(fresh)
        } catch {
          /* ignore */
        }
      })
    }

    publish()
    const heartbeat = setInterval(publish, 25 * 1000)

    const q = query(collection(firestore, 'presence'), where('groupId', '==', GROUP_KEY))
    const unsub = onSnapshot(
      q,
      (snap) => {
        latestRows = snap.docs.map((d) => {
          const raw = d.data() || {}
          const lastSeenAt =
            typeof raw.lastSeenAt?.toDate === 'function' ? raw.lastSeenAt.toDate().toISOString() : ''
          return { id: d.id, userId: raw.userId || d.id, name: raw.name || '', lastSeenAt }
        })
        emit()
      },
      () => {},
    )

    return {
      onSync(cb) {
        listeners.add(cb)
        if (latestRows.length) emit()
        return () => listeners.delete(cb)
      },
      leave() {
        disposed = true
        clearInterval(heartbeat)
        unsub()
        listeners.clear()
        if (uid && firebaseAuth.currentUser) {
          deleteDoc(doc(firestore, 'presence', uid)).catch(() => {})
        }
      },
    }
  },
}
