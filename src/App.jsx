import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { HashRouter, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom'
import {
  Siren,
  Map as MapIcon,
  Users,
  PhoneCall,
  MessageCircle,
  Loader2,
  ShieldAlert,
  ClipboardList,
  Settings as SettingsIcon,
  Radar,
} from 'lucide-react'
import { auth } from './lib/auth'
import { social } from './lib/social'
import { push } from './lib/push'
import { useLiveShared } from './lib/useLive'
import { GROUP, activeMembers, displayNameOf, ensureMyMemberRow } from './teamStore'
import { dirOf, initLang, setLang as persistLang, t } from './i18n'
import LanguageSwitcher from './components/LanguageSwitcher'
import ConnectionBanner from './components/ConnectionBanner'
import SplashScreen from './components/SplashScreen'
import WelcomePage from './pages/WelcomePage'
import PermissionGate from './components/PermissionGate'
import { useKeepAwake } from './hooks/useKeepAwake'
import { useNetworkGuard } from './hooks/useNetworkGuard'
import JoinScreen from './components/JoinScreen'
import SirenOverlay from './components/SirenOverlay'
import CallOverlay from './components/CallOverlay'
import DisasterAlarm from './components/DisasterAlarm'
import PsychSupportModal from './components/PsychSupportModal'
import PWAInstallButton from './components/PWAInstallButton'
import AlertsPage from './pages/AlertsPage'
import AreaCallPage from './pages/AreaCallPage'
import DocumentedAlertPage from './pages/DocumentedAlertPage'
import FirstAidPage from './pages/FirstAidPage'
import PsychSupportPage from './pages/PsychSupportPage'
import FieldTipsPage from './pages/FieldTipsPage'
import MapPage from './pages/MapPage'
import DisasterPage from './pages/DisasterPage'
import CallsPage from './pages/CallsPage'
import DirectCallPage from './pages/DirectCallPage'
import TeamPage from './pages/TeamPage'
import ContactsPage from './pages/ContactsPage'
import MissionsPage from './pages/MissionsPage'
import MissionStatsPage from './pages/MissionStatsPage'
import MissionIdeasPage from './pages/MissionIdeasPage'
import SettingsPage from './pages/SettingsPage'

const NAV = [
  { to: '/alerts', key: 'الاستدعاء', Icon: Siren },
  { to: '/map', key: 'الخريطة', Icon: MapIcon },
  { to: '/disaster', key: 'الكوارث', Icon: Radar },
  { to: '/missions', key: 'المهمات', Icon: ClipboardList },
  { to: '/calls', key: 'المكالمات', Icon: PhoneCall },
  { to: '/contacts', key: 'تواصل', Icon: MessageCircle },
  { to: '/team', key: 'الفريق', Icon: Users },
]

// الشريط العلوي: هوية التطبيق + اختيار اللغة، ظاهر فوق كل الصفحات.
function TopBar({ lang, onPick }) {
  return (
    <header className="shrink-0 w-full bg-black/50 backdrop-blur-xl border-b border-white/10 pt-[env(safe-area-inset-top,0px)]">
      <div className="max-w-full mx-auto px-4 md:px-6 h-12 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
            <ShieldAlert className="w-4 h-4 text-primary" />
          </div>
          <p className="font-display text-sm text-white truncate">{t('فريق الطوارئ')}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <LanguageSwitcher lang={lang} onPick={onPick} />
          <NavLink
            to="/settings"
            aria-label={t('الإعدادات')}
            className={({ isActive }) =>
              `w-9 h-9 rounded-xl border grid place-items-center transition active:scale-95 ${
                isActive
                  ? 'bg-primary/20 border-primary/40 text-primary'
                  : 'bg-white/[0.07] border-white/10 text-gray-200 hover:bg-white/[0.12]'
              }`
            }
          >
            <SettingsIcon className="w-4 h-4" />
          </NavLink>
        </div>
      </div>
    </header>
  )
}

function Shell({ user, initialRole, lang, pickLang, onShowWelcome, onRoleRefresh }) {
  const { data: memberRows } = useLiveShared('members', { limit: 200, order: '-updatedAt' })
  const [role, setRole] = useState(initialRole || null)
  const isOwner = role === 'owner'
  const isManager = role === 'owner' || role === 'admin'
  const { data: contactRows } = useLiveShared('memberContacts', {
    filters: isManager ? {} : { userId: user?.id || '__none__' },
    limit: 200,
    enabled: !!user?.id,
  })
  const location = useLocation()
  // اختيار «التشغيل المستمر» عايش هنا عشان يفضل شغال وانت بتنقّل بين الصفحات.
  const keepAwake = useKeepAwake()

  const resolveManager = useCallback(async () => {
    const nextRole = await social.getMyRole(GROUP).catch(() => null)
    setRole(nextRole)
    if (onRoleRefresh) onRoleRefresh(nextRole)
  }, [user?.id, onRoleRefresh])

  useEffect(() => {
    setRole(initialRole || null)
  }, [initialRole])

  useEffect(() => {
    resolveManager()
  }, [resolveManager])

  useEffect(() => {
    ensureMyMemberRow(user).catch(() => {})
  }, [user])

  const allRows = useMemo(() => {
    const raw = memberRows || []
    const byId = new Map((contactRows || []).map((c) => [c.id, c]))
    return raw.map((m) => {
      const c = byId.get(m.id)
      if (!c) return m
      return {
        ...m,
        email: c.email ?? m.email,
        phone: c.phone ?? m.phone,
        whatsapp: c.whatsapp ?? m.whatsapp,
        birthdate: c.birthdate ?? m.birthdate,
        address: c.address ?? m.address,
      }
    })
  }, [memberRows, contactRows])

  const list = useMemo(() => activeMembers(allRows), [allRows])
  const removedList = useMemo(() => allRows.filter((m) => m && m.removed === true), [allRows])

  const mine = list.find((m) => m.id === user?.id)
  const myName = mine?.name || displayNameOf(user)
  const hideTabBar = location.pathname.startsWith('/call/')

  return (
    <div className="h-full flex flex-col md:flex-row bg-[rgb(var(--color-bg))]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 shrink-0 flex-col border-l border-white/10 bg-black/40 px-4 py-6 gap-1">
        <div className="flex items-center gap-2.5 px-1">
          <div className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/30 grid place-items-center">
            <ShieldAlert className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-display text-base text-white leading-tight">{t('فريق الطوارئ')}</p>
            <p className="text-[10px] text-gray-500">{t('{n} عضو', { n: list.length })}</p>
          </div>
        </div>

        <nav className="mt-6 flex flex-col gap-1">
          {NAV.map(({ to, key, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 h-11 px-3 rounded-2xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-primary/15 text-white border border-primary/25'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {t(key)}
            </NavLink>
          ))}
        </nav>

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `mt-4 flex items-center gap-3 h-11 px-3 rounded-2xl text-sm font-semibold transition ${
              isActive
                ? 'bg-white/[0.09] text-white border border-white/20'
                : 'text-gray-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
            }`
          }
        >
          <SettingsIcon className="w-4 h-4" />
          {t('الإعدادات')}
        </NavLink>

        <div className="mt-auto rounded-2xl bg-white/[0.04] border border-white/10 p-3 flex items-center gap-2.5">
          {mine?.photo ? (
            <img
              src={mine.photo}
              alt={myName}
              className="w-9 h-9 rounded-xl object-cover border border-white/15 shrink-0"
            />
          ) : (
            <span className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 grid place-items-center shrink-0 text-[12px] font-bold text-white">
              {String(myName || '?').trim().charAt(0)}
            </span>
          )}
          <div className="min-w-0">
            <p className="text-[11px] text-gray-300 truncate">{myName}</p>
            <p className="text-[10px] text-gray-600 mt-0.5">
              {isOwner ? t('مسؤول الفريق') : isManager ? t('مساعد المسؤول') : t('عضو')}
            </p>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0">
          <Routes>
            <Route
              path="/alerts"
              element={
                <AlertsPage
                  user={user}
                  members={list}
                  myName={myName}
                  isManager={isManager}
                  keepAwake={keepAwake}
                />
              }
            />
            <Route
              path="/alerts/area"
              element={
                <AreaCallPage
                  user={user}
                  members={list}
                  myName={myName}
                  isManager={isManager}
                />
              }
            />
            <Route
              path="/alerts/document"
              element={
                <DocumentedAlertPage
                  user={user}
                  members={list}
                  myName={myName}
                  isManager={isManager}
                />
              }
            />
            <Route path="/firstaid" element={<FirstAidPage />} />
            <Route path="/firstaid/psych" element={<PsychSupportPage />} />
            <Route path="/tips" element={<FieldTipsPage />} />
            <Route
              path="/map"
              element={<MapPage user={user} members={list} isManager={isManager} />}
            />
            <Route
              path="/disaster"
              element={
                <DisasterPage user={user} myName={myName} members={list} isManager={isManager} />
              }
            />
            <Route
              path="/missions"
              element={<MissionsPage user={user} members={list} myName={myName} isManager={isManager} />}
            />
            <Route path="/missions/stats" element={<MissionStatsPage members={list} />} />
            <Route
              path="/contacts"
              element={
                <ContactsPage
                  user={user}
                  members={list}
                  myName={myName}
                  isManager={isManager}
                />
              }
            />
            <Route
              path="/calls"
              element={<CallsPage user={user} members={list} isManager={isManager} />}
            />
            <Route
              path="/call/:id"
              element={<DirectCallPage user={user} myName={myName} isManager={isManager} />}
            />
            <Route
              path="/team"
              element={
                <TeamPage
                  user={user}
                  members={list}
                  removedMembers={removedList}
                  myName={myName}
                  isManager={isManager}
                  isOwner={isOwner}
                  onManagerChange={resolveManager}
                />
              }
            />
            <Route
              path="/ideas"
              element={
                <MissionIdeasPage
                  user={user}
                  members={list}
                  myName={myName}
                  isManager={isManager}
                />
              }
            />
            <Route
              path="/settings"
              element={
                <SettingsPage
                  user={user}
                  member={mine}
                  isManager={isManager}
                  isOwner={isOwner}
                  lang={lang}
                  onPick={pickLang}
                  keepAwake={keepAwake}
                  onShowWelcome={onShowWelcome}
                />
              }
            />
            <Route path="*" element={<Navigate to="/alerts" replace />} />
          </Routes>
        </div>
      </div>

      {/* Mobile tab bar */}
      {!hideTabBar && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/80 backdrop-blur-xl border-t border-white/10 pb-[env(safe-area-inset-bottom,0px)]">
          <div className="flex items-stretch justify-around px-1 pt-1.5 pb-1.5">
            {NAV.map(({ to, key, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex-1 flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition ${
                    isActive ? 'text-primary' : 'text-gray-500'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="text-[9px] font-semibold truncate w-full text-center">{t(key)}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}

      <SirenOverlay user={user} myName={myName} />
      <CallOverlay user={user} />
      <DisasterAlarm
        user={user}
        fallback={
          typeof mine?.lat === 'number' && typeof mine?.lng === 'number'
            ? { lat: mine.lat, lng: mine.lng }
            : null
        }
      />
      <PsychSupportModal />
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState(auth.getCurrentUser())
  const [authResolved, setAuthResolved] = useState(false)
  const [checking, setChecking] = useState(true)
  const [joined, setJoined] = useState(false)
  const [myRole, setMyRole] = useState(null)
  const [lang, setLangState] = useState(() => initLang())
  const [showWelcome, setShowWelcome] = useState(true)

  const closeWelcome = useCallback(() => {
    setShowWelcome(false)
    try {
      const h = window.location.hash
      if (!h || h === '#' || h === '#/') window.location.hash = '#/alerts'
    } catch {
      /* ignore */
    }
  }, [])
  const openWelcome = useCallback(() => setShowWelcome(true), [])
  const [netTick, setNetTick] = useState(0)
  const firstResolve = useRef(true)

  const { online, flash } = useNetworkGuard({
    onReconnect: useCallback(() => setNetTick((n) => n + 1), []),
  })

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dirOf(lang)
  }, [lang])

  const pickLang = useCallback((code) => {
    persistLang(code)
    setLangState(code)
  }, [])

  useEffect(() => {
    let alive = true
    auth.waitForReady().then(() => {
      if (alive) setAuthResolved(true)
    })
    const unsub = auth.onAuthChange((u) => setUser(u))
    return () => {
      alive = false
      unsub()
    }
  }, [])

  useEffect(() => {
    if (!authResolved || !user?.id || !joined) {
      push.unsubscribe()
      return undefined
    }
    if (push.isSupported && push.isSupported()) {
      push.subscribe().catch(() => {})
    }
    return undefined
  }, [authResolved, user?.id, joined])

  useEffect(() => {
    if (!authResolved) return undefined
    let alive = true
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

    async function readRole() {
      let lastErr = null
      for (let i = 0; i < 3; i += 1) {
        try {
          return { role: await social.getMyRole(GROUP), failed: false }
        } catch (e) {
          lastErr = e
          if (e && e.status) return { role: null, failed: false }
          if (i < 2) await sleep(900 * (i + 1))
        }
      }
      return { role: null, failed: !!lastErr }
    }

    async function resolve() {
      const first = firstResolve.current
      firstResolve.current = false
      if (first) setChecking(true)
      if (!user) {
        if (alive) {
          setMyRole(null)
          setJoined(false)
          setChecking(false)
        }
        return
      }
      if (auth.isAppOwner()) {
        await social.bootstrapOwnerIfUnclaimed().catch(() => false)
      }
      const { role, failed } = await readRole()
      if (alive) {
        if (!failed) {
          setMyRole(role)
          setJoined(!!role)
        }
        setChecking(false)
        firstResolve.current = false
      }
    }
    resolve()
    return () => {
      alive = false
    }
  }, [authResolved, user?.id, user, netTick])

  const handleJoined = useCallback(() => {
    setJoined(true)
    social.getMyRole(GROUP).then((r) => setMyRole(r)).catch(() => {})
  }, [])

  const handleRoleRefresh = useCallback((nextRole) => {
    setMyRole(nextRole || null)
    if (!nextRole) setJoined(false)
  }, [])

  return (
    <HashRouter>
      <div className="h-full flex flex-col bg-[rgb(var(--color-bg))]">
        <SplashScreen />
        {showWelcome ? (
          <WelcomePage lang={lang} onPick={pickLang} onClose={closeWelcome} />
        ) : null}
        <PermissionGate disabled={showWelcome} />
        <TopBar lang={lang} onPick={pickLang} />
        <ConnectionBanner online={online} flash={flash} />
        <div key={lang} className="flex-1 min-h-0">
          {checking ? (
            <div className="h-full app-surface bg-[rgb(var(--color-bg))] grid place-items-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 rounded-3xl bg-primary/15 border border-primary/30 grid place-items-center">
                  <ShieldAlert className="w-8 h-8 text-primary" />
                </div>
                <div className="flex items-center gap-2 text-gray-500 text-xs">
                  <Loader2 className="w-4 h-4 animate-spin" /> {t('جاري التحميل…')}
                </div>
              </div>
            </div>
          ) : !user || !joined ? (
            <JoinScreen user={user} checking={checking} onJoined={handleJoined} />
          ) : (
            <Shell
              user={user}
              initialRole={myRole}
              lang={lang}
              pickLang={pickLang}
              onShowWelcome={openWelcome}
              onRoleRefresh={handleRoleRefresh}
            />
          )}
        </div>
      </div>
    </HashRouter>
  )
}
