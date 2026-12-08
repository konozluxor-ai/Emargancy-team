import { useEffect, useState } from 'react'
import { silentModeEnabled, setSilentModeEnabled } from '../teamStore'

export function useSilentMode() {
  const [silent, setSilent] = useState(() => silentModeEnabled())

  useEffect(() => {
    const sync = () => setSilent(silentModeEnabled())
    const onCustom = (e) => {
      if (typeof e?.detail === 'boolean') setSilent(e.detail)
      else sync()
    }
    window.addEventListener('et:silent-mode', onCustom)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('et:silent-mode', onCustom)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggle = (next) => {
    const val = typeof next === 'boolean' ? next : !silent
    setSilentModeEnabled(val)
    setSilent(val)
  }

  return [silent, toggle]
}
