export type EstimateInput = {
  dailyUsers: number
  requestsPerUserPerDay: number
  writeShare: number
  bytesPerRead: number
  bytesPerWrite: number
  retentionDays: number
  peakFactor: number
  qpsPerBox: number
  coresPerBox: number
  replication: number
}

export type Estimate = {
  writesPerDay: number
  readsPerDay: number
  readRatePerSecond: number
  writeRatePerSecond: number
  averageQps: number
  peakQps: number
  logicalTb: number
  replicatedTb: number
  peakIngressBytesPerSecond: number
  peakEgressBytesPerSecond: number
  servers?: number
  cores?: number
}

const secondsPerDay = 86_400

export function estimate(input: EstimateInput): Estimate {
  const writesPerDay = input.dailyUsers * input.requestsPerUserPerDay * input.writeShare
  const readsPerDay = input.dailyUsers * input.requestsPerUserPerDay * (1 - input.writeShare)
  const writeRatePerSecond = writesPerDay / secondsPerDay
  const readRatePerSecond = readsPerDay / secondsPerDay
  const averageQps = readRatePerSecond + writeRatePerSecond
  const peakQps = averageQps * input.peakFactor
  const logicalTb = (writesPerDay * input.bytesPerWrite) / 1e12 * input.retentionDays
  const result: Estimate = {
    writesPerDay,
    readsPerDay,
    readRatePerSecond,
    writeRatePerSecond,
    averageQps,
    peakQps,
    logicalTb,
    replicatedTb: logicalTb * input.replication,
    peakIngressBytesPerSecond: writeRatePerSecond * input.peakFactor * input.bytesPerWrite,
    peakEgressBytesPerSecond: readRatePerSecond * input.peakFactor * input.bytesPerRead,
  }
  if (peakQps === 0) {
    result.servers = 0
    result.cores = 0
  } else if (input.qpsPerBox > 0) {
    result.servers = Math.ceil(peakQps / input.qpsPerBox)
    result.cores = result.servers * input.coresPerBox
  }
  return result
}
