import { useEffect, useState } from 'react'
import { push } from '../lib/push'

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [pushCanInstall, setPushCanInstall] = useState(() =>
    Boolean(push.canInstall && push.canInstall()),
  )
  const [isInstalled, setIsInstalled] = useState(false)
  const [isIOS, setIsIOS] = useState(false)

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true
    setIsInstalled(!!isStandalone)

    const ua = (window.navigator?.userAgent || '').toLowerCase()
    const ios =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator?.platform === 'MacIntel' && (window.navigator?.maxTouchPoints || 0) > 1)
    setIsIOS(ios)

    const unsubPush = push.onCanInstall
      ? push.onCanInstall((ready) => setPushCanInstall(!!ready))
      : () => {}

    const onBeforeInstall = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    const onInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      setPushCanInstall(false)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      unsubPush()
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const install = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setIsInstalled(true)
        setDeferredPrompt(null)
        setPushCanInstall(false)
        return true
      }
      return false
    }
    if (push.canInstall && push.canInstall()) {
      const res = await push.promptInstall()
      if (res === 'accepted') {
        setIsInstalled(true)
        setPushCanInstall(false)
        return true
      }
    }
    return false
  }

  return {
    isInstallable: Boolean(deferredPrompt || pushCanInstall),
    isInstalled,
    isIOS,
    install,
  }
}
