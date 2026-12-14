import { describe, expect, it } from 'vitest'
import { systems } from './systems.ts'

const names = [
  'Twitter',
  'Facebook',
  'YouTube',
  'Google Drive',
  'WhatsApp',
  'Web search',
  'Coding agent',
  'Support agent',
]

function system(name: string) {
  const found = systems.find((entry) => entry.name === name)
  if (!found) throw new Error(`missing ${name}`)
  return found
}

describe('catalog', () => {
  it('lists exactly the eight systems, with one shared feed pattern', () => {
    expect(systems.map((entry) => entry.name)).toEqual(names)
    const twitter = system('Twitter')
    const facebook = system('Facebook')
    expect(facebook.patternId).toBe(twitter.patternId)
    const otherIds = systems
      .filter((entry) => entry.patternId !== twitter.patternId)
      .map((entry) => entry.patternId)
    expect(new Set(otherIds).size).toBe(6)
    expect(otherIds).toHaveLength(6)
  })

  it('draws YouTube as an upload store, workers, and a segment store', () => {
    const youtube = system('YouTube')
    expect(youtube.alwaysDrawn.map((node) => node.label)).toEqual([
      'Client',
      'App tier',
      'Metadata store',
      'Raw upload store',
      'Transcode workers',
      'Segment store',
    ])
    expect(youtube.primaryStoreId).toBe('segment-store')
    expect(youtube.optional.map((node) => node.id)).not.toContain('transcode-workers')
  })

  it('opens Twitter with no checks and Facebook with the ranker', () => {
    const twitter = system('Twitter')
    const facebook = system('Facebook')
    expect(twitter.openingChecks).toEqual([])
    expect(facebook.openingChecks).toEqual(['ranker'])
    expect(facebook.optional.map((node) => node.id)).toContain('ranker')
  })

  it('pins Twitter defaults, including bytes per write and replication', () => {
    expect(system('Twitter').defaults).toMatchObject({
      dailyUsers: 150_000_000,
      requestsPerUserPerDay: 2,
      writeShare: 1,
      bytesPerWrite: 100_000,
      retentionDays: 1_825,
      peakFactor: 2,
      qpsPerBox: 10_000,
      coresPerBox: 4,
      replication: 3,
    })
    expect(system('Facebook').defaults).toEqual(system('Twitter').defaults)
  })

  it('gives every other preset a caption, a primary store, and finite positive defaults', () => {
    for (const entry of systems.filter((item) => item.name !== 'Twitter')) {
      expect(entry.caption.length).toBeGreaterThan(0)
      const primary = entry.alwaysDrawn.find((node) => node.id === entry.primaryStoreId)
      expect(primary?.label.length).toBeGreaterThan(0)
      expect(entry.defaults.bytesPerRead).toBeGreaterThan(0)
      expect(entry.defaults.bytesPerWrite).toBeGreaterThan(0)
      expect(entry.defaults.retentionDays).toBeGreaterThan(0)
      expect(entry.defaults.writeShare).toBeGreaterThan(0)
      expect(entry.defaults.writeShare).toBeLessThanOrEqual(1)
      expect(entry.defaults.peakFactor).toBeGreaterThan(0)
      expect(Number.isFinite(entry.defaults.dailyUsers)).toBe(true)
      expect(Number.isFinite(entry.defaults.requestsPerUserPerDay)).toBe(true)
      expect(Number.isFinite(entry.defaults.qpsPerBox)).toBe(true)
      expect(Number.isFinite(entry.defaults.coresPerBox)).toBe(true)
      expect(Number.isFinite(entry.defaults.replication)).toBe(true)
    }
  })

  it('draws a model provider for the agents and does not call one', () => {
    for (const name of ['Coding agent', 'Support agent']) {
      const entry = system(name)
      expect(entry.alwaysDrawn.map((node) => node.id)).toContain('model-provider')
      const text = JSON.stringify(entry)
      expect(text).not.toMatch(/https?:/i)
      expect(text).not.toMatch(/fetch\s*\(/)
      expect(text).not.toMatch(/openai|anthropic/i)
    }
  })
})
