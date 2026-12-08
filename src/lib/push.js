import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { firebaseAuth, firestore, handleFirestoreError, OperationType } from './firebase'
import { GROUP_KEY, makeId, normalizeDoc, safeId } from './db'
import { SIREN_URL, silentModeEnabled } from '../teamStore'

let deferredPrompt = null
let pwaInstalled = false
const installListeners = new Set()

if (typeof window !== 'undefined') {
  pwaInstalled =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator?.standalone === true

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e
    installListeners.forEach((cb) => cb(true))
  })

  window.addEventListener('appinstalled', () => {
    pwaInstalled = true
    deferredPrompt = null
    installListeners.forEach((cb) => cb(false))
  })
}

function showLocalNotification({ title, body, url, sound }) {
  if (typeof window === 'undefined') return
  const silent = silentModeEnabled()
  if (silent && navigator.vibrate) {
    try {
      navigator.vibrate([450, 180, 450])
    } catch {
      /* ignore */
    }
  }
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  try {
    const n = new Notification(title || 'فريق الطوارئ', {
      body: body || '',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: url || 'et-note',
      renotify: true,
      silent,
    })
    n.onclick = () => {
      try {
        window.focus()
        if (url && typeof url === 'string' && url.startsWith('#/')) {
          window.location.hash = url
        }
        n.close()
      } catch {
        /* ignore */
      }
    }
    if (!silent && (sound === 'siren' || sound === 'alarm')) {
      try {
        const a = new Audio(SIREN_URL)
        a.volume = 0.6
        a.play().catch(() => {})
      } catch {
        /* ignore autoplay */
      }
    }
  } catch {
    /* ignore */
  }
}

let unsubPush = null
let reminderTimer = null
const seenNotes = new Set()
const firedReminders = new Set()

function startListeners() {
  if (unsubPush || !firebaseAuth.currentUser) return
  const uid = firebaseAuth.currentUser.uid
  const startedAt = Date.now() - 10 * 1000

  const qAll = query(
    collection(firestore, 'notifications'),
    where('groupId', '==', GROUP_KEY),
    where('targetId', '==', 'all'),
  )
  const qMe = query(
    collection(firestore, 'notifications'),
    where('groupId', '==', GROUP_KEY),
    where('targetId', '==', uid),
  )

  const handleSnap = (snap) => {
    snap.docChanges().forEach((ch) => {
      if (ch.type !== 'added' || seenNotes.has(ch.doc.id)) return
      seenNotes.add(ch.doc.id)
      const note = normalizeDoc(ch.doc)
      if (!note || note.byId === uid) return
      const ts = note.createdAt ? new Date(note.createdAt).getTime() : 0
      if (ts && ts >= startedAt) {
        showLocalNotification(note)
      }
    })
  }

  const u1 = onSnapshot(qAll, handleSnap, () => {})
  const u2 = onSnapshot(qMe, handleSnap, () => {})

  let reminders = []
  const qRemAll = query(
    collection(firestore, 'scheduledReminders'),
    where('groupId', '==', GROUP_KEY),
    where('targetId', '==', 'all'),
  )
  const qRemMe = query(
    collection(firestore, 'scheduledReminders'),
    where('groupId', '==', GROUP_KEY),
    where('targetId', '==', uid),
  )
  let remAll = []
  let remMe = []
  const syncRem = () => {
    reminders = [...remAll, ...remMe]
  }
  const u3 = onSnapshot(
    qRemAll,
    (s) => {
      remAll = s.docs.map(normalizeDoc).filter(Boolean)
      syncRem()
    },
    () => {},
  )
  const u4 = onSnapshot(
    qRemMe,
    (s) => {
      remMe = s.docs.map(normalizeDoc).filter(Boolean)
      syncRem()
    },
    () => {},
  )

  reminderTimer = setInterval(() => {
    const now = Date.now()
    for (const r of reminders) {
      if (!r || r.cancelled || firedReminders.has(r.id)) continue
      if (typeof r.fireAtMs === 'number' && r.fireAtMs <= now && now - r.fireAtMs < 15 * 60 * 1000) {
        firedReminders.add(r.id)
        showLocalNotification(r)
      }
    }
  }, 5000)

  unsubPush = () => {
    u1()
    u2()
    u3()
    u4()
    if (reminderTimer) clearInterval(reminderTimer)
    reminderTimer = null
    unsubPush = null
  }
}

export const push = {
  isSupported() {
    return typeof window !== 'undefined' && 'Notification' in window
  },

  getPermission() {
    if (!this.isSupported()) return 'denied'
    return Notification.permission
  },

  isIOS() {
    if (typeof navigator === 'undefined') return false
    const ua = navigator.userAgent || ''
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)
  },

  isInstalled() {
    if (typeof window === 'undefined') return false
    return (
      pwaInstalled ||
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true
    )
  },

  canInstall() {
    return !!deferredPrompt
  },

  onCanInstall(cb) {
    installListeners.add(cb)
    return () => installListeners.delete(cb)
  },

  async promptInstall() {
    if (!deferredPrompt) return 'unavailable'
    await deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') {
      pwaInstalled = true
      deferredPrompt = null
      return 'accepted'
    }
    return outcome === 'dismissed' ? 'dismissed' : 'unavailable'
  },

  isEmbedded() {
    if (typeof window === 'undefined') return false
    try {
      return window.self !== window.top
    } catch {
      return true
    }
  },

  async requestPermission() {
    if (!this.isSupported()) return 'denied'
    try {
      const current = Notification.permission
      if (current === 'granted' || current === 'denied') return current
      return await new Promise((resolve) => {
        let done = false
        const finish = (val) => {
          if (done) return
          done = true
          resolve(val || Notification.permission || 'default')
        }
        const timer = window.setTimeout(() => finish(Notification.permission || 'default'), 4500)
        try {
          const maybePromise = Notification.requestPermission((res) => {
            window.clearTimeout(timer)
            finish(res)
          })
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise
              .then((res) => {
                window.clearTimeout(timer)
                finish(res)
              })
              .catch(() => {
                window.clearTimeout(timer)
                finish('denied')
              })
          }
        } catch {
          window.clearTimeout(timer)
          finish('denied')
        }
      })
    } catch {
      return 'denied'
    }
  },

  async subscribe() {
    startListeners()
    return this.getPermission() === 'granted'
  },

  diagnose() {
    return {
      supported: this.isSupported(),
      permission: this.getPermission(),
      installed: this.isInstalled(),
      ios: this.isIOS(),
    }
  },

  async send(targetId, payload = {}) {
    const uid = firebaseAuth.currentUser?.uid
    if (!uid || !targetId) return false
    const id = makeId('nt')
    try {
      await setDoc(doc(firestore, 'notifications', id), {
        groupId: GROUP_KEY,
        targetId: safeId(targetId),
        title: String(payload.title || 'فريق الطوارئ').slice(0, 200),
        body: String(payload.body || '').slice(0, 500),
        url: String(payload.url || '#/alerts').slice(0, 200),
        sound: String(payload.sound || '').slice(0, 32),
        byId: uid,
        createdAt: serverTimestamp(),
      })
      return true
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `notifications/${id}`)
      return false
    }
  },

  async sendToGroup(_group, payload = {}) {
    return this.send('all', payload)
  },

  async sendToAdmins(_group, payload = {}) {
    return this.send('all', payload)
  },

  async schedule({ at, userId, title, body, url, sound } = {}) {
    const uid = firebaseAuth.currentUser?.uid
    if (!uid || !at) return null
    const id = makeId('rem')
    const fireAtMs = at instanceof Date ? at.getTime() : new Date(at).getTime()
    if (!Number.isFinite(fireAtMs)) return null
    try {
      await setDoc(doc(firestore, 'scheduledReminders', id), {
        groupId: GROUP_KEY,
        targetId: userId ? safeId(userId) : 'all',
        title: String(title || 'تذكير').slice(0, 200),
        body: String(body || '').slice(0, 500),
        url: String(url || '#/alerts').slice(0, 200),
        sound: String(sound || '').slice(0, 32),
        fireAtMs,
        byId: uid,
        cancelled: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
      return { id }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `scheduledReminders/${id}`)
      return null
    }
  },

  async cancelSchedule(id) {
    const remId = safeId(id)
    if (!remId || !firebaseAuth.currentUser) return false
    try {
      await updateDoc(doc(firestore, 'scheduledReminders', remId), {
        cancelled: true,
        updatedAt: serverTimestamp(),
      })
      return true
    } catch {
      return false
    }
  },
}
