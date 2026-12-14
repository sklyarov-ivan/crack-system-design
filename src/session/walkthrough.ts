import { systems } from '../catalog/systems.ts'

export type ScaleMode = 'daily' | 'monthly'

export type SessionField =
  | 'dailyUsers'
  | 'monthlyUsers'
  | 'dailyActiveFraction'
  | 'requestsPerUserPerDay'
  | 'writeShare'
  | 'bytesPerRead'
  | 'bytesPerWrite'
  | 'retentionDays'
  | 'peakFactor'
  | 'qpsPerBox'
  | 'coresPerBox'
  | 'replication'

export type Session = {
  systemId: string | null
  checks: readonly string[]
  mode: ScaleMode
  dailyUsers: number | null
  monthlyUsers: number | null
  dailyActiveFraction: number | null
  requestsPerUserPerDay: number | null
  writeShare: number | null
  bytesPerRead: number | null
  bytesPerWrite: number | null
  retentionDays: number | null
  peakFactor: number | null
  qpsPerBox: number | null
  coresPerBox: number | null
  replication: number | null
}

export const resetOnSystemChange = [
  'writeShare',
  'bytesPerRead',
  'bytesPerWrite',
  'retentionDays',
] as const satisfies readonly SessionField[]

const emptyFields: Record<SessionField, null> = {
  dailyUsers: null,
  monthlyUsers: null,
  dailyActiveFraction: null,
  requestsPerUserPerDay: null,
  writeShare: null,
  bytesPerRead: null,
  bytesPerWrite: null,
  retentionDays: null,
  peakFactor: null,
  qpsPerBox: null,
  coresPerBox: null,
  replication: null,
}

export function initialSession(): Session {
  return { systemId: null, checks: [], mode: 'daily', ...emptyFields }
}

export function selectSystem(session: Session, systemId: string): Session {
  if (session.systemId === systemId) return session
  const preset = systems.find((entry) => entry.id === systemId)
  if (!preset) return session
  const first = session.systemId === null
  const next: Session = {
    ...session,
    systemId: preset.id,
    checks: [...preset.openingChecks],
  }
  if (first) return { ...next, ...preset.defaults }
  for (const field of resetOnSystemChange) next[field] = preset.defaults[field]
  return next
}

export function toggleCheck(session: Session, requirementId: string): Session {
  const preset = systems.find((entry) => entry.id === session.systemId)
  if (!preset?.optional.some((node) => node.id === requirementId)) return session
  const checks = session.checks.includes(requirementId)
    ? session.checks.filter((id) => id !== requirementId)
    : [...session.checks, requirementId]
  return { ...session, checks }
}

function accepted(field: SessionField, value: number | null): number | null {
  if (value === null || !Number.isFinite(value)) return null
  if (field === 'peakFactor') return value > 0 ? value : null
  if (field === 'replication' || field === 'coresPerBox') return value >= 1 ? value : null
  if (field === 'dailyUsers' || field === 'monthlyUsers' || field === 'requestsPerUserPerDay') {
    return value >= 0 ? value : null
  }
  if (field === 'dailyActiveFraction') return value > 0 && value <= 1 ? value : null
  if (field === 'writeShare') return value >= 0 && value <= 1 ? value : null
  return value
}

function withDailyFromMonthly(session: Session): Session {
  if (session.mode !== 'monthly') return session
  if (session.monthlyUsers === null || session.dailyActiveFraction === null) return session
  return { ...session, dailyUsers: session.monthlyUsers * session.dailyActiveFraction }
}

export function setField(session: Session, field: SessionField, value: number | null): Session {
  const next = withDailyFromMonthly({ ...session, [field]: accepted(field, value) })
  if (next[field] === session[field] && next.dailyUsers === session.dailyUsers) return session
  return next
}

export function setMode(session: Session, mode: ScaleMode): Session {
  if (mode === session.mode) return session
  if (mode === 'daily') {
    if (session.monthlyUsers !== null && session.dailyActiveFraction !== null) {
      return {
        ...session,
        mode,
        dailyUsers: session.monthlyUsers * session.dailyActiveFraction,
      }
    }
    return { ...session, mode }
  }
  if (session.monthlyUsers !== null && session.dailyActiveFraction !== null) {
    return {
      ...session,
      mode,
      dailyUsers: session.monthlyUsers * session.dailyActiveFraction,
    }
  }
  return { ...session, mode }
}
