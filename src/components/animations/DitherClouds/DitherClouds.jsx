import { useEffect, useImperativeHandle, useRef } from 'react'
import { resolveColor } from '../resolveColor.js'
import { linkCloudProgram } from './shaders.js'

import './DitherClouds.css'

const INTRO_SECONDS = 1.8
// How long a shockwave lasts, and how many can overlap.
const GUST_SECONDS = 2.4
const GUST_SLOTS = 3
// Clouds move slowly, so 30 frames a second looks the same and costs half.
const FRAME_MS = 1000 / 31

// The compiled stylesheet may shorten a six-digit token, e.g. #fff.
function rgb(styles, color) {
  const value = resolveColor(styles, color)
  if (value === 'white') return [1, 1, 1]
  if (value === 'black') return [0, 0, 0]
  const hex = value.length === 4 ? value.slice(1).replace(/./g, '$&$&') : value.slice(1)
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
}

// Ember sunset, all in one orange hue. Clouds: shadow to lit top.
const SKY = 'var(--color-white)'
const ALL_BANKS = ['far', 'mid', 'front']
const CLOUD = ['var(--cloud-shadow)', 'var(--cloud-mid)', 'var(--cloud-warm)', 'var(--cloud-light)']

/**
 * @param {{
 *   sky?: string,       // one hex color or CSS token
 *   cloud?: string[],   // four hex colors or CSS tokens: shadow to lit top
 *   cellSize?: number,   // dither cell size in CSS pixels
 *   speed?: number,
 *   calm?: boolean,     // soften edge boiling, depth contrast, gusts and pointer push
 *   paused?: boolean,
 *   transparent?: boolean, // draw only the clouds; the sky shows what's behind
 *   banks?: ('far' | 'mid' | 'front')[], // which cloud banks to draw, for
 *     // stacking content between them with a second, transparent instance
 * }} props
 *
 * The ref exposes `disturb(clientX?, clientY?)`: sends a shockwave through the
 * clouds from that point on screen (default: the right side, mid-height).
 */
export default function DitherClouds({
  ref,
  sky = SKY,
  cloud = CLOUD,
  cellSize = 3,
  speed = 1,
  calm = false,
  paused = false,
  transparent = false,
  banks = ALL_BANKS,
}) {
  const containerRef = useRef(null)
  const wakeRef = useRef(null)
  const settings = useRef(null)
  const disturbRef = useRef(null)

  useImperativeHandle(ref, () => ({ disturb: (x, y) => disturbRef.current?.(x, y) }), [])

  useEffect(() => {
    const styles = getComputedStyle(containerRef.current)
    settings.current = {
      sky: rgb(styles, sky),
      cloud: cloud.flatMap(color => rgb(styles, color)),
      cellSize,
      speed,
      calm,
      paused,
      transparent,
      banks: ALL_BANKS.map(name => (banks.includes(name) ? 1 : 0)),
    }
    wakeRef.current?.()
  }, [sky, cloud, cellSize, speed, calm, paused, transparent, banks])

  useEffect(() => {
    const container = containerRef.current
    // A fresh canvas per mount: cleanup drops the WebGL context, and a canvas
    // can't get a new one (React StrictMode mounts twice in development).
    const canvas = document.createElement('canvas')
    canvas.className = 'dither-clouds-canvas'
    canvas.setAttribute('aria-hidden', 'true')
    const gl = canvas.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: true })
    const program = gl && linkCloudProgram(gl)
    if (!program) return undefined
    container.appendChild(canvas)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.useProgram(program)
    const uniform = name => gl.getUniformLocation(program, name)
    const u = {
      size: uniform('uSize'),
      time: uniform('uTime'),
      presence: uniform('uPresence'),
      pointer: uniform('uPointer'),
      sky: uniform('uSky'),
      skyAlpha: uniform('uSkyAlpha'),
      calm: uniform('uCalm'),
      cloud: uniform('uCloud'),
      gusts: uniform('uGusts'),
      banks: uniform('uBanks'),
    }
    const gusts = []
    const gustData = new Float32Array(GUST_SLOTS * 4)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0, inside: false }
    const state = { clock: 0, intro: reduce ? 1 : 0, touch: 0, x: 0, y: 0 }
    let raf = 0
    let last = 0
    let visible = true
    let cssCell = 1

    const render = () => {
      const eased = 1 - (1 - state.intro) ** 3
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u.size, canvas.width, canvas.height)
      gl.uniform1f(u.time, state.clock)
      gl.uniform1f(u.presence, eased)
      gl.uniform3f(u.pointer, state.x / cssCell, state.y / cssCell, state.touch)
      gl.uniform3fv(u.sky, settings.current.sky)
      gl.uniform1f(u.skyAlpha, settings.current.transparent ? 0 : 1)
      gl.uniform1f(u.calm, settings.current.calm ? 1 : 0)
      gl.uniform3fv(u.cloud, settings.current.cloud)
      gl.uniform3fv(u.banks, settings.current.banks)
      gustData.fill(0)
      gusts.forEach((g, i) => gustData.set([g.x / cssCell, g.y / cssCell, g.age, g.strength], i * 4))
      gl.uniform4fv(u.gusts, gustData)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const frame = now => {
      raf = 0
      const { paused: stopped, speed: rate } = settings.current
      if (!visible || document.hidden || stopped) {
        last = 0
        return
      }
      if (last && now - last < FRAME_MS) {
        raf = requestAnimationFrame(frame)
        return
      }
      const dt = last ? Math.min(0.1, (now - last) / 1000) : FRAME_MS / 1000
      last = now
      state.clock += dt * rate
      state.intro = Math.min(1, state.intro + dt / INTRO_SECONDS)
      for (let i = gusts.length - 1; i >= 0; i--) {
        gusts[i].age += dt
        if (gusts[i].age > GUST_SECONDS) gusts.splice(i, 1)
      }
      if (pointer.inside && state.touch < 0.01) {
        state.x = pointer.x
        state.y = pointer.y
      }
      const follow = 1 - Math.exp(-dt * 7)
      state.x += (pointer.x - state.x) * follow
      state.y += (pointer.y - state.y) * follow
      state.touch += ((pointer.inside ? 1 : 0) - state.touch) * (1 - Math.exp(-dt * 3))
      render()
      raf = requestAnimationFrame(frame)
    }

    const wake = () => {
      if (!raf && !reduce && visible && !document.hidden) raf = requestAnimationFrame(frame)
    }

    const resize = () => {
      const ratio = window.devicePixelRatio || 1
      const deviceCell = Math.max(1, Math.round(settings.current.cellSize * ratio))
      cssCell = deviceCell / ratio
      canvas.width = Math.max(1, Math.ceil(container.clientWidth / cssCell))
      canvas.height = Math.max(1, Math.ceil(container.clientHeight / cssCell))
      canvas.style.width = `${canvas.width * cssCell}px`
      canvas.style.height = `${canvas.height * cssCell}px`
      render()
      wake()
    }

    const onPointerMove = event => {
      if (event.pointerType === 'touch') return
      const rect = container.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = rect.bottom - event.clientY
      pointer.inside = pointer.x >= 0 && pointer.y >= 0 && pointer.x <= rect.width && pointer.y <= rect.height
    }
    const onPointerLeave = () => {
      pointer.inside = false
    }

    disturbRef.current = (clientX, clientY) => {
      if (reduce) return
      const rect = container.getBoundingClientRect()
      const x = clientX == null ? rect.width * 0.8 : clientX - rect.left
      const y = clientY == null ? rect.height * 0.5 : rect.bottom - clientY
      gusts.push({ x, y, age: 0, strength: 1 })
      if (gusts.length > GUST_SLOTS) gusts.shift()
      wake()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    const intersection = new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting
      wake()
    })
    intersection.observe(container)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    document.addEventListener('visibilitychange', wake)
    wakeRef.current = resize
    resize()

    return () => {
      cancelAnimationFrame(raf)
      wakeRef.current = null
      disturbRef.current = null
      resizeObserver.disconnect()
      intersection.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      document.removeEventListener('visibilitychange', wake)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [])

  return <div ref={containerRef} className={transparent ? 'dither-clouds dither-clouds-clear' : 'dither-clouds'} />
}
