import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Incident, Integration, Notification, Service, Severity, TimelineKind } from '@/types'
import {
  INCIDENTS,
  INTEGRATIONS,
  NOTIFICATIONS,
  ROTATIONS,
  SERVICES,
  WORKSPACE_NAME,
} from '@/lib/mock-data'
import { sleep } from '@/lib/utils'

const STORAGE_KEY = 'ember-data-v1'

interface PersistedState {
  services: Pick<Service, 'id' | 'order' | 'status'>[]
  incidents: Incident[]
  notifications: Notification[]
  integrations: Integration[]
  rotations: typeof ROTATIONS
  workspaceName: string
}

interface CreateIncidentInput {
  title: string
  severity: Severity
  serviceIds: string[]
  impact?: string
}

export interface DataContextValue {
  services: Service[]
  incidents: Incident[]
  activeIncidents: Incident[]
  notifications: Notification[]
  unreadCount: number
  integrations: Integration[]
  rotations: typeof ROTATIONS
  workspaceName: string
  getIncident: (id: string) => Incident | undefined
  getService: (id: string) => Service | undefined
  reorderServices: (ids: string[]) => void
  toggleMaintenance: (serviceId: string) => void
  addService: (input: { name: string; description: string; monitorType: Service['monitorType']; ownerTeam: string }) => void
  createIncident: (input: CreateIncidentInput) => Promise<Incident>
  acknowledgeIncident: (incidentId: string) => void
  addIncidentUpdate: (incidentId: string, message: string, kind: 'update' | 'note') => void
  setIncidentStatus: (incidentId: string, status: Incident['status']) => void
  resolveIncident: (incidentId: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  toggleIntegration: (id: string) => Promise<boolean>
  reorderEscalation: (ids: string[]) => void
  setWorkspaceName: (name: string) => void
  createOpen: boolean
  setCreateOpen: (open: boolean) => void
}

const DataContext = createContext<DataContextValue | null>(null)

function loadState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {}
  } catch {
    return {}
  }
}

let evSeq = 10_000
const CURRENT_USER_ID = 'm1'

const byStartedDesc = (a: Incident, b: Incident): number =>
  new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()

const SEV_RANK: Record<Severity, number> = { sev1: 0, sev2: 1, sev3: 2, sev4: 3 }

export function DataProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadState, [])

  const [services, setServices] = useState<Service[]>(() => {
    const overrides = new Map(initial.services?.map((s) => [s.id, s]) ?? [])
    if (overrides.size === 0) return [...SERVICES].sort((a, b) => a.order - b.order)
    const merged = SERVICES.map((s) => {
      const o = overrides.get(s.id)
      return o ? { ...s, order: o.order, status: o.status } : s
    })
    return merged.sort((a, b) => a.order - b.order)
  })

  const [incidents, setIncidents] = useState<Incident[]>(() =>
    [...(initial.incidents ?? INCIDENTS)].sort(byStartedDesc),
  )
  const [notifications, setNotifications] = useState<Notification[]>(
    () => initial.notifications ?? NOTIFICATIONS,
  )
  const [integrations, setIntegrations] = useState<Integration[]>(
    () => initial.integrations ?? INTEGRATIONS,
  )
  const [rotations, setRotations] = useState(() => initial.rotations ?? ROTATIONS)
  const [workspaceName, setWorkspaceName] = useState(initial.workspaceName ?? WORKSPACE_NAME)
  const [createOpen, setCreateOpen] = useState(false)

  useEffect(() => {
    const state: PersistedState = {
      services: services.map((s) => ({ id: s.id, order: s.order, status: s.status })),
      incidents,
      notifications,
      integrations,
      rotations,
      workspaceName,
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* storage full — non-critical */
    }
  }, [services, incidents, notifications, integrations, rotations, workspaceName])

  /* ----------------------------- actions ------------------------------ */

  const getIncident = useCallback((id: string) => incidents.find((i) => i.id === id), [incidents])
  const getService = useCallback((id: string) => services.find((s) => s.id === id), [services])

  const reorderServices = useCallback((ids: string[]) => {
    setServices((prev) =>
      ids
        .map((id, idx) => {
          const svc = prev.find((s) => s.id === id)
          return svc ? { ...svc, order: idx } : null
        })
        .filter((s): s is Service => Boolean(s))
        .sort((a, b) => a.order - b.order),
    )
  }, [])

  const toggleMaintenance = useCallback((serviceId: string) => {
    setServices((prev) =>
      prev.map((s) =>
        s.id === serviceId
          ? { ...s, status: s.status === 'maintenance' ? 'operational' : 'maintenance' }
          : s,
      ),
    )
  }, [])

  const addService = useCallback<DataContextValue['addService']>((input) => {
    setServices((prev) => [
      ...prev,
      {
        id: `svc-${Date.now().toString(36)}`,
        name: input.name,
        description: input.description || 'No description provided yet.',
        status: 'operational',
        monitorType: input.monitorType,
        ownerTeam: input.ownerTeam,
        responseTimeMs: Math.round(40 + Math.random() * 200),
        uptime90d: 100,
        history: [],
        order: prev.length,
      },
    ])
  }, [])

  const patchIncident = useCallback((id: string, fn: (i: Incident) => Incident) => {
    setIncidents((prev) => prev.map((i) => (i.id === id ? fn(i) : i)))
  }, [])

  const pushEvent = (
    inc: Incident,
    kind: TimelineKind,
    message: string,
    authorId?: string,
  ): Incident => ({
    ...inc,
    timeline: [
      ...inc.timeline,
      { id: `ev-${++evSeq}`, at: new Date().toISOString(), kind, message, authorId },
    ],
  })

  const createIncident = useCallback<DataContextValue['createIncident']>(
    async (input) => {
      await sleep(850)
      const nowIso = new Date().toISOString()
      const refNum = 2042 + Math.floor(Math.random() * 6)
      const incident: Incident = {
        id: `inc-${refNum}`,
        ref: `INC-${refNum}`,
        title: input.title,
        severity: input.severity,
        status: 'investigating',
        serviceIds: input.serviceIds,
        impact: input.impact || '',
        startedAt: nowIso,
        commanderId: CURRENT_USER_ID,
        subscriberIds: [CURRENT_USER_ID],
        updatesCount: 0,
        timeline: [
          { id: `ev-${++evSeq}`, at: nowIso, kind: 'detection', message: 'Manually opened from the Ember console.' },
        ],
      }
      setIncidents((prev) => [incident, ...prev])
      return incident
    },
    [],
  )

  const acknowledgeIncident = useCallback(
    (incidentId: string) => {
      patchIncident(incidentId, (inc) =>
        inc.status !== 'investigating'
          ? inc
          : pushEvent(inc, 'acknowledgement', 'Acknowledged and took over as incident commander.', CURRENT_USER_ID),
      )
    },
    [patchIncident],
  )

  const addIncidentUpdate = useCallback(
    (incidentId: string, message: string, kind: 'update' | 'note') => {
      patchIncident(incidentId, (inc) => {
        const withEvent = pushEvent(inc, kind, message, CURRENT_USER_ID)
        return {
          ...withEvent,
          updatesCount: withEvent.updatesCount + 1,
          subscriberIds: withEvent.subscriberIds.includes(CURRENT_USER_ID)
            ? withEvent.subscriberIds
            : [...withEvent.subscriberIds, CURRENT_USER_ID],
        }
      })
    },
    [patchIncident],
  )

  const setIncidentStatus = useCallback(
    (incidentId: string, status: Incident['status']) => {
      patchIncident(incidentId, (inc) =>
        pushEvent({ ...inc, status }, 'update', `Status changed to ${status}.`, CURRENT_USER_ID),
      )
    },
    [patchIncident],
  )

  const resolveIncident = useCallback(
    (incidentId: string) => {
      patchIncident(incidentId, (inc) =>
        pushEvent(
          { ...inc, status: 'resolved', resolvedAt: new Date().toISOString() },
          'resolution',
          'Incident resolved. Postmortem scheduled within 48 hours.',
          CURRENT_USER_ID,
        ),
      )
    },
    [patchIncident],
  )

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const toggleIntegration = useCallback<DataContextValue['toggleIntegration']>(
    async (id) => {
      const target = integrations.find((i) => i.id === id)
      if (!target) return false
      await sleep(target.connected ? 400 : 950)
      let ok = true
      setIntegrations((prev) =>
        prev.map((i) => {
          if (i.id !== id) return i
          if (!i.connected && i.name === 'Opsgenie') ok = false
          return { ...i, connected: !i.connected }
        }),
      )
      return ok
    },
    [integrations],
  )

  const reorderEscalation = useCallback((ids: string[]) => {
    setRotations((prev) => ({ ...prev, escalation: ids }))
  }, [])

  const activeIncidents = useMemo(
    () =>
      incidents
        .filter((i) => i.status !== 'resolved')
        .sort(
          (a, b) =>
            SEV_RANK[a.severity] - SEV_RANK[b.severity] || byStartedDesc(a, b),
        ),
    [incidents],
  )

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications])

  const value = useMemo<DataContextValue>(
    () => ({
      services,
      incidents,
      activeIncidents,
      notifications,
      unreadCount,
      integrations,
      rotations,
      workspaceName,
      getIncident,
      getService,
      reorderServices,
      toggleMaintenance,
      addService,
      createIncident,
      acknowledgeIncident,
      addIncidentUpdate,
      setIncidentStatus,
      resolveIncident,
      markNotificationRead,
      markAllNotificationsRead,
      toggleIntegration,
      reorderEscalation,
      setWorkspaceName,
      createOpen,
      setCreateOpen,
    }),
    [
      services, incidents, activeIncidents, notifications, unreadCount, integrations, rotations,
      workspaceName, getIncident, getService, reorderServices, toggleMaintenance, addService,
      createIncident, acknowledgeIncident, addIncidentUpdate, setIncidentStatus, resolveIncident,
      markNotificationRead, markAllNotificationsRead, toggleIntegration, reorderEscalation, createOpen,
    ],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
