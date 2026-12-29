import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/utils/cn'
import { advanceWheel, closestTurn, scrollTarget, selectedRow } from './wheel-motion'

const DEFAULT_ITEMS = ['Ambient', 'House', 'Techno', 'Jazz', 'Lo-Fi', 'Synthwave', 'Trance', 'Funk']
const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')

// The wheel rotates along a circular arc. Each node also reports its
// proximity to the centre, which drives the text colour in index.css.
function positionItems(nodes, cfg, next) {
  const n = cfg.count
  const mirror = cfg.side === 'right' ? -1 : 1
  const tiltRad = (cfg.tilt * Math.PI) / 180
  const R = tiltRad > 0.0005 ? cfg.rowH / tiltRad : 0

  for (let i = 0; i < n; i++) {
    const el = nodes[i]
    if (!el) continue
    const d = (cfg.loop ? closestTurn(i, next, n) : i) - next
    const dist = Math.abs(d)
    let x = 0
    let y = d * cfg.rowH
    let rot = 0
    if (R > 0) {
      const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad))
      y = R * Math.sin(ang)
      x = -mirror * R * (1 - Math.cos(ang)) * cfg.curve
      rot = (mirror * ang * 180) / Math.PI
    }
    el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`
    el.style.opacity = String(Math.max(cfg.minOpacity, 1 - dist * cfg.fade))
    el.style.filter = cfg.blur > 0 ? `blur(${(dist * cfg.blur).toFixed(2)}px)` : 'none'
    el.style.setProperty('--ow-p', Math.max(0, 1 - Math.min(dist, 1)).toFixed(4))
  }
}

/**
 * A vertical wheel of labels that curves away from the selected one.
 *
 * Each item is a string, or `{ label, note }` to add a small line after the
 * label that only shows on the selected item.
 *
 * Wheel gestures over a service rotate the list. Blank space, touch swipes
 * and browser zoom retain native scrolling. Manual input pauses autoplay.
 */
export default function OptionWheel({
  items = DEFAULT_ITEMS,
  defaultSelected = 0,
  onChange,
  textColor = 'color-mix(in srgb, var(--color-paper) 65%, var(--color-ink))',
  activeColor = 'var(--color-white)',
  side = 'left',
  fontSize = 3,
  spacing = 1.4,
  curve = 1,
  tilt = 6,
  blur = 2,
  fade = 0.25,
  minOpacity = 0.05,
  smoothing = 200,
  inset = 80,
  loop = false,
  draggable = true,
  autoPlay = 0,
  paused = false,
  className,
  style,
  ...props
}) {
  const id = useId()
  const rootRef = useRef(null)
  const itemRefs = useRef([])
  const posRef = useRef(defaultSelected)
  const targetRef = useRef(defaultSelected)
  const rafRef = useRef(null)
  const lastRef = useRef(0)
  const cfgRef = useRef({})
  const onChangeRef = useRef(onChange)
  const selectedRef = useRef(selectedRow(defaultSelected, items.length))
  const wheelTimerRef = useRef(null)
  const dragRef = useRef(null)
  const dragMovedRef = useRef(false)
  const lastInputRef = useRef(-Infinity)
  const [selectedIndex, setSelectedIndex] = useState(() => selectedRow(defaultSelected, items.length))
  const [isDragging, setIsDragging] = useState(false)

  // The event handlers and frame loop should see the latest committed props.
  useLayoutEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useLayoutEffect(() => {
    const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    cfgRef.current = {
      count: items.length,
      items,
      rowH: Math.max(fontSize * spacing * remPx, 1),
      curve,
      tilt,
      blur,
      fade,
      minOpacity,
      side,
      loop,
      smoothing,
      draggable,
      paused,
    }
    positionItems(itemRefs.current, cfgRef.current, posRef.current)
  }, [items, fontSize, spacing, curve, tilt, blur, fade, minOpacity, side, loop, smoothing, draggable, paused])

  const runFrame = useCallback(function tick(now) {
    const elapsed = now - lastRef.current
    lastRef.current = now
    const cfg = cfgRef.current
    const target = targetRef.current
    const next = advanceWheel(posRef.current, target, elapsed, reducedMotion?.matches ? 0 : cfg.smoothing)
    posRef.current = next
    positionItems(itemRefs.current, cfg, next)
    rafRef.current = next === target ? null : requestAnimationFrame(tick)

    // The highlighted note and the cloud response belong to the visible row.
    const index = selectedRow(next, cfg.count)
    if (index !== selectedRef.current) {
      selectedRef.current = index
      setSelectedIndex(index)
      onChangeRef.current?.(index, cfg.items[index])
    }
  }, [])

  const startLoop = useCallback(() => {
    // Repeated input updates the destination without restarting the frame clock.
    if (rafRef.current != null) return
    lastRef.current = performance.now()
    rafRef.current = requestAnimationFrame(runFrame)
  }, [runFrame])

  const applyTarget = useCallback(
    (value, snap) => {
      const cfg = cfgRef.current
      if (!cfg.count) return
      let v = value
      if (!cfg.loop) v = Math.min(Math.max(v, 0), Math.max(cfg.count - 1, 0))
      if (snap) v = Math.round(v)
      targetRef.current = v
      startLoop()
    },
    [startLoop],
  )

  const markInput = useCallback(() => {
    clearTimeout(wheelTimerRef.current)
    wheelTimerRef.current = null
    lastInputRef.current = performance.now()
  }, [])

  // Once a gesture starts over a label it can continue across the gaps.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onWheel = e => {
      const cfg = cfgRef.current
      if (cfg.paused || !cfg.count || e.ctrlKey || e.metaKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      if (e.target === el && wheelTimerRef.current == null && !dragRef.current) return
      e.preventDefault()
      if (dragRef.current) return
      markInput()
      const unit = e.deltaMode === 2 ? cfg.rowH : e.deltaMode === 1 ? 24 : 1
      const step = Math.max(-1, Math.min(1, e.deltaY * unit / cfg.rowH))
      applyTarget(scrollTarget(posRef.current, targetRef.current, step), false)
      wheelTimerRef.current = setTimeout(() => {
        wheelTimerRef.current = null
        applyTarget(targetRef.current, true)
      }, 140)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      clearTimeout(wheelTimerRef.current)
    }
  }, [applyTarget, markInput])

  // Auto-advance one item per tick, skipping a tick right after the visitor
  // moved the wheel themselves.
  useEffect(() => {
    if (!autoPlay || paused) return
    const id = setInterval(() => {
      if (reducedMotion?.matches || dragRef.current || document.hidden || !rootRef.current?.offsetWidth) return
      if (rootRef.current.matches(':focus-visible') || performance.now() - lastInputRef.current < Math.max(2500, autoPlay)) return
      const cfg = cfgRef.current
      let next = Math.round(targetRef.current) + 1
      if (!cfg.loop && next > cfg.count - 1) next = 0
      applyTarget(next, true)
    }, autoPlay)
    return () => clearInterval(id)
  }, [autoPlay, paused, applyTarget])

  const handlePointerDown = useCallback(e => {
    if (!e.isPrimary || e.button !== 0 || dragRef.current) return
    dragMovedRef.current = false
    markInput()
    if (!cfgRef.current.draggable || e.pointerType === 'touch') {
      applyTarget(posRef.current, true)
      return
    }
    // Capture on the original target so a press still clicks that label.
    // Pointer up outside the wheel and lost capture both end the gesture.
    e.target.setPointerCapture(e.pointerId)
    dragRef.current = { y: e.clientY, start: posRef.current, id: e.pointerId }
    applyTarget(posRef.current, false)
  }, [applyTarget, markInput])

  const handlePointerMove = useCallback(
    e => {
      const drag = dragRef.current
      if (!drag || e.pointerId !== drag.id) return
      const dy = e.clientY - drag.y
      if (!dragMovedRef.current && Math.abs(dy) > 4) {
        dragMovedRef.current = true
        setIsDragging(true)
      }
      if (dragMovedRef.current) {
        markInput()
        applyTarget(drag.start - dy / cfgRef.current.rowH, false)
      }
    },
    [applyTarget, markInput],
  )

  const handlePointerEnd = useCallback(e => {
    if (e.pointerId !== dragRef.current?.id) return
    dragRef.current = null
    markInput()
    setIsDragging(false)
    applyTarget(targetRef.current, true)
  }, [applyTarget, markInput])

  const handleItemClick = useCallback(
    index => {
      if (dragMovedRef.current) return
      markInput()
      const cfg = cfgRef.current
      applyTarget(cfg.loop ? closestTurn(index, posRef.current, cfg.count) : index, true)
    },
    [applyTarget, markInput],
  )

  const handleKeyDown = useCallback(
    e => {
      let delta = null
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') delta = -1
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') delta = 1
      if (delta == null || dragRef.current || e.altKey || e.metaKey || e.ctrlKey) return
      e.preventDefault()
      const current = wheelTimerRef.current == null ? targetRef.current : posRef.current
      markInput()
      applyTarget(Math.round(current) + delta, true)
      // Keep every key press, but skip the long catch-up on a held arrow.
      if (Math.abs(targetRef.current - posRef.current) > 2) posRef.current = targetRef.current - delta
    },
    [applyTarget, markInput],
  )

  useLayoutEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    },
    [],
  )

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label="Option wheel"
      aria-activedescendant={items.length ? `${id}-option-${selectedIndex}` : undefined}
      className={cn(
        'option-wheel relative h-full w-full touch-pan-y touch-pinch-zoom overflow-hidden select-none',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
        className,
      )}
      style={{
        ...style,
        '--ow-text-color': textColor,
        '--ow-active-color': activeColor,
        '--ow-font-size': `${fontSize}rem`,
        '--ow-inset': `${inset}px`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {items.map((item, index) => {
        const { label, note } = typeof item === 'string' ? { label: item } : item
        const active = selectedIndex === index
        return (
          <div
            key={`${label}-${index}`}
            ref={el => {
              itemRefs.current[index] = el
            }}
            role="option"
            id={`${id}-option-${index}`}
            aria-selected={active}
            className={cn(
              'option-wheel-item absolute top-1/2 flex max-w-[calc(100%_-_var(--ow-inset))] cursor-pointer items-center leading-none whitespace-nowrap will-change-[transform,opacity,filter]',
              side === 'right' ? 'right-[var(--ow-inset)] origin-right' : 'left-[var(--ow-inset)] origin-left',
              active ? 'font-medium' : 'font-extralight',
            )}
            onClick={() => handleItemClick(index)}
          >
            {note && active && (
              <span
                className="pointer-events-none mr-[0.9em] text-right text-[0.3em] leading-tight font-normal tracking-wide whitespace-normal text-[var(--ow-text-color)] uppercase"
              >
                {note}
              </span>
            )}
            <span className="option-wheel-label pointer-events-none shrink-0">{label}</span>
          </div>
        )
      })}
    </div>
  )
}
