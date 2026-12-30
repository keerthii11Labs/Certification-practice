export const base = import.meta.env.BASE_URL
export const logoUrl =
  document.querySelector('meta[name=embedded-logo]')?.getAttribute('content') || base + 'logo.png'
