import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { build } from 'vite'

// Use Vite's production asset names and environment for the static pages, too.
// Keep the renderer outside dist so only the client and public HTML are served.
await build({
  logLevel: 'warn',
  build: {
    ssr: 'scripts/render-pages.jsx',
    outDir: 'dist-ssr',
    copyPublicDir: false,
    target: 'node22',
    rolldownOptions: { output: { codeSplitting: false, entryFileNames: 'render.mjs' } },
  },
})

const { render, paths, SITE_URL, ALLOW_INDEXING } = await import('../dist-ssr/render.mjs')
const dist = new URL('../dist/', import.meta.url)
const template = await readFile(new URL('index.html', dist), 'utf8')
const headSlot = '<meta data-seo-default name="robots" content="noindex" />'
const rootSlot = '<div id="root"></div>'
if (!template.includes(headSlot) || !template.includes(rootSlot)) throw new Error('Missing static page template slots')
if (new URL(SITE_URL).origin !== SITE_URL) throw new Error('VITE_SITE_URL must be a site origin')
if (new Set(paths).size !== paths.length) throw new Error('Duplicate public page')

for (const path of [...paths, '/404']) {
  if (path !== '/' && !/^([/][a-z0-9-]+)+$/.test(path)) throw new Error(`Invalid public path: ${path}`)
  const markup = render(path)
  const head = markup.match(/<head>(.*?)<\/head>/s)?.[1]
  const body = markup.match(/<body>(.*)<\/body>/s)?.[1]
  const missing = path === '/404'
  if (!head || !body || !body.includes('<main') ||
      head.includes('content="noindex"') !== (missing || !ALLOW_INDEXING) ||
      (!missing && !head.includes(`rel="canonical" href="${SITE_URL}${path}"`))) {
    throw new Error(`Invalid rendered page: ${path}`)
  }

  // Preserve Vite's client scripts, styles, and the shared icons. Mark only
  // the page metadata for replacement by React when the route is interactive.
  const tags = head.replace(/<(title|meta|link)\b/g, '<$1 data-seo-default')
  const html = template.replace(headSlot, () => tags).replace(rootSlot, () => `<div id="root">${body}</div>`)
  const target = new URL(path === '/' ? 'index.html' : `${path.slice(1)}.html`, dist)
  await mkdir(new URL('.', target), { recursive: true })
  await writeFile(target, html)
}

const urls = paths.map(path => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')
await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`)
// Crawlers must be able to read noindex on previews.
await writeFile(new URL('robots.txt', dist), `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`)
console.log(`Generated ${paths.length} pages for ${SITE_URL} (indexing ${ALLOW_INDEXING ? 'on' : 'off'}) and a 404 page`)
