import type { CatalogNode } from '../catalog/types.ts'

export function Diagram({
  alwaysDrawn,
  optional,
  checks,
  primaryStoreId,
  servingTierId,
  servers,
}: {
  alwaysDrawn: readonly CatalogNode[]
  optional: readonly CatalogNode[]
  checks: readonly string[]
  primaryStoreId: string
  servingTierId: string
  servers: number | undefined
}) {
  const client = alwaysDrawn.find((node) => node.id === 'client')
  const primary = alwaysDrawn.find((node) => node.id === primaryStoreId)
  const middle = alwaysDrawn.filter((node) => node.id !== 'client' && node.id !== primaryStoreId)
  const chosen = optional.filter((node) => checks.includes(node.id))
  const nodes: CatalogNode[] = []
  if (client) nodes.push(client)
  if (servers !== undefined && servers >= 2) nodes.push({ id: 'load-balancer', label: 'Load balancer' })
  for (const node of middle) {
    nodes.push(
      node.id === servingTierId && servers !== undefined
        ? { id: node.id, label: `${node.label} ${servers}` }
        : node,
    )
  }
  nodes.push(...chosen)
  if (primary) nodes.push(primary)

  return (
    <div role="group" aria-label="Diagram" className="flex flex-wrap items-center gap-2">
      {nodes.map((node, index) => (
        <div key={node.id} className="flex items-center gap-2">
          {index > 0 && <span aria-hidden="true">→</span>}
          <div className="rounded border border-slate-300 px-3 py-2">{node.label}</div>
        </div>
      ))}
      {servers === 1 && <p>One box absorbs the peak</p>}
    </div>
  )
}
