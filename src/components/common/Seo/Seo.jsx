import { absoluteUrl, ALLOW_INDEXING, DEFAULT_DESCRIPTION, DEFAULT_OG_IMAGE, SITE_NAME } from '@/config/seo'

/**
 * Page title, description, canonical link and social preview tags. React 19
 * moves them into <head> and removes them when the page unmounts.
 *
 * @param {object} props
 * @param {string} props.title Full page title, e.g. "Events · AWS Learning Club - Genesis".
 * @param {string} [props.description] Defaults to the site description.
 * @param {string} [props.path] Path of the page, e.g. "/events", for the canonical and og:url. Omit on error pages.
 * @param {{ url: string, width?: number, height?: number }} [props.image] Absolute preview image.
 * @param {boolean} [props.noindex] Keep this page out of search results.
 */
export default function Seo({ title, description = DEFAULT_DESCRIPTION, path, image = DEFAULT_OG_IMAGE, noindex = false }) {
  const url = path ? absoluteUrl(path) : null
  const hidden = noindex || !ALLOW_INDEXING

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {url && <link rel="canonical" href={url} />}
      {hidden && <meta name="robots" content="noindex" />}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content="website" />
      {url && <meta property="og:url" content={url} />}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image.url} />
      {image.width > 0 && <meta property="og:image:width" content={String(image.width)} />}
      {image.height > 0 && <meta property="og:image:height" content={String(image.height)} />}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image.url} />
    </>
  )
}
