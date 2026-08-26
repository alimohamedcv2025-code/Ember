import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AppShellFrame, RouteLoader } from './AppShellFrame'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { CreateIncidentModal } from '@/components/incidents/CreateIncidentModal'
import { useHotkey } from '@/hooks/useHotkey'

export default function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    setDrawerOpen(false)
  }, [location.pathname])

  useHotkey('k', () => setPaletteOpen((o) => !o), { meta: true })

  return (
    <AppShellFrame
      sidebar={(chrome) => (
        <>
          <Sidebar chrome={chrome} />
          <AnimatePresence>
            {drawerOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <motion.div
                  className="absolute inset-0 bg-stone-950/45"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  onClick={() => setDrawerOpen(false)}
                  aria-hidden
                />
                <motion.div
                  initial={{ x: -280 }}
                  animate={{ x: 0 }}
                  exit={{ x: -300 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                >
                  <Sidebar onCloseMobile={() => setDrawerOpen(false)} />
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </>
      )}
      topbar={(chrome) => (
        <>
          <Topbar onOpenMobileNav={() => setDrawerOpen(true)} onOpenPalette={() => setPaletteOpen(true)} />
          {/* chrome.collapsed consumed by sidebar; keep reference for lint-free composition */}
          <span hidden>{String(chrome.collapsed)}</span>
        </>
      )}
    >
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <CreateIncidentModal />
      <Suspense fallback={<RouteLoader />}>
        <Outlet />
      </Suspense>
    </AppShellFrame>
  )
}

// Suspense boundary is applied per-route in App.tsx; re-export for convenience.
export { RouteLoader }
