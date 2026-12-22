// Site-wide SEO settings. The helpers take an env object so the build tools
// (vite.config.js, scripts/generate-seo-files.mjs) read the same rules in Node.

// Vercel production URL, used until VITE_SITE_URL points at the final domain.
export const PRODUCTION_URL = 'https://aws-genesis.vercel.app'

export const siteUrlFrom = env => (env?.VITE_SITE_URL || PRODUCTION_URL).replace(/\/+$/, '')

// Off unless set to exactly "true", so previews and staging stay out of search results.
export const allowIndexingFrom = env => env?.VITE_ALLOW_INDEXING === 'true'

const env = import.meta.env ?? {}

export const SITE_URL = siteUrlFrom(env)
export const ALLOW_INDEXING = allowIndexingFrom(env)

export const SITE_NAME = 'AWS Learning Club - Genesis'
export const TAGLINE = 'New Beginnings. Endless Possibilities.'
export const HOME_TITLE = SITE_NAME
export const pageTitle = name => `${name} · ${SITE_NAME}`
export const DEFAULT_DESCRIPTION =
  'Join AWS Genesis, the student-led AWS community at Tarlac State University. Learn, build, and explore cloud technologies with future innovators.'

export const DEFAULT_OG_IMAGE = { url: `${SITE_URL}/og-image.png`, width: 1200, height: 630 }
export const LOGO_URL = `${SITE_URL}/logo-512.png`

// The club's official profiles. Home's Organization data lists them as `sameAs`.
// TODO: add Instagram, LinkedIn and others once they're confirmed.
export const SOCIAL_LINKS = ['https://www.facebook.com/AWSLCGenesis']

export const absoluteUrl = path => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`

// schema.org Organization for Home. sameAs is added once SOCIAL_LINKS is filled in.
export const ORGANIZATION = {
  '@type': 'Organization',
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  logo: LOGO_URL,
  description: DEFAULT_DESCRIPTION,
  ...(SOCIAL_LINKS.length > 0 && { sameAs: SOCIAL_LINKS }),
}
