import { describe, expect, it } from 'vitest'
import { estimate } from './estimate.ts'

const ae1 = {
  dailyUsers: 150_000_000,
  requestsPerUserPerDay: 2,
  writeShare: 1,
  bytesPerRead: 10_000,
  bytesPerWrite: 100_000,
  retentionDays: 1_825,
  replication: 1,
  peakFactor: 2,
  qpsPerBox: 10_000,
  coresPerBox: 4,
}

describe('estimate', () => {
  it('returns 54,750 TB and one server for the pinned write-only inputs', () => {
    const result = estimate(ae1)
    expect(result.logicalTb).toBe(54_750)
    expect(result.replicatedTb).toBe(54_750)
    expect(result.logicalTb).not.toBe(55)
    expect(result.logicalTb).not.toBe(3_500)
    expect(result.writeRatePerSecond).toBe(300_000_000 / 86_400)
    expect(result.readRatePerSecond).toBe(0)
    expect(result.averageQps).toBe(result.writeRatePerSecond)
    expect(result.peakQps).toBe(result.writeRatePerSecond * 2)
    expect(result.servers).toBe(1)
    expect(result.cores).toBe(1 * ae1.coresPerBox)
  })

  it('keeps storage at 54,750 TB and sizes 36 servers when reads dominate', () => {
    const result = estimate({
      ...ae1,
      requestsPerUserPerDay: 102,
      writeShare: 2 / 102,
    })
    expect(result.writesPerDay / ae1.dailyUsers).toBe(2)
    expect(result.readsPerDay / ae1.dailyUsers).toBe(100)
    expect(result.logicalTb).toBe(54_750)
    expect(result.replicatedTb).toBe(54_750)
    expect(result.servers).toBe(36)
  })

  it('applies replication once', () => {
    const result = estimate({ ...ae1, replication: 3 })
    expect(result.logicalTb).toBe(54_750)
    expect(result.replicatedTb).toBe(164_250)
  })

  it('lets the peak factor change peak QPS and servers only', () => {
    const base = estimate(ae1)
    const peaked = estimate({ ...ae1, peakFactor: 3 })
    expect(peaked.averageQps).toBe(base.averageQps)
    expect(peaked.logicalTb).toBe(base.logicalTb)
    expect(peaked.replicatedTb).toBe(base.replicatedTb)
    expect(peaked.peakQps).toBe(base.averageQps * 3)
    expect(peaked.servers).toBe(2)
    expect(base.servers).toBe(1)
  })

  it('returns one server on an exact fit and two servers one request per second over', () => {
    const fitted = {
      dailyUsers: 864_000_000,
      requestsPerUserPerDay: 1,
      writeShare: 1,
      bytesPerRead: 1,
      bytesPerWrite: 1,
      retentionDays: 1,
      replication: 1,
      peakFactor: 1,
      qpsPerBox: 10_000,
      coresPerBox: 2,
    }
    expect(estimate(fitted).peakQps).toBe(10_000)
    expect(estimate(fitted).servers).toBe(1)
    expect(estimate({ ...fitted, dailyUsers: 864_086_400 }).peakQps).toBe(10_001)
    expect(estimate({ ...fitted, dailyUsers: 864_086_400 }).servers).toBe(2)
  })

  it('returns zero on every line when daily users are zero', () => {
    const result = estimate({ ...ae1, dailyUsers: 0 })
    expect(result.readRatePerSecond).toBe(0)
    expect(result.writeRatePerSecond).toBe(0)
    expect(result.averageQps).toBe(0)
    expect(result.peakQps).toBe(0)
    expect(result.logicalTb).toBe(0)
    expect(result.replicatedTb).toBe(0)
    expect(result.peakIngressBytesPerSecond).toBe(0)
    expect(result.peakEgressBytesPerSecond).toBe(0)
    expect(result.servers).toBe(0)
    expect(result.cores).toBe(0)
  })

  it('still returns zero servers when daily users and QPS per box are zero', () => {
    const result = estimate({ ...ae1, dailyUsers: 0, qpsPerBox: 0 })
    expect(result.readRatePerSecond).toBe(0)
    expect(result.writeRatePerSecond).toBe(0)
    expect(result.averageQps).toBe(0)
    expect(result.peakQps).toBe(0)
    expect(result.logicalTb).toBe(0)
    expect(result.replicatedTb).toBe(0)
    expect(result.peakIngressBytesPerSecond).toBe(0)
    expect(result.peakEgressBytesPerSecond).toBe(0)
    expect(result.servers).toBe(0)
    expect(result.cores).toBe(0)
  })

  it('omits servers and cores when peak is positive and QPS per box is 0', () => {
    const result = estimate({ ...ae1, qpsPerBox: 0 })
    expect(result.peakQps).toBeGreaterThan(0)
    expect(result.writeRatePerSecond).toBe(300_000_000 / 86_400)
    expect(result.logicalTb).toBe(54_750)
    expect(result.replicatedTb).toBe(54_750)
    expect(result.peakIngressBytesPerSecond).toBeGreaterThan(0)
    expect(result).not.toHaveProperty('servers')
    expect(result).not.toHaveProperty('cores')
  })

  it('sums reads and writes into QPS and sizes storage from writes alone', () => {
    const result = estimate({
      dailyUsers: 86_400,
      requestsPerUserPerDay: 2,
      writeShare: 0.5,
      bytesPerRead: 1,
      bytesPerWrite: 1_000_000_000_000,
      retentionDays: 1,
      replication: 1,
      peakFactor: 2,
      qpsPerBox: 3,
      coresPerBox: 4,
    })
    expect(result.readRatePerSecond).toBe(1)
    expect(result.writeRatePerSecond).toBe(1)
    expect(result.averageQps).toBe(2)
    expect(result.peakQps).toBe(4)
    expect(result.servers).toBe(2)
    expect(result.logicalTb).toBe(86_400)
    expect(result.replicatedTb).toBe(86_400)
  })
})
