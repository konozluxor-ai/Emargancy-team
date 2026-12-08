import { useCallback, useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { firebaseAuth, firestore, handleFirestoreError, OperationType } from './firebase'
import { applyClientFilters, applyClientOrder, GROUP_KEY, normalizeDoc } from './db'
import { onIdentityChange } from './_identity-change'

export function useLiveShared(table, opts = {}) {
  const enabled = opts.enabled !== false
  const limit = opts.limit || 100
  const order = opts.order || null
  const filtersKey = JSON.stringify(opts.filters || {})

  const [data, setData] = useState([])
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  const refetch = useCallback(() => setTick((n) => n + 1), [])

  useEffect(() => {
    return onIdentityChange(() => setTick((n) => n + 1))
  }, [])

  useEffect(() => {
    if (!enabled || !table || !firebaseAuth.currentUser) {
      setData([])
      setLoading(false)
      return undefined
    }

    setLoading(true)
    setError(null)

    const filters = JSON.parse(filtersKey)
    const constraints = [where('groupId', '==', GROUP_KEY)]
    if (typeof filters.userId === 'string' && filters.userId) {
      constraints.push(where('userId', '==', filters.userId))
    }

    const q = query(collection(firestore, table), ...constraints)
    const unsub = onSnapshot(
      q,
      (snap) => {
        let rows = snap.docs.map(normalizeDoc).filter(Boolean)
        rows = applyClientFilters(rows, filters)
        rows = applyClientOrder(rows, order)
        if (limit && rows.length > limit) rows = rows.slice(0, limit)
        setData(rows)
        setLoading(false)
        setError(null)
      },
      (err) => {
        setLoading(false)
        setError(err)
        if (err?.code === 'permission-denied') {
          try {
            handleFirestoreError(err, OperationType.LIST, table)
          } catch {
            /* logged via handleFirestoreError; avoid unhandled snapshot crash */
          }
        }
      },
    )

    return () => unsub()
  }, [table, enabled, limit, order, filtersKey, tick])

  return { data, loading, error, refetch }
}

export const useLive = useLiveShared
