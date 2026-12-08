import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from './App.jsx'
import './index.css'
import { resolveFaceLang } from './lib/_lang.js'
import { onIdentityChange, identityAccountEpoch } from './lib/_identity-change'

// ── Sync theme-color meta with CSS --color-bg ──
;(() => {
  function sync() {
    try {
      const style = getComputedStyle(document.documentElement)
      let raw = style.getPropertyValue('--color-bg').trim()
      if (!raw) raw = style.getPropertyValue('--color-primary').trim()
      if (raw) {
        const rgb = raw.split(/\s+/).map(Number)
        if (rgb.length === 3 && rgb.every((n) => !Number.isNaN(n))) {
          const hex = '#' + rgb.map((n) => n.toString(16).padStart(2, '0')).join('')
          const meta = document.querySelector('meta[name="theme-color"]')
          if (meta) meta.setAttribute('content', hex)
        }
      }
    } catch {
      /* ignore */
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(sync))
  } else {
    requestAnimationFrame(sync)
  }
})()

// ── iOS keyboard fix: track visualViewport so #root stays within visible area ──
;(() => {
  const vv = window.visualViewport
  const root = document.getElementById('root')
  if (!vv || !root) return

  const doc = document.documentElement

  const sync = () => {
    const kbH = Math.max(0, Math.round(window.innerHeight - vv.height))
    doc.style.setProperty('--keyboard-height', kbH + 'px')
    doc.style.setProperty('--visual-height', vv.height + 'px')

    if (vv.offsetTop === 0 && vv.height >= window.innerHeight - 1) {
      root.style.height = ''
    } else {
      root.style.height = vv.height + 'px'
    }
  }

  vv.addEventListener('resize', sync)
  vv.addEventListener('scroll', sync)

  const pin = () => {
    if (window.scrollY !== 0) window.scrollTo(0, 0)
    if (document.documentElement.scrollTop !== 0) document.documentElement.scrollTop = 0
    if (document.body.scrollTop !== 0) document.body.scrollTop = 0
  }
  window.addEventListener('scroll', pin, { passive: false })

  document.addEventListener(
    'touchend',
    (e) => {
      const el = e.target
      const dominated =
        el.tagName === 'TEXTAREA' ||
        (el.tagName === 'INPUT' && /^(text|search|url|email|password|number|tel)$/.test(el.type))
      if (!dominated || document.activeElement === el) return
      e.preventDefault()
      el.focus({ preventScroll: true })
    },
    false,
  )

  sync()
})()

// Suppress the browser's native PWA install prompt so our custom in-app install flow handles it
window.addEventListener('beforeinstallprompt', (e) => e.preventDefault())

// Register Service Worker via vite-plugin-pwa
try {
  const isNative = !!window.Capacitor?.isNativePlatform?.()
  if (!isNative && 'serviceWorker' in navigator) {
    registerSW({ immediate: true })
  }
} catch {
  /* ignore in restricted contexts */
}

const SHELL_WORDS = {
  en: { wrong: 'Something went wrong', reload: 'Reload', details: 'Details' },
  ar: { wrong: 'حدث خطأ ما', reload: 'إعادة التحميل', details: 'التفاصيل' },
  pt: { wrong: 'Algo deu errado', reload: 'Recarregar', details: 'Detalhes' },
  es: { wrong: 'Algo salió mal', reload: 'Recargar', details: 'Detalles' },
}
const shellWords = (lang) => SHELL_WORDS[lang] || SHELL_WORDS.ar

class ErrorBoundary extends React.Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      const lang = resolveFaceLang()
      const words = shellWords(lang)
      return (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="min-h-dvh p-6 flex flex-col items-center justify-center text-center bg-zinc-50 text-zinc-900"
        >
          <h2 className="mb-2 text-lg font-bold">{words.wrong}</h2>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2.5 text-sm font-semibold rounded-xl bg-zinc-900 text-white cursor-pointer"
          >
            {words.reload}
          </button>
          <details className="mt-6 max-w-md w-full text-xs text-zinc-500">
            <summary className="cursor-pointer">{words.details}</summary>
            <pre
              dir="ltr"
              className="whitespace-pre-wrap break-words text-left text-xs text-zinc-600 bg-zinc-100 p-3 rounded-lg border border-zinc-200 mt-2"
            >
              {this.state.error.message}
            </pre>
          </details>
        </div>
      )
    }
    return this.props.children
  }
}

function AccountBoundary({ children }) {
  const [k, setK] = React.useState(identityAccountEpoch)
  React.useEffect(() => {
    const off = onIdentityChange(({ accountEpoch }) => {
      setTimeout(() => setK(accountEpoch), 0)
    })
    setK(identityAccountEpoch())
    return off
  }, [])
  return <React.Fragment key={k}>{children}</React.Fragment>
}

const rootEl = document.getElementById('root')
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <ErrorBoundary>
        <AccountBoundary>
          <App />
        </AccountBoundary>
      </ErrorBoundary>
    </React.StrictMode>,
  )
}
