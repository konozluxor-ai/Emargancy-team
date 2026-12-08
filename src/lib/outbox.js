import { auth } from './auth'
import { db } from './db'
import { createOutbox } from './_outbox-core'
import { onIdentityChange } from './_identity-change'

function pickStorage() {
  try {
    const probe = '__et_outbox_probe'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return window.localStorage
  } catch {
    const mem = new Map()
    return {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => {
        mem.set(k, String(v))
      },
      removeItem: (k) => {
        mem.delete(k)
      },
    }
  }
}

const hasWindow = typeof window !== 'undefined'

export const outbox = createOutbox({
  writes: {
    upsert: (c, d, id, o) => db.upsertShared(c, d, id, o),
    upsertShared: (c, d, id, o) => db.upsertShared(c, d, id, o),
    insertMany: async (c, rows, o) => {
      for (const r of rows) {
        await db.upsertShared(c, r, r.id, o)
      }
    },
    insertManyShared: async (c, rows, o) => {
      for (const r of rows) {
        await db.upsertShared(c, r, r.id, o)
      }
    },
  },
  getUserId: () => auth.getCurrentUser()?.id || 'anon',
  storage: hasWindow ? pickStorage() : { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  isOnline: () => (hasWindow && typeof navigator !== 'undefined' && 'onLine' in navigator ? navigator.onLine : true),
  requestPersist: () => {
    try {
      if (hasWindow && navigator.storage && navigator.storage.persist) {
        navigator.storage.persist().catch(() => {})
      }
    } catch {
      /* best-effort */
    }
  },
})

if (hasWindow) {
  let timer = null
  const ensureTimer = () => {
    if (timer) return
    timer = setInterval(() => {
      if (outbox.status().pending > 0) void outbox.flush()
      else {
        clearInterval(timer)
        timer = null
      }
    }, 30_000)
  }

  outbox.subscribe((s) => {
    if (s.pending > 0) ensureTimer()
  })

  onIdentityChange(() => {
    outbox.refresh()
    if (outbox.status().pending > 0) void outbox.flush()
  })

  window.addEventListener('online', () => {
    void outbox.flush()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && outbox.status().pending > 0) void outbox.flush()
  })
  window.addEventListener('storage', (e) => {
    if (e.key === '__et_outbox_v1') outbox.refresh()
  })
  setTimeout(() => {
    if (outbox.status().pending > 0) void outbox.flush()
  }, 3_000)
  if (outbox.status().pending > 0) ensureTimer()
}
