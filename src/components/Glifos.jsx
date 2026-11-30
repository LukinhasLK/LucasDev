// Ícones de interface pequenos (traço, herdam a cor do texto). Todos aria-hidden.
const base = { 'aria-hidden': true, focusable: 'false', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' }

export const Seta = () => (
  <svg viewBox="0 0 16 16" {...base} strokeWidth="2">
    <path d="M5 11 11 5M6 5h5v5" />
  </svg>
)
export const SetaBaixo = () => (
  <svg viewBox="0 0 16 16" {...base} strokeWidth="2">
    <path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" />
  </svg>
)
export const Trocar = ({ espessura = 1.6 }) => (
  <svg viewBox="0 0 16 16" {...base} strokeWidth={espessura}>
    <path d="M2 8a6 6 0 0 1 10.2-4.3M14 8a6 6 0 0 1-10.2 4.3" />
    <path d="M12.6 1.2v2.9H9.7M3.4 14.8v-2.9h2.9" />
  </svg>
)
export const CopiarIcone = () => (
  <svg viewBox="0 0 16 16" {...base} strokeWidth="1.5">
    <rect x="5" y="5" width="9" height="9" rx="2" />
    <path d="M11 3.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h.5" />
  </svg>
)
export const Check = () => (
  <svg viewBox="0 0 16 16" {...base} strokeWidth="2.2">
    <path d="m3 8.5 3.2 3L13 4.5" />
  </svg>
)
export const Envelope = () => (
  <svg viewBox="0 0 20 20" {...base} strokeWidth="1.8">
    <rect x="2" y="4" width="16" height="12" rx="2.5" />
    <path d="m3 6 7 5 7-5" />
  </svg>
)
export const Documento = () => (
  <svg viewBox="0 0 20 20" {...base} strokeWidth="1.8">
    <path d="M5 2h7l4 4v12H5z" />
    <path d="M12 2v4h4M8 11h5M8 14h5" />
  </svg>
)
export const Mais = () => (
  <svg viewBox="0 0 20 20" {...base} strokeWidth="2">
    <path d="M10 3v14M3 10h14" />
  </svg>
)
export const LinkedIn = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
)
