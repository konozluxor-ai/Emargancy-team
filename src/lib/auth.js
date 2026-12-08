import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { firebaseAuth, googleProvider } from './firebase'
import { clearIdentityCaches } from './_identity-cache'
import { notifyIdentityChange } from './_identity-change'

export const OWNER_EMAIL = 'konozluxor@gmail.com'

function normalizeUser(u) {
  if (!u) return null
  return {
    id: u.uid,
    uid: u.uid,
    email: u.email || '',
    emailVerified: !!u.emailVerified,
    displayName: u.displayName || '',
    photoURL: u.photoURL || '',
  }
}

let currentUser = normalizeUser(firebaseAuth.currentUser)
let authReady = false
const authListeners = new Set()
const readyResolvers = []

getRedirectResult(firebaseAuth).catch(() => {})

onAuthStateChanged(firebaseAuth, (u) => {
  const prevId = currentUser?.id || null
  const next = normalizeUser(u)
  const nextId = next?.id || null
  currentUser = next
  const first = !authReady
  authReady = true

  if (!first && prevId !== nextId && nextId) {
    notifyIdentityChange(true)
  } else if (!first && prevId !== nextId) {
    notifyIdentityChange(false)
  }

  authListeners.forEach((cb) => {
    try {
      cb(next)
    } catch {
      /* ignore */
    }
  })

  while (readyResolvers.length) {
    const resolve = readyResolvers.shift()
    resolve(next)
  }
})

export const auth = {
  getCurrentUser() {
    return currentUser
  },

  isAuthenticated() {
    return !!currentUser
  },

  isAppOwner() {
    return !!currentUser?.email && currentUser.email.toLowerCase() === OWNER_EMAIL
  },

  waitForReady() {
    if (authReady) return Promise.resolve(currentUser)
    return new Promise((resolve) => readyResolvers.push(resolve))
  },

  onAuthChange(cb) {
    authListeners.add(cb)
    if (authReady) {
      try {
        cb(currentUser)
      } catch {
        /* ignore */
      }
    }
    return () => authListeners.delete(cb)
  },

  async signIn() {
    try {
      const res = await signInWithPopup(firebaseAuth, googleProvider)
      currentUser = normalizeUser(res.user)
      return currentUser
    } catch (err) {
      const code = err && typeof err === 'object' ? err.code : ''
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        window.Capacitor?.isNativePlatform?.()
      ) {
        await signInWithRedirect(firebaseAuth, googleProvider)
        return currentUser
      }
      throw err
    }
  },

  async signOut() {
    const uid = currentUser?.id
    if (uid) clearIdentityCaches(uid)
    await firebaseSignOut(firebaseAuth)
  },
}
