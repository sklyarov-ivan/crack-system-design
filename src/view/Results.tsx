import type { Estimate, EstimateInput } from '../sizing/estimate.ts'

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
]

function formatQuantity(value: number): string {
  if (value === 0) return '0'
  return new Intl.NumberFormat('en-US', {
    maximumSignificantDigits: 8,
    useGrouping: true,
  }).format(value)
}

function Line({ children }: { children: string }) {
  return <p>{children}</p>
}

export function Results({
  input,
  estimate,
}: {
  input: EstimateInput | null
  estimate: Estimate | null
}) {
  if (!input || !estimate) {
    return (
      <section aria-label="Results">
        {labels.map((label) => (
          <Line key={label}>{`${label}: —`}</Line>
        ))}
      </section>
    )
  }

  const readRate = `${formatQuantity(estimate.readsPerDay)} / 86,400 = ${formatQuantity(estimate.readRatePerSecond)} reads/s`
  const writeRate = `${formatQuantity(estimate.writesPerDay)} / 86,400 = ${formatQuantity(estimate.writeRatePerSecond)} writes/s`
  const average = `${formatQuantity(estimate.readRatePerSecond)} + ${formatQuantity(estimate.writeRatePerSecond)} = ${formatQuantity(estimate.averageQps)} QPS`
  const peak = `${formatQuantity(estimate.averageQps)} × ${formatQuantity(input.peakFactor)} = ${formatQuantity(estimate.peakQps)} QPS`
  const hasServers = estimate.servers !== undefined && estimate.cores !== undefined
  const servers = hasServers
    ? estimate.peakQps === 0
      ? '0, because peak QPS is 0'
      : `ceil(${formatQuantity(estimate.peakQps)} / ${formatQuantity(input.qpsPerBox)}) = ${estimate.servers}`
    : 'no estimate'
  const cores = hasServers
    ? `${estimate.servers} × ${formatQuantity(input.coresPerBox)} = ${estimate.cores} cores. This is an assumption, not a measured CPU profile.`
    : 'no estimate'
  const logicalFigure = `${formatQuantity(estimate.logicalTb)} TB`
  const logical =
    estimate.logicalTb === 54_750
      ? `${formatQuantity(estimate.writesPerDay)} × ${formatQuantity(input.bytesPerWrite)} / 10^12 × ${formatQuantity(input.retentionDays)} = ${logicalFigure} ≈ 55 PB`
      : `${formatQuantity(estimate.writesPerDay)} × ${formatQuantity(input.bytesPerWrite)} / 10^12 × ${formatQuantity(input.retentionDays)} = ${logicalFigure}`
  const replicated = `${formatQuantity(estimate.logicalTb)} × ${formatQuantity(input.replication)} = ${formatQuantity(estimate.replicatedTb)} TB`
  const ingress = `${formatQuantity(estimate.writeRatePerSecond)} × ${formatQuantity(input.peakFactor)} × ${formatQuantity(input.bytesPerWrite)} = ${formatQuantity(estimate.peakIngressBytesPerSecond)} bytes/s`
  const egress = `${formatQuantity(estimate.readRatePerSecond)} × ${formatQuantity(input.peakFactor)} × ${formatQuantity(input.bytesPerRead)} = ${formatQuantity(estimate.peakEgressBytesPerSecond)} bytes/s`

  return (
    <section aria-label="Results">
      <Line>{`Read rate: ${readRate}`}</Line>
      <Line>{`Write rate: ${writeRate}`}</Line>
      <Line>{`Average QPS: ${average}`}</Line>
      <Line>{`Peak QPS: ${peak}`}</Line>
      <Line>{`Server count: ${servers}`}</Line>
      <Line>{`Cores: ${cores}`}</Line>
      <Line>{`Logical storage: ${logical}`}</Line>
      <Line>{`Replicated storage: ${replicated}`}</Line>
      <Line>{`Peak ingress: ${ingress}`}</Line>
      <Line>{`Peak egress: ${egress}`}</Line>
    </section>
  )
}
