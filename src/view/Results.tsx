import type { Estimate, EstimateInput } from '../sizing/estimate.ts'

const quantityFormat = new Intl.NumberFormat('en-US', {
  maximumSignificantDigits: 8,
  useGrouping: true,
})

function formatQuantity(value: number): string {
  if (value === 0) return '0'
  return quantityFormat.format(value)
}

const labels = [
  'Read rate',
  'Write rate',
  'Average QPS',
  'Peak QPS',
  'Server count',
  'Cores',
  'Logical storage',
  'Replicated storage',
  'Peak ingress',
  'Peak egress',
] as const

function values(input: EstimateInput, estimate: Estimate): string[] {
  const hasServers = estimate.servers !== undefined && estimate.cores !== undefined
  const servers = hasServers
    ? estimate.peakQps === 0
      ? '0, because peak QPS is 0'
      : `ceil(${formatQuantity(estimate.peakQps)} / ${formatQuantity(input.qpsPerBox)}) = ${estimate.servers}`
    : 'no estimate'
  const cores = hasServers
    ? `${estimate.servers} × ${formatQuantity(input.coresPerBox)} = ${estimate.cores} cores. This is an assumption, not a measured CPU profile.`
    : 'no estimate'
  const logical = `${formatQuantity(estimate.writesPerDay)} × ${formatQuantity(input.bytesPerWrite)} / 10^12 × ${formatQuantity(input.retentionDays)} = ${formatQuantity(estimate.logicalTb)} TB`
  return [
    `${formatQuantity(estimate.readsPerDay)} / 86,400 = ${formatQuantity(estimate.readRatePerSecond)} reads/s`,
    `${formatQuantity(estimate.writesPerDay)} / 86,400 = ${formatQuantity(estimate.writeRatePerSecond)} writes/s`,
    `${formatQuantity(estimate.readRatePerSecond)} + ${formatQuantity(estimate.writeRatePerSecond)} = ${formatQuantity(estimate.averageQps)} QPS`,
    `${formatQuantity(estimate.averageQps)} × ${formatQuantity(input.peakFactor)} = ${formatQuantity(estimate.peakQps)} QPS`,
    servers,
    cores,
    estimate.logicalTb === 54_750 ? `${logical} ≈ 55 PB` : logical,
    `${formatQuantity(estimate.logicalTb)} × ${formatQuantity(input.replication)} = ${formatQuantity(estimate.replicatedTb)} TB`,
    `${formatQuantity(estimate.writeRatePerSecond)} × ${formatQuantity(input.peakFactor)} × ${formatQuantity(input.bytesPerWrite)} = ${formatQuantity(estimate.peakIngressBytesPerSecond)} bytes/s`,
    `${formatQuantity(estimate.readRatePerSecond)} × ${formatQuantity(input.peakFactor)} × ${formatQuantity(input.bytesPerRead)} = ${formatQuantity(estimate.peakEgressBytesPerSecond)} bytes/s`,
  ]
}

export function Results({
  input,
  estimate,
}: {
  input: EstimateInput | null
  estimate: Estimate | null
}) {
  const filled = input && estimate ? values(input, estimate) : null
  const lines = labels.map((label, index) => [label, filled ? filled[index] : '—'] as const)
  return (
    <section aria-label="Results">
      {lines.map(([label, value]) => (
        <p key={label}>{`${label}: ${value}`}</p>
      ))}
    </section>
  )
}
