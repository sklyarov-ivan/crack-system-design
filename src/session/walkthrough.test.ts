import { describe, expect, it } from 'vitest'
import { systems } from '../catalog/systems.ts'
import {
  initialSession,
  selectSystem,
  setField,
  setMode,
  toggleCheck,
} from './walkthrough.ts'

const youtube = systems.find((entry) => entry.id === 'youtube')
if (!youtube) throw new Error('missing YouTube')

describe('walkthrough session', () => {
  it('starts with no system selected', () => {
    expect(initialSession().systemId).toBeNull()
    expect(initialSession().checks).toEqual([])
  })

  it('selecting Twitter sets the pinned defaults and leaves checks empty', () => {
    const session = selectSystem(initialSession(), 'twitter')
    expect(session.systemId).toBe('twitter')
    expect(session.checks).toEqual([])
    expect(session.dailyUsers).toBe(150_000_000)
    expect(session.requestsPerUserPerDay).toBe(2)
    expect(session.writeShare).toBe(1)
    expect(session.bytesPerWrite).toBe(100_000)
    expect(session.retentionDays).toBe(1_825)
    expect(session.peakFactor).toBe(2)
    expect(session.qpsPerBox).toBe(10_000)
    expect(session.coresPerBox).toBe(4)
    expect(session.replication).toBe(3)
  })

  it('selecting Facebook checks the ranker and uses the shared feed numbers', () => {
    const session = selectSystem(initialSession(), 'facebook')
    expect(session.checks).toEqual(['ranker'])
    expect(session.dailyUsers).toBe(150_000_000)
    expect(session.requestsPerUserPerDay).toBe(2)
    expect(session.writeShare).toBe(1)
    expect(session.bytesPerWrite).toBe(100_000)
    expect(session.replication).toBe(3)
  })

  it('keeps a check that belongs to the system and ignores one that does not', () => {
    const checked = toggleCheck(selectSystem(initialSession(), 'twitter'), 'fan-out-worker')
    expect(checked.checks).toEqual(['fan-out-worker'])
    expect(toggleCheck(checked, 'ranker').checks).toEqual(['fan-out-worker'])
  })

  it('keeps shared scale, resets system assumptions, and clears checks', () => {
    let session = selectSystem(initialSession(), 'twitter')
    session = setField(session, 'dailyUsers', 42)
    session = setField(session, 'bytesPerWrite', 7)
    session = setField(session, 'peakFactor', 5)
    session = setField(session, 'qpsPerBox', 100)
    session = setField(session, 'coresPerBox', 8)
    session = setField(session, 'replication', 2)
    session = setField(session, 'requestsPerUserPerDay', 9)
    session = toggleCheck(session, 'cache')
    session = selectSystem(session, 'youtube')
    expect(session.dailyUsers).toBe(42)
    expect(session.peakFactor).toBe(5)
    expect(session.qpsPerBox).toBe(100)
    expect(session.coresPerBox).toBe(8)
    expect(session.replication).toBe(2)
    expect(session.requestsPerUserPerDay).toBe(9)
    expect(session.bytesPerWrite).toBe(youtube.defaults.bytesPerWrite)
    expect(session.bytesPerRead).toBe(youtube.defaults.bytesPerRead)
    expect(session.retentionDays).toBe(youtube.defaults.retentionDays)
    expect(session.writeShare).toBe(youtube.defaults.writeShare)
    expect(session.checks).toEqual([])
  })

  it('clears the ranker on Twitter and checks it again on the way back to Facebook', () => {
    let session = selectSystem(initialSession(), 'facebook')
    session = setField(session, 'dailyUsers', 99)
    session = selectSystem(session, 'twitter')
    expect(session.checks).toEqual([])
    expect(session.dailyUsers).toBe(99)
    session = selectSystem(session, 'facebook')
    expect(session.checks).toEqual(['ranker'])
    expect(session.dailyUsers).toBe(99)
  })

  it('leaves daily users alone while a monthly input is still empty', () => {
    let session = selectSystem(initialSession(), 'twitter')
    session = setMode(session, 'monthly')
    session = setField(session, 'monthlyUsers', 200)
    expect(session.dailyUsers).toBe(150_000_000)
    session = setMode(session, 'daily')
    expect(session.dailyUsers).toBe(150_000_000)
  })

  it('recomputes daily users from both monthly inputs when entering monthly', () => {
    let session = selectSystem(initialSession(), 'twitter')
    session = setMode(session, 'monthly')
    session = setField(session, 'monthlyUsers', 200)
    session = setField(session, 'dailyActiveFraction', 0.25)
    session = setMode(session, 'daily')
    session = setField(session, 'dailyUsers', 7)
    session = setMode(session, 'monthly')
    expect(session.dailyUsers).toBe(50)
  })

  it('keeps typed scale and checks when the same system is selected again', () => {
    let session = selectSystem(initialSession(), 'twitter')
    session = setField(session, 'writeShare', 2 / 102)
    session = setField(session, 'bytesPerWrite', 7)
    session = toggleCheck(session, 'cache')
    const again = selectSystem(session, 'twitter')
    expect(again).toBe(session)
    expect(again.writeShare).toBe(2 / 102)
    expect(again.bytesPerWrite).toBe(7)
    expect(again.checks).toEqual(['cache'])
  })

  it('stores monthly users times the fraction as daily users when switching to daily', () => {
    let session = selectSystem(initialSession(), 'twitter')
    session = setMode(session, 'monthly')
    session = setField(session, 'monthlyUsers', 200)
    session = setField(session, 'dailyActiveFraction', 0.25)
    expect(session.dailyUsers).toBe(50)
    session = setMode(session, 'daily')
    expect(session.mode).toBe('daily')
    expect(session.dailyUsers).toBe(50)
  })

  it('blanks invalid scale and keeps write share at the ends and QPS per box at 0', () => {
    const session = selectSystem(initialSession(), 'twitter')
    expect(setField(session, 'dailyActiveFraction', 0).dailyActiveFraction).toBeNull()
    expect(setField(session, 'dailyActiveFraction', 1.1).dailyActiveFraction).toBeNull()
    expect(setField(session, 'dailyUsers', -1).dailyUsers).toBeNull()
    expect(setField(session, 'peakFactor', 0).peakFactor).toBeNull()
    expect(setField(session, 'replication', 0.5).replication).toBeNull()
    expect(setField(session, 'coresPerBox', 0).coresPerBox).toBeNull()
    expect(setField(session, 'writeShare', -0.1).writeShare).toBeNull()
    expect(setField(session, 'writeShare', 1.1).writeShare).toBeNull()
    expect(setField(session, 'writeShare', 0).writeShare).toBe(0)
    expect(setField(session, 'writeShare', 1).writeShare).toBe(1)
    expect(setField(session, 'qpsPerBox', 0).qpsPerBox).toBe(0)
  })
})
