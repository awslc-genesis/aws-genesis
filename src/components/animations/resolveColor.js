// Canvas and WebGL need concrete colours. Resolve a CSS token against the
// component rather than copying a second palette into the animation code.
export function resolveColor(styles, value) {
  const token = /^var\((--[\w-]+)\)$/.exec(value)
  return token ? styles.getPropertyValue(token[1]).trim() : value
}
