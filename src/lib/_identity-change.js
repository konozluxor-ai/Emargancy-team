let epoch = 0
let accEpoch = 0
const listeners = new Set()

export function identityEpoch() {
  return epoch
}

export function identityAccountEpoch() {
  return accEpoch
}

export function onIdentityChange(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function notifyIdentityChange(accountSwitched = false) {
  epoch += 1
  if (accountSwitched) accEpoch += 1
  listeners.forEach((cb) => {
    try {
      cb({ epoch, accountEpoch: accEpoch })
    } catch {
      /* ignore listener errors */
    }
  })
}
