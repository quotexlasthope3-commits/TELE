export const tokens = {
  colors: {
    'bg-canvas': '#0B0C0E',
    'bg-surface': '#141517',
    'bg-surface-raised': '#1C1E21',
    'border-subtle': '#26282C',
    'border-default': '#33363A',
    'text-primary': '#EDEDEF',
    'text-secondary': '#A0A3A8',
    'text-muted': '#6B6E73',
    'accent-primary': '#5B8CFF',
    'accent-primary-hover': '#7BA0FF',
    'accent-success': '#3DD68C',
    'accent-warning': '#E8B339',
    'accent-error': '#E85B5B',
    'accent-info': '#4FB3D9',
  },
  typography: {
    fontSans: 'Geist Sans, IBM Plex Sans, system-ui, sans-serif',
    fontMono: 'JetBrains Mono, Berkeley Mono, monospace',
    sizes: {
      display: '56px',
      h1: '32px',
      h2: '20px',
      body: '15px',
      small: '13px',
    },
  },
  spacing: {
    base: '8px',
    panel: '24px',
    dense: '16px',
  },
  radius: {
    button: '6px',
    card: '10px',
    modal: '12px',
    chat: '8px',
  },
  motion: {
    fast: '120ms',
    medium: '200ms',
    slow: '240ms',
  },
} as const;

export type TokenColors = keyof typeof tokens.colors;
