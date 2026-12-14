import type { Pattern, ScaleDefaults, SystemPreset } from './types.ts'

const feedDefaults: ScaleDefaults = {
  dailyUsers: 150_000_000,
  requestsPerUserPerDay: 2,
  writeShare: 1,
  bytesPerRead: 10_000,
  bytesPerWrite: 100_000,
  retentionDays: 1_825,
  peakFactor: 2,
  qpsPerBox: 10_000,
  coresPerBox: 4,
  replication: 3,
}

export const patterns: readonly Pattern[] = [
  {
    id: 'feed',
    tradeoff:
      'Hybrid fan-out writes a timeline per follower and reads that timeline back.',
  },
  {
    id: 'media',
    tradeoff:
      'The raw upload store takes the file. Workers split it into playable segments and write those to the segment store.',
  },
  {
    id: 'object-sync',
    tradeoff:
      'The app records names and sharing in the metadata store. Block servers split each file, and the block store holds those blocks.',
  },
  {
    id: 'chat',
    tradeoff:
      'Each message is appended to the conversation log, and a copy waits in the offline inbox until the connection tier can deliver it.',
  },
  {
    id: 'search',
    tradeoff:
      'A query reads the index, and an indexer writes new documents into that index.',
  },
  {
    id: 'coding-agent',
    tradeoff:
      'The gateway runs a loop that calls a model provider, and the tool sandbox reads and writes the workspace.',
  },
  {
    id: 'support-agent',
    tradeoff:
      'The gateway runs a loop that calls a model provider, reads the retrieval index, and writes the conversation store.',
  },
]

export const systems: readonly SystemPreset[] = [
  {
    id: 'twitter',
    name: 'Twitter',
    patternId: 'feed',
    caption:
      'A request is a tweet write or a timeline read, and the storage numbers are the timeline store.',
    servingTierId: 'app-tier',
    primaryStoreId: 'timeline-store',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'app-tier', label: 'App tier' },
      { id: 'post-store', label: 'Post store' },
      { id: 'fan-out-worker', label: 'Fan-out worker' },
      { id: 'timeline-store', label: 'Timeline store' },
    ],
    optional: [
      { id: 'media-store', label: 'Media store' },
      { id: 'cache', label: 'Cache' },
    ],
    openingChecks: [],
    defaults: feedDefaults,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    patternId: 'feed',
    caption:
      'A request is a post write or a feed read, and the storage numbers are the timeline store.',
    servingTierId: 'app-tier',
    primaryStoreId: 'timeline-store',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'app-tier', label: 'App tier' },
      { id: 'post-store', label: 'Post store' },
      { id: 'fan-out-worker', label: 'Fan-out worker' },
      { id: 'timeline-store', label: 'Timeline store' },
    ],
    optional: [
      { id: 'ranker', label: 'Ranker' },
      { id: 'media-store', label: 'Media store' },
      { id: 'cache', label: 'Cache' },
    ],
    openingChecks: ['ranker'],
    defaults: feedDefaults,
  },
  {
    id: 'youtube',
    name: 'YouTube',
    patternId: 'media',
    caption:
      'A request is a video upload or a playback read, and the storage numbers are the segment store.',
    servingTierId: 'app-tier',
    primaryStoreId: 'segment-store',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'app-tier', label: 'App tier' },
      { id: 'metadata-store', label: 'Metadata store' },
      { id: 'raw-upload-store', label: 'Raw upload store' },
      { id: 'transcode-workers', label: 'Transcode workers' },
      { id: 'segment-store', label: 'Segment store' },
    ],
    optional: [
      { id: 'cdn', label: 'CDN' },
      { id: 'metadata-cache', label: 'Metadata cache' },
    ],
    openingChecks: [],
    defaults: {
      dailyUsers: 50_000_000,
      requestsPerUserPerDay: 10,
      writeShare: 0.01,
      bytesPerRead: 1_000_000,
      bytesPerWrite: 50_000_000,
      retentionDays: 1_825,
      peakFactor: 2,
      qpsPerBox: 1_000,
      coresPerBox: 8,
      replication: 3,
    },
  },
  {
    id: 'google-drive',
    name: 'Google Drive',
    patternId: 'object-sync',
    caption:
      'A request is a file write or a file read, and the storage numbers are the block store.',
    servingTierId: 'app-tier',
    primaryStoreId: 'block-store',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'app-tier', label: 'App tier' },
      { id: 'metadata-store', label: 'Metadata store' },
      { id: 'block-servers', label: 'Block servers' },
      { id: 'block-store', label: 'Block store' },
    ],
    optional: [
      { id: 'sync-notifier', label: 'Sync notifier' },
      { id: 'sharing', label: 'Sharing' },
    ],
    openingChecks: [],
    defaults: {
      dailyUsers: 10_000_000,
      requestsPerUserPerDay: 20,
      writeShare: 0.2,
      bytesPerRead: 200_000,
      bytesPerWrite: 200_000,
      retentionDays: 1_825,
      peakFactor: 2,
      qpsPerBox: 5_000,
      coresPerBox: 4,
      replication: 3,
    },
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    patternId: 'chat',
    caption:
      'A request is a message send or a history read, and the storage numbers are the conversation log.',
    servingTierId: 'connection-tier',
    primaryStoreId: 'conversation-log',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'connection-tier', label: 'Connection tier' },
      { id: 'offline-inbox', label: 'Offline inbox' },
      { id: 'conversation-log', label: 'Conversation log' },
    ],
    optional: [
      { id: 'media-store', label: 'Media store' },
      { id: 'presence', label: 'Presence' },
    ],
    openingChecks: [],
    defaults: {
      dailyUsers: 100_000_000,
      requestsPerUserPerDay: 40,
      writeShare: 0.5,
      bytesPerRead: 200,
      bytesPerWrite: 200,
      retentionDays: 365,
      peakFactor: 2,
      qpsPerBox: 20_000,
      coresPerBox: 4,
      replication: 3,
    },
  },
  {
    id: 'web-search',
    name: 'Web search',
    patternId: 'search',
    caption:
      'A request is a query, and the storage numbers are the index.',
    servingTierId: 'query-tier',
    primaryStoreId: 'index',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'query-tier', label: 'Query tier' },
      { id: 'indexer', label: 'Indexer' },
      { id: 'index', label: 'Index' },
    ],
    optional: [{ id: 'document-store', label: 'Document store' }],
    openingChecks: [],
    defaults: {
      dailyUsers: 100_000_000,
      requestsPerUserPerDay: 5,
      writeShare: 0.001,
      bytesPerRead: 2_000,
      bytesPerWrite: 10_000,
      retentionDays: 365,
      peakFactor: 3,
      qpsPerBox: 5_000,
      coresPerBox: 8,
      replication: 2,
    },
  },
  {
    id: 'coding-agent',
    name: 'Coding agent',
    patternId: 'coding-agent',
    caption:
      'A request is one agent turn, and the storage numbers are the workspace.',
    servingTierId: 'gateway',
    primaryStoreId: 'workspace',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'gateway', label: 'Gateway' },
      { id: 'loop', label: 'Loop' },
      { id: 'model-provider', label: 'Model provider' },
      { id: 'tool-sandbox', label: 'Tool sandbox' },
      { id: 'workspace', label: 'Workspace' },
    ],
    optional: [
      { id: 'checkpoint-store', label: 'Checkpoint store' },
      { id: 'human-pause', label: 'Human pause' },
      { id: 'long-job-queue', label: 'Long-job queue' },
    ],
    openingChecks: [],
    defaults: {
      dailyUsers: 100_000,
      requestsPerUserPerDay: 50,
      writeShare: 0.3,
      bytesPerRead: 8_000,
      bytesPerWrite: 4_000,
      retentionDays: 30,
      peakFactor: 2,
      qpsPerBox: 20,
      coresPerBox: 4,
      replication: 2,
    },
  },
  {
    id: 'support-agent',
    name: 'Support agent',
    patternId: 'support-agent',
    caption:
      'A request is one support turn, and the storage numbers are the conversation store.',
    servingTierId: 'gateway',
    primaryStoreId: 'conversation-store',
    alwaysDrawn: [
      { id: 'client', label: 'Client' },
      { id: 'gateway', label: 'Gateway' },
      { id: 'loop', label: 'Loop' },
      { id: 'model-provider', label: 'Model provider' },
      { id: 'retrieval-index', label: 'Retrieval index' },
      { id: 'conversation-store', label: 'Conversation store' },
    ],
    optional: [
      { id: 'ticket-queue', label: 'Ticket queue' },
      { id: 'human-pause', label: 'Human pause' },
    ],
    openingChecks: [],
    defaults: {
      dailyUsers: 1_000_000,
      requestsPerUserPerDay: 10,
      writeShare: 0.4,
      bytesPerRead: 4_000,
      bytesPerWrite: 2_000,
      retentionDays: 365,
      peakFactor: 3,
      qpsPerBox: 50,
      coresPerBox: 4,
      replication: 3,
    },
  },
]
