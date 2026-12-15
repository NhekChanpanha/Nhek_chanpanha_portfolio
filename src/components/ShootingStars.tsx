import React, { useEffect, useRef } from 'react'

type Star = { x: number; y: number; r: number; base: number; speed: number; phase: number }
type Meteor = { x: number; y: number; vx: number; vy: number; len: number; life: number; maxLife: number }

/**
 * Background of twinkling stars plus occasional shooting stars, coloured
 * for a light background (teal and navy, matching the site palette).
 * Fills its positioned parent; put content above it with `relative z-10`.
 */
const ShootingStars = ({ className = '' }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !parent || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let stars: Star[] = []
    const meteors: Meteor[] = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = parent.clientWidth
      h = parent.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // About one star per 2,500 px², so density is the same on phone and desktop
      stars = Array.from({ length: Math.round((w * h) / 2500) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() < 0.9 ? Math.random() * 0.9 + 0.3 : Math.random() * 1.2 + 1,
        base: Math.random() * 0.35 + 0.2,
        speed: Math.random() * 0.02 + 0.005,
        phase: Math.random() * Math.PI * 2,
      }))
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(parent)

    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(parent)

    const spawnMeteor = () => {
      // Enter from the top or right edge, streak down and to the left
      const angle = (Math.PI / 180) * (200 + Math.random() * 25) // 200°–225°
      const speed = 7 + Math.random() * 6
      const fromTop = Math.random() < 0.6
      meteors.push({
        x: fromTop ? w * (0.3 + Math.random() * 0.7) : w + 20,
        y: fromTop ? -20 : h * Math.random() * 0.5,
        vx: Math.cos(angle) * speed,
        vy: -Math.sin(angle) * speed,
        len: 90 + Math.random() * 120,
        life: 0,
        maxLife: 70 + Math.random() * 40,
      })
    }

    let frame = 0
    let t = 0
    let nextMeteor = 40
    const draw = () => {
      frame = requestAnimationFrame(draw)
      if (!visible) return
      t += 1
      ctx.clearRect(0, 0, w, h)

      // Twinkling stars
      for (const s of stars) {
        const a = reduceMotion ? s.base : s.base + Math.sin(t * s.speed + s.phase) * 0.3
        ctx.globalAlpha = Math.max(0.05, Math.min(1, a))
        ctx.fillStyle = '#64748b' // slate-500
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      if (reduceMotion) return

      // A new shooting star every ~1–3.5 s, sometimes two close together
      if (--nextMeteor <= 0) {
        spawnMeteor()
        if (Math.random() < 0.2) spawnMeteor()
        nextMeteor = 60 + Math.random() * 150
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life += 1
        // Fade in quickly, fade out over the last 40% of its life
        const p = m.life / m.maxLife
        const alpha = p < 0.1 ? p / 0.1 : p > 0.6 ? Math.max(0, (1 - p) / 0.4) : 1
        const speed = Math.hypot(m.vx, m.vy)
        const tx = m.x - (m.vx / speed) * m.len
        const ty = m.y - (m.vy / speed) * m.len

        const trail = ctx.createLinearGradient(m.x, m.y, tx, ty)
        trail.addColorStop(0, `rgba(15,23,42,${alpha * 0.85})`) // navy at the head
        trail.addColorStop(0.3, `rgba(14,165,164,${alpha * 0.6})`) // teal tail
        trail.addColorStop(1, 'rgba(14,165,164,0)')
        ctx.strokeStyle = trail
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(m.x, m.y)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        // Glowing head
        const head = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 6)
        head.addColorStop(0, `rgba(14,165,164,${alpha})`)
        head.addColorStop(1, 'rgba(14,165,164,0)')
        ctx.fillStyle = head
        ctx.beginPath()
        ctx.arc(m.x, m.y, 6, 0, Math.PI * 2)
        ctx.fill()

        if (m.life >= m.maxLife || m.x < -m.len || m.y > h + m.len) meteors.splice(i, 1)
      }
    }
    draw()

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`} />
}

export default ShootingStars
