export type PatternId =
  | 'feed'
  | 'media'
  | 'object-sync'
  | 'chat'
  | 'search'
  | 'coding-agent'
  | 'support-agent'

export type ScaleDefaults = {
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

export type CatalogNode = {
  id: string
  label: string
}

export type SystemPreset = {
  id: string
  name: string
  patternId: PatternId
  caption: string
  servingTierId: string
  primaryStoreId: string
  alwaysDrawn: readonly CatalogNode[]
  optional: readonly CatalogNode[]
  openingChecks: readonly string[]
  defaults: ScaleDefaults
}

export type Pattern = {
  id: PatternId
  tradeoff: string
}
