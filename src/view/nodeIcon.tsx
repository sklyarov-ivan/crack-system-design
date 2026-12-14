import type { ReactNode } from 'react'

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      className="shrink-0 text-slate-500"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  )
}

const icons: Record<string, ReactNode> = {
  client: (
    <>
      <circle cx="8" cy="5" r="2" />
      <path d="M3.5 13.5c.7-2.3 2.4-3.5 4.5-3.5s3.8 1.2 4.5 3.5" />
    </>
  ),
  'load-balancer': (
    <path d="M2 4h4M2 8h4M2 12h4M6 4l4 4-4 4M10 8h4" />
  ),
  'app-tier': (
    <>
      <rect x="3" y="2" width="10" height="4" rx="1" />
      <rect x="3" y="8" width="10" height="4" rx="1" />
      <path d="M5.5 4h.1M5.5 10h.1" />
    </>
  ),
  'post-store': (
    <path d="M4 2h5l3 3v9H4zM9 2v3h3M6 8h4M6 11h3" />
  ),
  'fan-out-worker': <path d="M2 8h4M6 8l3-4M6 8h3M6 8l3 4M9 4h5M9 8h5M9 12h5" />,
  'timeline-store': <path d="M3 4h10M3 8h10M3 12h6" />,
  'media-store': (
    <>
      <rect x="2" y="3" width="12" height="10" rx="1" />
      <circle cx="6" cy="7" r="1" />
      <path d="M2 11l3.5-3 2 2 2.5-2.5L14 11" />
    </>
  ),
  cache: <path d="M2 5l6-3 6 3-6 3zM2 8.5l6 3 6-3M2 12l6 3 6-3" />,
  ranker: <path d="M4 13V8M8 13V3M12 13V6" />,
  'metadata-store': (
    <>
      <ellipse cx="8" cy="4" rx="5" ry="2" />
      <path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2" />
    </>
  ),
  'raw-upload-store': <path d="M8 8V2M5 5l3-3 3 3M3 10h10v4H3z" />,
  'transcode-workers': (
    <>
      <rect x="2" y="3" width="12" height="10" rx="1" />
      <path d="M5 3v10M11 3v10M2 6h3M2 10h3M11 6h3M11 10h3" />
    </>
  ),
  'segment-store': (
    <>
      <rect x="2" y="2" width="5" height="5" />
      <rect x="9" y="2" width="5" height="5" />
      <rect x="2" y="9" width="5" height="5" />
      <rect x="9" y="9" width="5" height="5" />
    </>
  ),
  cdn: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M2 8h12M8 2c1.8 1.8 2.7 3.8 2.7 6S9.8 12.2 8 14c-1.8-1.8-2.7-3.8-2.7-6S6.2 3.8 8 2" />
    </>
  ),
  'metadata-cache': (
    <>
      <ellipse cx="6" cy="4.5" rx="3.5" ry="1.5" />
      <path d="M2.5 4.5v5c0 .8 1.6 1.5 3.5 1.5M9.5 4.5v2.2M12.5 8.5L10 12h2.2L10 14.5" />
    </>
  ),
  'block-servers': (
    <>
      <rect x="2" y="2" width="5" height="5" />
      <rect x="9" y="2" width="5" height="5" />
      <rect x="5.5" y="9" width="5" height="5" />
    </>
  ),
  'block-store': <path d="M8 2l6 3v6l-6 3-6-3V5zM2 5l6 3 6-3M8 8v6" />,
  'sync-notifier': <path d="M13.5 8A5.5 5.5 0 0 1 4 12M2.5 8A5.5 5.5 0 0 1 12 4M11 2.5V5h2.5M5 13.5V11H2.5" />,
  sharing: (
    <>
      <circle cx="4" cy="8" r="1.5" />
      <circle cx="12" cy="4" r="1.5" />
      <circle cx="12" cy="12" r="1.5" />
      <path d="M5.4 7.2L10.5 4.7M5.4 8.8l5.1 2.5" />
    </>
  ),
  'connection-tier': (
    <>
      <path d="M3 10.5a6.5 6.5 0 0 1 10 0M5.2 12.2a3.6 3.6 0 0 1 5.6 0" />
      <circle cx="8" cy="14" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  'offline-inbox': <path d="M2 9l2-6h8l2 6M2 9v4h12V9M2 9h3.2L6 11h4l.8-2H14" />,
  'conversation-log': <path d="M3 2.5h10v7H7.5L4 12.5V9.5H3z" />,
  presence: (
    <>
      <circle cx="6" cy="5" r="2" />
      <path d="M2 13c.5-2.2 2-3.2 4-3.2" />
      <circle cx="12" cy="11.5" r="2" />
    </>
  ),
  'query-tier': (
    <>
      <circle cx="7" cy="7" r="4" />
      <path d="M10 10l3.5 3.5" />
    </>
  ),
  indexer: <path d="M3 4h6M3 8h6M3 12h4M11 11.5l1.5-1.5 1.2 1.2-1.5 1.5z" />,
  index: <path d="M2 3.5c2-1 4-1 6 0v9c-2-1-4-1-6 0zM14 3.5c-2-1-4-1-6 0v9c2-1 4-1 6 0z" />,
  'document-store': <path d="M4 2h5l2 2v7H4zM6 13h7V5" />,
  gateway: <path d="M3 14V7a5 5 0 0 1 10 0v7M8 14V9" />,
  loop: <path d="M12.5 6.5A4.5 4.5 0 1 0 13 10M13 3.5V7H9.5" />,
  'model-provider': (
    <>
      <rect x="5" y="5" width="6" height="6" rx="1" />
      <path d="M7 2v3M11 2v3M7 11v3M11 11v3M2 6h3M2 10h3M11 6h3M11 10h3" />
    </>
  ),
  'tool-sandbox': (
    <>
      <rect x="2" y="3" width="12" height="10" rx="1" />
      <path d="M4.5 7l2 1.5-2 1.5M8.5 11h3" />
    </>
  ),
  workspace: <path d="M2 5.5V13h12V6.5H8L7 4.5H2z" />,
  'checkpoint-store': <path d="M4 14V2M4 3h7l-1.6 2.2L11 7.5H4" />,
  'human-pause': (
    <>
      <circle cx="8" cy="4" r="2" />
      <path d="M4.5 14c.4-2.2 1.7-3.2 3.5-3.2s3.1 1 3.5 3.2M6.5 9.5v3.5M9.5 9.5v3.5" />
    </>
  ),
  'long-job-queue': (
    <>
      <path d="M2 4h7M2 7.5h7M2 11h4" />
      <circle cx="12" cy="11" r="2.5" />
      <path d="M12 9.8V11l.8.6" />
    </>
  ),
  'retrieval-index': (
    <>
      <path d="M2 3.5h6M2 6.5h4" />
      <circle cx="10" cy="10" r="2.5" />
      <path d="M12 12l2 2" />
    </>
  ),
  'ticket-queue': <path d="M2 5h12v2.2a1.6 1.6 0 0 0 0 2.6V12H2V9.8a1.6 1.6 0 0 0 0-2.6z" />,
  'conversation-store': (
    <path d="M2 2.5h8v5H6L4 10V7.5H2zM6 7h8v4.5h-2V14l-2-2.5H6z" />
  ),
}

export function NodeIcon({ id }: { id: string }) {
  return <Glyph>{icons[id] ?? <rect x="3" y="3" width="10" height="10" rx="1" />}</Glyph>
}
