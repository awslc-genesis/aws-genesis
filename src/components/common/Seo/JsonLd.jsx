/**
 * Structured data for search engines. The JSON is a plain text child, and `<`
 * is escaped so a value can never close the script tag early.
 *
 * @param {object} props
 * @param {object} props.data A schema.org object, e.g. { '@type': 'Organization', … }.
 */
export default function JsonLd({ data }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')
  return <script type="application/ld+json">{json}</script>
}
