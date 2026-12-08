import { outboxOptions } from './_call-shape.js'
import { notSavedYet } from './_hold-codes.js'
import { sayFor } from './_say.js'

const MAX_OPS = 500
const MAX_QUEUE_BYTES = 1_000_000
const MAX_OP_BYTES = 950 * 1024
const MAX_FAILED = 200
const BATCH_MIN = 20
const BATCH_MAX = 50
const RL_BASE_MS = 4000
const RL_MAX_MS = 60000
const RL_JITTER_MS = 1000
const LOCK_TTL_MS = 15000
const FLUSH_RUN_TIMEOUT_MS = 60_000

const OPT_KEYS = ['groupId', 'visibleTo', 'writableBy', 'writableFields', 'expiresAt']

function cleanOpts(opts) {
  if (!opts || typeof opts !== 'object') return {}
  const out = {}
  for (const k of OPT_KEYS) if (opts[k] !== undefined) out[k] = opts[k]
  return out
}

export function trimForCache(rows, { maxRows = 200, maxBytes = 200 * 1024 } = {}) {
  if (!Array.isArray(rows)) return []
  let out = rows.slice(0, maxRows)
  while (out.length > 1 && JSON.stringify(out).length > maxBytes) {
    out = out.slice(0, Math.ceil(out.length / 2))
  }
  if (out.length === 1 && JSON.stringify(out).length > maxBytes) return []
  return out
}

export function mergePending(serverRows, pendingRows, order) {
  const base = Array.isArray(serverRows) ? serverRows : []
  if (!Array.isArray(pendingRows) || pendingRows.length === 0) return base
  const seen = new Set(base.map((r) => r && r.id))
  const fresh = pendingRows.filter((p) => p && !seen.has(p.id))
  if (!fresh.length) return base
  const ascending = typeof order === 'string' && order !== '' && !order.startsWith('-')
  return ascending ? [...base, ...fresh] : [...fresh, ...base]
}

export function createOutbox({
  writes,
  getUserId,
  storage,
  isOnline = () => true,
  now = () => Date.now(),
  random = Math.random,
  uuid = () =>
    globalThis.crypto && globalThis.crypto.randomUUID
      ? globalThis.crypto.randomUUID()
      : `ob-${now()}-${Math.floor(random() * 1e9)}`,
  requestPersist = () => {},
  maxOps = MAX_OPS,
  maxQueueBytes = MAX_QUEUE_BYTES,
  maxOpBytes = MAX_OP_BYTES,
  maxFailed = MAX_FAILED,
  batchMin = BATCH_MIN,
  batchMax = BATCH_MAX,
  baseMs = RL_BASE_MS,
  maxMs = RL_MAX_MS,
  jitterMs = RL_JITTER_MS,
  lockTtlMs = LOCK_TTL_MS,
  flushRunTimeoutMs = FLUSH_RUN_TIMEOUT_MS,
  storageKey = '__et_outbox_v1',
  lockKey = '__et_outbox_lock',
} = {}) {
  if (!writes || typeof writes.upsert !== 'function') throw new Error('createOutbox requires { writes }')
  if (typeof getUserId !== 'function') throw new Error('createOutbox requires { getUserId }')
  if (!storage) throw new Error('createOutbox requires { storage }')

  const tabId = `tab:${now()}:${Math.floor(random() * 1e9)}`
  const listeners = new Set()
  let syncing = false
  let needsAuth = false
  let lastSyncAt = 0
  let cooldownUntil = 0
  let backoffMs = 0
  let singleMode = false
  let persistAsked = false

  function load() {
    try {
      const raw = storage.getItem(storageKey)
      if (!raw) return { ops: [], failed: [] }
      const q = JSON.parse(raw)
      return {
        ops: Array.isArray(q.ops) ? q.ops : [],
        failed: Array.isArray(q.failed) ? q.failed : [],
      }
    } catch {
      return { ops: [], failed: [] }
    }
  }

  function save(q) {
    storage.setItem(storageKey, JSON.stringify(q))
  }

  function notify() {
    const s = status()
    for (const cb of listeners) {
      try {
        cb(s)
      } catch (e) {
        console.error('[outbox] listener error:', e)
      }
    }
  }

  function fullError(count) {
    const e = new Error(
      `Outbox is full (${count} unsynced changes). Reconnect to sync before adding more — nothing already queued has been dropped.`,
    )
    e.code = 'outbox_full'
    return e
  }

  function enqueueOp(op) {
    const opStr = JSON.stringify(op)
    if (opStr.length > maxOpBytes) {
      const e = new Error(`This record is too large to queue offline (${Math.round(opStr.length / 1024)}KB).`)
      e.code = 'outbox_record_too_large'
      throw e
    }
    const q = load()
    if (q.ops.length >= maxOps || JSON.stringify(q.ops).length + opStr.length > maxQueueBytes) {
      throw fullError(q.ops.length)
    }
    q.ops.push(op)
    try {
      save(q)
    } catch {
      throw fullError(q.ops.length - 1)
    }
    if (!persistAsked) {
      persistAsked = true
      try {
        requestPersist()
      } catch {
        /* best-effort */
      }
    }
    notify()
  }

  function isTransientError(e) {
    if (!isOnline()) return true
    if (!e) return true
    const code = e.code || ''
    if (notSavedYet(code)) return true
    if (code === 'permission-denied' || code === 'invalid-argument' || code === 'failed-precondition') {
      return false
    }
    if (!e.status && !code) return true
    if (e.status === 408 || e.status >= 500 || e.status === 429) return true
    return false
  }

  async function write(shared, collection, data, opts) {
    if (!collection || typeof collection !== 'string') throw new Error('outbox: collection name required')
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('outbox: data must be an object')
    const id = uuid()
    const cleaned = cleanOpts(opts)
    if (isOnline()) {
      try {
        return shared
          ? await writes.upsertShared(collection, data, id, cleaned)
          : await writes.upsert(collection, data, id, cleaned)
      } catch (e) {
        if (!isTransientError(e)) throw e
      }
    }
    enqueueOp({ id, coll: collection, data, shared: !!shared, opts: cleaned, uid: getUserId(), qt: now() })
    if (isOnline()) Promise.resolve().then(() => flush()).catch(() => {})
    return { id, ...data, _pending: true }
  }

  function classify(e) {
    const code = e && e.code
    if (code === 'unauthenticated' || e?.status === 401) return 'auth'
    if (code === 'permission-denied' || code === 'invalid-argument' || code === 'failed-precondition') return 'permanent'
    if (code === 'resource-exhausted' || e?.status === 429) return 'rate'
    if (notSavedYet(code) || e?.status === 408 || (e?.status && e.status >= 500)) return 'transient'
    if (!e?.status) return 'transient'
    return 'permanent'
  }

  function applyCooldown() {
    backoffMs = backoffMs ? Math.min(backoffMs * 2, maxMs) : baseMs
    cooldownUntil = now() + backoffMs + Math.floor(random() * jitterMs)
  }

  function opSig(op) {
    return JSON.stringify([op.coll, !!op.shared, op.opts || {}])
  }

  function takeRun(mine) {
    if (singleMode) return [mine[0]]
    const sig = opSig(mine[0])
    const run = []
    for (const op of mine) {
      if (opSig(op) !== sig) break
      run.push(op)
      if (run.length >= batchMax) break
    }
    return run.length >= batchMin ? run : [mine[0]]
  }

  function replayRunOnce(run) {
    const head = run[0]
    if (run.length === 1) {
      return head.shared
        ? writes.upsertShared(head.coll, head.data, head.id, head.opts || {})
        : writes.upsert(head.coll, head.data, head.id, head.opts || {})
    }
    const rows = run.map((op) => ({ ...op.data, id: op.id }))
    const o = { ...(head.opts || {}), idField: 'id' }
    return head.shared ? writes.insertManyShared(head.coll, rows, o) : writes.insertMany(head.coll, rows, o)
  }

  function replayRun(run) {
    if (!(flushRunTimeoutMs > 0)) return Promise.resolve(replayRunOnce(run))
    return new Promise((resolve, reject) => {
      let settled = false
      const timer = setTimeout(() => {
        if (settled) return
        settled = true
        const e = new Error(`outbox: sync request did not finish within ${Math.round(flushRunTimeoutMs / 1000)}s`)
        e.code = 'TIMEOUT'
        reject(e)
      }, flushRunTimeoutMs)
      Promise.resolve()
        .then(() => replayRunOnce(run))
        .then(
          (v) => {
            if (!settled) {
              settled = true
              clearTimeout(timer)
              resolve(v)
            }
          },
          (e) => {
            if (!settled) {
              settled = true
              clearTimeout(timer)
              reject(e)
            }
          },
        )
    })
  }

  function removeOps(ids) {
    const gone = new Set(ids)
    const q = load()
    q.ops = q.ops.filter((op) => !gone.has(op.id))
    save(q)
  }

  function moveToFailed(op, e) {
    const q = load()
    q.ops = q.ops.filter((o) => o.id !== op.id)
    q.failed.push({
      ...op,
      reason: (e && e.message) || 'rejected',
      say: (e && e.say) || sayFor({ status: e && e.status, code: e && e.code }),
      status: e && e.status,
      failedAt: now(),
    })
    while (q.failed.length > maxFailed) {
      q.failed.shift()
    }
    save(q)
  }

  function acquireLock() {
    try {
      const raw = storage.getItem(lockKey)
      if (raw) {
        const [owner, exp] = raw.split('|')
        if (owner !== tabId && Number(exp) > now()) return false
      }
      storage.setItem(lockKey, `${tabId}|${now() + lockTtlMs}`)
      return true
    } catch {
      return true
    }
  }
  function refreshLock() {
    try {
      storage.setItem(lockKey, `${tabId}|${now() + lockTtlMs}`)
    } catch {
      /* advisory */
    }
  }
  function releaseLock() {
    try {
      const raw = storage.getItem(lockKey)
      if (raw && raw.split('|')[0] === tabId) storage.removeItem(lockKey)
    } catch {
      /* advisory */
    }
  }

  async function flush() {
    if (syncing) return status()
    if (now() < cooldownUntil) return status()
    if (!acquireLock()) return status()
    syncing = true
    notify()
    try {
      for (;;) {
        if (now() < cooldownUntil) break
        refreshLock()
        const uid = getUserId()
        const mine = load().ops.filter((op) => op.uid === uid)
        if (!mine.length) break
        const run = takeRun(mine)
        let error = null
        try {
          await replayRun(run)
        } catch (e) {
          error = e || new Error('replay failed')
        }
        if (!error) {
          removeOps(run.map((op) => op.id))
          backoffMs = 0
          needsAuth = false
          singleMode = false
          lastSyncAt = now()
          notify()
          continue
        }
        const kind = classify(error)
        if (kind === 'permanent') {
          if (run.length > 1) {
            singleMode = true
            continue
          }
          moveToFailed(run[0], error)
          notify()
          continue
        }
        if (kind === 'auth') needsAuth = true
        applyCooldown()
        break
      }
    } finally {
      syncing = false
      releaseLock()
      notify()
    }
    return status()
  }

  function status() {
    const q = load()
    const uid = getUserId()
    return {
      pending: q.ops.filter((op) => op.uid === uid).length,
      failed: q.failed.filter((f) => f.uid === uid).length,
      syncing,
      needsAuth,
      lastSyncAt,
    }
  }

  function pending(collection, { shared } = {}) {
    const uid = getUserId()
    return load()
      .ops.filter(
        (op) =>
          op.uid === uid &&
          (collection === undefined || op.coll === collection) &&
          (shared === undefined || !!op.shared === !!shared),
      )
      .map((op) => ({ id: op.id, ...op.data, _pending: true }))
  }

  function failed() {
    const uid = getUserId()
    return load()
      .failed.filter((f) => f.uid === uid)
      .map((f) => ({
        id: f.id,
        collection: f.coll,
        data: f.data,
        reason: f.reason,
        say: f.say || sayFor({ status: f.status }),
        status: f.status,
        failedAt: f.failedAt,
      }))
  }

  function retryFailed() {
    const uid = getUserId()
    const q = load()
    const mine = q.failed.filter((f) => f.uid === uid)
    if (!mine.length) return 0
    q.failed = q.failed.filter((f) => f.uid !== uid)
    const requeued = mine.map((f) => {
      const op = { ...f }
      delete op.reason
      delete op.say
      delete op.status
      delete op.failedAt
      return op
    })
    q.ops = [...requeued, ...q.ops]
    save(q)
    notify()
    if (isOnline()) Promise.resolve().then(() => flush()).catch(() => {})
    return mine.length
  }

  function discardFailed(id) {
    const uid = getUserId()
    const q = load()
    const before = q.failed.length
    q.failed = q.failed.filter((f) => f.uid !== uid || (id !== undefined && f.id !== id))
    if (q.failed.length === before) return 0
    save(q)
    notify()
    return before - q.failed.length
  }

  function subscribe(cb) {
    listeners.add(cb)
    return () => listeners.delete(cb)
  }

  return {
    insert: (collection, data, opts, dbOpts) => write(false, collection, data, outboxOptions(opts, dbOpts)),
    insertShared: (collection, data, opts, dbOpts) => write(true, collection, data, outboxOptions(opts, dbOpts)),
    flush,
    status,
    pending,
    failed,
    retryFailed,
    discardFailed,
    subscribe,
    refresh: notify,
  }
}
