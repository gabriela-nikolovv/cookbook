export const site = {
  name: 'Cookbook',
  tagline: 'by Gabi',
  heroAlt: 'A bright kitchen with bread, pasta and vegetables on the left of the counter, and cakes and pastries on the right.',
}

const srcSet = (name: string, widths: number[]) =>
  widths.map((width) => `${import.meta.env.BASE_URL}images/${name}-${width}.webp ${width}w`).join(', ')

/** Landing photos in public/images: 16:9 for wide screens, 9:16 for phones. */
export const heroPhotos = {
  wide: srcSet('hero', [1600, 2560, 3840]),
  phone: srcSet('hero-phone', [828, 1440]),
  fallback: `${import.meta.env.BASE_URL}images/hero-1600.webp`,
}
