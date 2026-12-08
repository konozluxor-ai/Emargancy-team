const NOT_SAVED_YET = new Set(['unavailable', 'aborted', 'TIMEOUT', 'NETWORK'])

export function notSavedYet(code) {
  return NOT_SAVED_YET.has(code)
}
