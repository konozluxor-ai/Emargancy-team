import { useState, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { useLive, useLiveShared } from './useLive'
import { outbox } from './outbox'
import { auth } from './auth'
import { onIdentityChange, identityEpoch } from './_identity-change'
import { trimForCache, mergePending } from './_outbox-core'
import { onIdentityCacheClear } from './_identity-cache'

const CACHE_KEY = '__et_offline_readcache_v1'
const MAX_SLOTS = 6
const MAX_ROWS = 100
const MAX_SLOT_BYTES = 200 * 1024

function cacheKeyNow() {
  try {
    const uid = auth.getCurrentUser()?.id
    return uid ? `${CACHE_KEY}:${uid}` : CACHE_KEY
  } catch {
    return CACHE_KEY
  }
}

function loadCacheMap(cacheKey) {
  try {
    const raw = window.localStorage.getItem(cacheKey)
    const map = raw ? JSON.parse(raw) : {}
    return map && typeof map === 'object' ? map : {}
  } catch {
    return {}
  }
}

function readCache(slotKey) {
  const slot = loadCacheMap(cacheKeyNow())[slotKey]
  return slot && Array.isArray(slot.rows) ? slot.rows : null
}

function writeCache(slotKey, rows) {
  try {
    const cacheKey = cacheKeyNow()
    const map = loadCacheMap(cacheKey)
    map[slotKey] = { ts: Date.now(), rows: trimForCache(rows, { maxRows: MAX_ROWS, maxBytes: MAX_SLOT_BYTES }) }
    for (;;) {
      const keys = Object.keys(map)
      if (keys.length <= MAX_SLOTS) break
      keys.sort((a, b) => (map[a].ts || 0) - (map[b].ts || 0))
      delete map[keys[0]]
    }
    for (;;) {
      try {
        window.localStorage.setItem(cacheKey, JSON.stringify(map))
        return
      } catch {
        const keys = Object.keys(map).filter((k) => k !== slotKey)
        if (!keys.length) return
        keys.sort((a, b) => (map[a].ts || 0) - (map[b].ts || 0))
        delete map[keys[0]]
      }
    }
  } catch {
    /* cache is optional */
  }
}

onIdentityCacheClear((uid) => {
  try {
    window.localStorage.removeItem(`${CACHE_KEY}:${uid}`)
  } catch {
    /* ignore */
  }
})

function useIdentityEpoch() {
  return useSyncExternalStore(onIdentityChange, identityEpoch, identityEpoch)
}

function createOfflineHook(liveHook, shared) {
  return function useOfflineData(collection, opts = {}) {
    const live = liveHook(collection, opts)
    const filtersKey = JSON.stringify(opts.filters || {})
    const slotKey = `${shared ? 's' : 'p'}:${collection}:${filtersKey}`

    const [tick, setTick] = useState(0)
    const epoch = useIdentityEpoch()
    const lastSyncRef = useRef(0)
    const refetchRef = useRef(live.refetch)
    refetchRef.current = live.refetch
    useEffect(
      () =>
        outbox.subscribe((s) => {
          setTick((t) => t + 1)
          if (s.lastSyncAt && s.lastSyncAt !== lastSyncRef.current) {
            lastSyncRef.current = s.lastSyncAt
            refetchRef.current()
          }
        }),
      [],
    )

    const fresh = !live.loading && !live.error
    useEffect(() => {
      if (fresh) writeCache(slotKey, live.data)
    }, [fresh, live.data, slotKey])

    const stale = !!live.error
    const cached = useMemo(() => (stale ? readCache(slotKey) : null), [stale, slotKey, tick])
    const base = stale && cached ? cached : live.data
    const pendingRows = useMemo(
      () => outbox.pending(collection, { shared }),
      [collection, shared, tick, epoch],
    )
    const data = useMemo(() => mergePending(base, pendingRows, opts.order), [base, pendingRows, opts.order])

    return {
      data,
      loading: live.loading,
      error: stale && cached ? null : live.error,
      refetch: live.refetch,
      stale,
      pendingCount: pendingRows.length,
    }
  }
}

export const useOfflineShared = createOfflineHook(useLiveShared, true)
export const useOffline = createOfflineHook(useLive, false)

export function useOutboxStatus() {
  const [s, setS] = useState(() => outbox.status())
  useEffect(() => outbox.subscribe(setS), [])
  useEffect(() => onIdentityChange(() => setS(outbox.status())), [])
  return s
}
