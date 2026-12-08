const EVENT_NAME = 'et:psych-support'

export function triggerPsychSupport({ context = 'mission', label = '' } = {}) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(EVENT_NAME, {
      detail: {
        context,
        label: String(label || ''),
        at: Date.now(),
      },
    }),
  )
}

export function onPsychSupportTrigger(handler) {
  if (typeof window === 'undefined') return () => {}
  const fn = (e) => handler(e.detail || {})
  window.addEventListener(EVENT_NAME, fn)
  return () => window.removeEventListener(EVENT_NAME, fn)
}
