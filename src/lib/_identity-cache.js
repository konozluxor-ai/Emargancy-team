const clearCallbacks = new Set()

export function onIdentityCacheClear(cb) {
  clearCallbacks.add(cb)
  return () => clearCallbacks.delete(cb)
}

export function clearIdentityCaches(uid) {
  clearCallbacks.forEach((cb) => {
    try {
      cb(uid)
    } catch {
      /* ignore */
    }
  })
}
