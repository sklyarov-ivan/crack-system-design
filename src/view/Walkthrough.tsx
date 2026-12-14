import { useState } from 'react'
import { patterns, systems } from '../catalog/systems.ts'
import type { Session, SessionField } from '../session/walkthrough.ts'
import {
  initialSession,
  selectSystem,
  setField,
  setMode,
  toggleCheck,
} from '../session/walkthrough.ts'
import { estimate, type EstimateInput } from '../sizing/estimate.ts'
import { Diagram } from './Diagram.tsx'
import { Results } from './Results.tsx'
import { Tradeoffs } from './Tradeoffs.tsx'

function parseScale(text: string, allowFraction: boolean): number | null {
  const trimmed = text.trim()
  if (trimmed === '') return null
  if (allowFraction && trimmed.includes('/')) {
    const [numerator, denominator, extra] = trimmed.split('/')
    if (extra !== undefined || numerator === '' || denominator === '') return null
    const num = Number(numerator)
    const den = Number(denominator)
    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null
    return num / den
  }
  const value = Number(trimmed)
  return Number.isFinite(value) ? value : null
}

function NumberField({
  label,
  value,
  allowFraction = false,
  onValue,
}: {
  label: string
  value: number | null
  allowFraction?: boolean
  onValue: (value: number | null) => void
}) {
  const [text, setText] = useState(value === null ? '' : String(value))
  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <input
        className="rounded border border-slate-300 px-2 py-1"
        value={text}
        onChange={(event) => {
          const next = event.target.value
          setText(next)
          onValue(parseScale(next, allowFraction))
        }}
      />
    </label>
  )
}

function toEstimateInput(session: Session): EstimateInput | null {
  if (
    session.mode === 'monthly' &&
    (session.monthlyUsers === null || session.dailyActiveFraction === null)
  ) {
    return null
  }
  const {
    dailyUsers,
    requestsPerUserPerDay,
    writeShare,
    bytesPerRead,
    bytesPerWrite,
    retentionDays,
    peakFactor,
    qpsPerBox,
    coresPerBox,
    replication,
  } = session
  if (
    dailyUsers === null ||
    requestsPerUserPerDay === null ||
    writeShare === null ||
    bytesPerRead === null ||
    bytesPerWrite === null ||
    retentionDays === null ||
    peakFactor === null ||
    qpsPerBox === null ||
    coresPerBox === null ||
    replication === null
  ) {
    return null
  }
  return {
    dailyUsers,
    requestsPerUserPerDay,
    writeShare,
    bytesPerRead,
    bytesPerWrite,
    retentionDays,
    peakFactor,
    qpsPerBox,
    coresPerBox,
    replication,
  }
}

const resetFields = new Set<SessionField>([
  'writeShare',
  'bytesPerRead',
  'bytesPerWrite',
  'retentionDays',
])

export function Walkthrough() {
  const [session, setSession] = useState(initialSession)
  const preset = systems.find((entry) => entry.id === session.systemId)
  const pattern = patterns.find((entry) => entry.id === preset?.patternId)
  const input = preset ? toEstimateInput(session) : null
  const result = input ? estimate(input) : null
  const servers = result && result.servers !== undefined ? result.servers : undefined

  function edit(field: SessionField, allowFraction = false) {
    return (
      <NumberField
        key={resetFields.has(field) ? `${session.systemId}-${field}` : field}
        label={fieldLabel[field]}
        value={session[field]}
        allowFraction={allowFraction}
        onValue={(value) => setSession((current) => setField(current, field, value))}
      />
    )
  }

  return (
    <main aria-label="Walkthrough" className="mx-auto max-w-5xl p-6 text-slate-900">
      <h1 className="text-2xl font-semibold">System design walkthrough</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Pick a known product, check what it must do, and enter how big it is.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {systems.map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={session.systemId === entry.id}
            className="rounded border border-slate-300 px-3 py-1 aria-pressed:bg-slate-900 aria-pressed:text-white"
            onClick={() => setSession((current) => selectSystem(current, entry.id))}
          >
            {entry.name}
          </button>
        ))}
      </div>
      {preset && pattern && (
        <div className="mt-6 grid gap-6">
          <fieldset className="flex flex-wrap gap-4">
            <legend className="text-sm font-medium">Requirements</legend>
            {preset.optional.map((node) => (
              <label key={node.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={session.checks.includes(node.id)}
                  onChange={() => setSession((current) => toggleCheck(current, node.id))}
                />
                {node.label}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={session.mode === 'daily'}
              className="rounded border border-slate-300 px-3 py-1 aria-pressed:bg-slate-900 aria-pressed:text-white"
              onClick={() => setSession((current) => setMode(current, 'daily'))}
            >
              Daily
            </button>
            <button
              type="button"
              aria-pressed={session.mode === 'monthly'}
              className="rounded border border-slate-300 px-3 py-1 aria-pressed:bg-slate-900 aria-pressed:text-white"
              onClick={() => setSession((current) => setMode(current, 'monthly'))}
            >
              Monthly
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {session.mode === 'daily' ? (
              edit('dailyUsers')
            ) : (
              <>
                {edit('monthlyUsers')}
                {edit('dailyActiveFraction')}
              </>
            )}
            {edit('requestsPerUserPerDay')}
            {edit('writeShare', true)}
            {edit('bytesPerRead')}
            {edit('bytesPerWrite')}
            {edit('retentionDays')}
            {edit('peakFactor')}
            {edit('qpsPerBox')}
            {edit('coresPerBox')}
            {edit('replication')}
          </div>
          <Results input={input} estimate={result} />
          <Diagram
            alwaysDrawn={preset.alwaysDrawn}
            optional={preset.optional}
            checks={session.checks}
            primaryStoreId={preset.primaryStoreId}
            servingTierId={preset.servingTierId}
            servers={servers}
          />
          <Tradeoffs tradeoff={pattern.tradeoff} caption={preset.caption} />
        </div>
      )}
    </main>
  )
}

const fieldLabel: Record<SessionField, string> = {
  dailyUsers: 'Daily users',
  monthlyUsers: 'Monthly users',
  dailyActiveFraction: 'Daily active fraction',
  requestsPerUserPerDay: 'Requests per user per day',
  writeShare: 'Write share',
  bytesPerRead: 'Bytes per read',
  bytesPerWrite: 'Bytes per write',
  retentionDays: 'Retention days',
  peakFactor: 'Peak factor',
  qpsPerBox: 'QPS per box',
  coresPerBox: 'Cores per box',
  replication: 'Replication',
}
