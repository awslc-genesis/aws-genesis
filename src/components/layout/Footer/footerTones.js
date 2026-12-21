// Canvas props use the same palette as the surrounding page.
export const FOOTER_TONES = {
  light: {
    footer: 'bg-sand text-ink',
    label: 'text-ink/55',
    link: 'text-ink/75 hover:text-ink focus-visible:outline-ink',
    meta: 'text-ink/60',
    lede: 'text-ink/65',
    fade: 'from-sand',
    button: 'btn-dark',
    mark: 'var(--footer-light-mark)',
    accent: 'var(--color-ink)',
    cloud: [
      'var(--footer-light-shadow)',
      'var(--footer-light-mid)',
      'var(--footer-light-warm)',
      'var(--footer-light-highlight)',
    ],
  },
  dark: {
    footer: 'bg-ink text-paper',
    label: 'text-paper/55',
    link: 'text-paper/70 hover:text-paper focus-visible:outline-paper',
    meta: 'text-paper/60',
    lede: 'text-paper/65',
    fade: 'from-ink',
    button: 'bg-paper text-ink hover:bg-white focus-visible:!outline-paper',
    mark: 'var(--footer-dark-mark)',
    accent: 'var(--color-paper)',
    cloud: [
      'var(--footer-dark-shadow)',
      'var(--footer-dark-mid)',
      'var(--footer-dark-warm)',
      'var(--footer-dark-highlight)',
    ],
  },
}
