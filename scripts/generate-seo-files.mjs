// Writes public/robots.txt and public/sitemap.xml before each build (npm "prebuild").
// Both depend on VITE_SITE_URL, so they're generated rather than committed.
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { loadEnv, runnerImport } from 'vite'

import { EVENTS } from '../src/features/events/data/events.js'
import { siteUrlFrom } from '../src/config/seo.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const publicDir = new URL('../public/', import.meta.url)

// Same .env files and Vercel variables the build reads.
const siteUrl = siteUrlFrom(loadEnv('production', root, 'VITE_'))

// The team data imports portraits, so load it through Vite, as the tests do.
const config = { resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } } }
const { module: { departments } } = await runnerImport('./src/features/team/data/departments.js', config)

const paths = [
  '/',
  '/about',
  '/team',
  ...departments.map(department => `/team/${department.slug}`),
  '/events',
  ...EVENTS.map(event => `/events/${event.slug}`),
  '/resources',
  '/contact',
  '/join',
]

const escapeXml = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const urls = paths.map(path => `  <url><loc>${escapeXml(`${siteUrl}${path}`)}</loc></url>`).join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`

// Allow everything: the noindex meta tag, not robots.txt, keeps the site out of search until launch.
const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`

await writeFile(new URL('sitemap.xml', publicDir), sitemap)
await writeFile(new URL('robots.txt', publicDir), robots)
console.log(`SEO files: ${paths.length} URLs for ${siteUrl}`)
