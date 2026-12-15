import React, { useEffect, useMemo, useRef, useState } from 'react'
import type { IconType } from 'react-icons'

export type GlobeSkill = { name: string; icon: IconType; color: string }

type Props = {
  skills: GlobeSkill[]
  /** Name of a skill to emphasise (e.g. hovered in the list beside the globe) */
  highlight?: string | null
}

/* ------------------------------------------------------------------
   Simplified continent outlines as [longitude, latitude] polygons.
   Deliberately low-detail: the globe is drawn as a field of dots, so
   only the overall shapes need to read as Earth.
------------------------------------------------------------------- */
const LAND: [number, number][][] = [
  // North America
  [[-168,66],[-162,70],[-140,70],[-120,73],[-95,72],[-80,73],[-65,62],[-60,55],[-56,52],[-66,45],[-70,42],[-76,35],[-81,31],[-80,25],[-82,27],[-84,30],[-90,29],[-97,26],[-97,22],[-92,18],[-87,21],[-88,15],[-83,10],[-79,8],[-77,8],[-80,7],[-85,10],[-92,14],[-105,20],[-110,24],[-112,30],[-117,33],[-121,35],[-124,40],[-124,46],[-125,50],[-132,55],[-140,60],[-150,60],[-155,57],[-165,60]],
  // Greenland
  [[-73,78],[-60,82],[-30,83],[-20,80],[-20,70],[-30,68],[-43,60],[-50,62],[-55,68],[-60,75]],
  // Iceland
  [[-24,64],[-14,64],[-14,66],[-22,66]],
  // South America
  [[-80,8],[-75,11],[-62,11],[-50,2],[-35,-5],[-35,-9],[-39,-15],[-41,-22],[-48,-26],[-53,-33],[-58,-38],[-62,-41],[-65,-47],[-68,-52],[-70,-55],[-74,-50],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,0],[-78,5]],
  // Eurasia
  [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[5,53],[8,57],[12,55],[10,59],[5,62],[15,69],[25,71],[40,68],[45,68],[60,70],[70,73],[80,73],[100,78],[110,76],[130,72],[140,72],[160,70],[180,69],[180,65],[170,60],[162,56],[156,51],[150,59],[142,59],[137,54],[141,48],[135,43],[130,42],[129,36],[126,34],[126,38],[122,40],[122,37],[122,31],[120,25],[116,23],[110,21],[108,16],[109,12],[105,9],[103,10],[100,13],[100,8],[103,2],[101,3],[98,8],[98,16],[94,17],[92,22],[88,22],[86,20],[80,15],[78,8],[73,16],[72,21],[67,24],[62,25],[57,26],[56,24],[59,22],[55,17],[52,16],[45,13],[43,15],[39,22],[35,28],[34,31],[35,36],[28,37],[26,40],[23,40],[20,40],[19,42],[14,45],[12,44],[16,41],[18,40],[15,38],[12,42],[10,44],[6,43],[3,43],[0,39],[-2,37],[-6,36]],
  // Great Britain & Ireland
  [[-5,50],[1,51],[2,53],[-1,55],[-2,58],[-5,58],[-6,56],[-3,54],[-5,52]],
  [[-10,52],[-6,52],[-6,55],[-10,54]],
  // Africa
  [[-17,21],[-17,15],[-15,11],[-8,5],[-2,5],[5,6],[9,4],[10,-2],[13,-10],[12,-17],[15,-27],[18,-34],[20,-35],[26,-34],[32,-29],[35,-24],[40,-15],[40,-10],[39,-5],[42,0],[51,11],[43,12],[38,18],[35,25],[32,31],[25,32],[20,31],[10,34],[10,37],[0,36],[-6,36],[-10,30],[-13,27]],
  // Madagascar
  [[44,-25],[47,-25],[50,-15],[49,-12],[44,-16]],
  // Japan
  [[130,31],[135,34],[140,35],[142,40],[141,45],[144,44],[140,41],[136,37],[131,34]],
  // Philippines
  [[120,18],[122,18],[126,7],[122,7]],
  // Sumatra, Borneo, Java, New Guinea
  [[95,5],[98,4],[104,-2],[106,-6],[102,-4],[96,3]],
  [[109,1],[110,-3],[116,-4],[119,1],[117,7],[113,3]],
  [[105,-6],[114,-7],[114,-8],[106,-7]],
  [[131,-1],[138,-2],[147,-6],[150,-10],[143,-9],[138,-8],[132,-3]],
  // Australia
  [[114,-22],[114,-34],[118,-35],[123,-34],[131,-31],[137,-34],[141,-38],[147,-39],[150,-37],[153,-30],[153,-25],[146,-19],[145,-15],[142,-11],[141,-15],[136,-12],[130,-12],[126,-14],[122,-18]],
  // New Zealand
  [[166,-46],[172,-41],[174,-36],[178,-38],[175,-41],[169,-46]],
]

const HOME = { lon: 104.92, lat: 11.55 } // Phnom Penh

const inPolygon = (lon: number, lat: number, poly: [number, number][]) => {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

const isLand = (lon: number, lat: number) =>
  lat < -70 || LAND.some((poly) => inPolygon(lon, lat, poly))

const toVec = (lon: number, lat: number): [number, number, number] => {
  const la = (lat * Math.PI) / 180
  const lo = (lon * Math.PI) / 180
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]
}

/** Evenly spread n points over a unit sphere (Fibonacci lattice). */
const fibonacci = (n: number): [number, number, number][] => {
  const pts: [number, number, number][] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const a = golden * i
    pts.push([Math.cos(a) * r, y, Math.sin(a) * r])
  }
  return pts
}

const TILT = 0.38 // radians: the globe leans toward the viewer like a desk globe
const ORBIT = 1.3 // skill icons orbit at 1.3× the globe radius
const AUTO_SPIN = 0.0035 // radians per frame

const SkillGlobe = ({ skills, highlight = null }: Props) => {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const iconRefs = useRef<(HTMLDivElement | null)[]>([])
  const [hovered, setHovered] = useState<string | null>(null)

  // Mutable animation state kept out of React to avoid re-rendering every frame
  const state = useRef({ phi: -HOME.lon * (Math.PI / 180), velocity: AUTO_SPIN, dragging: false, lastX: 0, paused: false })

  const landDots = useMemo(() => {
    return fibonacci(12000).filter(([x, y, z]) => {
      const lat = (Math.asin(y) * 180) / Math.PI
      const lon = (Math.atan2(x, z) * 180) / Math.PI
      return isLand(lon, lat)
    })
  }, [])

  const orbitPoints = useMemo(() => fibonacci(skills.length + 2).slice(1, -1), [skills.length])

  useEffect(() => {
    state.current.paused = hovered !== null || highlight !== null
  }, [hovered, highlight])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = state.current
    if (reduceMotion) s.velocity = 0

    let size = 0
    let dpr = 1
    const resize = () => {
      size = wrap.clientWidth
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = size * dpr
      canvas.height = size * dpr
      canvas.style.width = `${size}px`
      canvas.style.height = `${size}px`
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    // Only animate while the section is on screen
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(wrap)

    const cosT = Math.cos(TILT)
    const sinT = Math.sin(TILT)
    const project = (x: number, y: number, z: number, cosP: number, sinP: number) => {
      const x1 = x * cosP + z * sinP
      const z1 = z * cosP - x * sinP
      const y2 = y * cosT - z1 * sinT
      const z2 = y * sinT + z1 * cosT
      return [x1, y2, z2] as const
    }

    let frame = 0
    let t = 0
    const draw = () => {
      frame = requestAnimationFrame(draw)
      if (!visible || size === 0) return
      t += 1

      if (!s.dragging) {
        if (!s.paused) {
          // Ease back to the gentle auto-spin after a fling
          const target = reduceMotion ? 0 : AUTO_SPIN
          s.velocity += (target - s.velocity) * 0.04
          s.phi += s.velocity
        }
      }

      const cosP = Math.cos(s.phi)
      const sinP = Math.sin(s.phi)
      const c = size / 2
      const R = size / 2 / (ORBIT + 0.12)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)

      // Atmosphere glow
      const glow = ctx.createRadialGradient(c, c, R * 0.9, c, c, R * 1.22)
      glow.addColorStop(0, 'rgba(14,165,164,0.35)')
      glow.addColorStop(1, 'rgba(14,165,164,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(c, c, R * 1.22, 0, Math.PI * 2)
      ctx.fill()

      // Ocean
      const ocean = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R)
      ocean.addColorStop(0, '#1e4a6b')
      ocean.addColorStop(0.55, '#12304a')
      ocean.addColorStop(1, '#0a1626')
      ctx.fillStyle = ocean
      ctx.beginPath()
      ctx.arc(c, c, R, 0, Math.PI * 2)
      ctx.fill()

      // Faint lines of latitude
      ctx.strokeStyle = 'rgba(148,210,220,0.10)'
      ctx.lineWidth = 1
      for (const lat of [-60, -30, 0, 30, 60]) {
        const la = (lat * Math.PI) / 180
        const ry = Math.sin(la)
        const rr = Math.cos(la)
        // With the forward tilt, the near half of each latitude circle is its lower half
        ctx.beginPath()
        ctx.ellipse(c, c - ry * cosT * R, rr * R, rr * R * sinT, 0, 0, Math.PI)
        ctx.stroke()
      }

      // Land, as dots — brighter toward the viewer
      const dot = Math.max(1.1, R / 120)
      for (const [x, y, z] of landDots) {
        const [px, py, pz] = project(x, y, z, cosP, sinP)
        if (pz <= 0.02) continue
        ctx.fillStyle = `rgba(110,240,215,${0.35 + pz * 0.65})`
        ctx.beginPath()
        ctx.arc(c + px * R, c - py * R, dot * (0.55 + pz * 0.45), 0, Math.PI * 2)
        ctx.fill()
      }

      // Home marker: Phnom Penh, with a pulsing ring
      const [hx, hy, hz] = toVec(HOME.lon, HOME.lat)
      const [mx, my, mz] = project(hx, hy, hz, cosP, sinP)
      if (mz > 0) {
        const sx = c + mx * R
        const sy = c - my * R
        const pulse = (t % 90) / 90
        ctx.strokeStyle = `rgba(245,158,11,${1 - pulse})`
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(sx, sy, 4 + pulse * R * 0.12, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = '#F59E0B'
        ctx.beginPath()
        ctx.arc(sx, sy, 4, 0, Math.PI * 2)
        ctx.fill()
      }

      // Specular highlight for a rounded, glassy finish
      const shine = ctx.createRadialGradient(c - R * 0.45, c - R * 0.5, 0, c - R * 0.45, c - R * 0.5, R * 0.9)
      shine.addColorStop(0, 'rgba(255,255,255,0.14)')
      shine.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = shine
      ctx.beginPath()
      ctx.arc(c, c, R, 0, Math.PI * 2)
      ctx.fill()

      // Skill icons orbit like satellites; hide them when they pass behind the Earth
      orbitPoints.forEach(([x, y, z], i) => {
        const el = iconRefs.current[i]
        if (!el) return
        const [px, py, pz] = project(x, y, z, cosP, sinP)
        const sx = px * R * ORBIT
        const sy = -py * R * ORBIT
        const behindEarth = pz < 0 && Math.hypot(sx, sy) < R
        const depth = (pz + 1) / 2 // 0 = far side, 1 = nearest
        const scale = 0.7 + depth * 0.45
        el.style.transform = `translate(-50%, -50%) translate(${sx}px, ${sy}px) scale(${scale})`
        el.style.opacity = behindEarth ? '0' : String(0.35 + depth * 0.65)
        el.style.zIndex = String(pz > 0 ? 20 + Math.round(depth * 10) : 1)
        el.style.pointerEvents = behindEarth ? 'none' : 'auto'
      })
    }
    draw()

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
    }
  }, [landDots, orbitPoints])

  // Drag to spin, with momentum on release
  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current
    s.dragging = true
    s.lastX = e.clientX
    s.velocity = 0
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current
    if (!s.dragging) return
    const dx = e.clientX - s.lastX
    s.lastX = e.clientX
    const delta = dx * 0.008
    s.phi += delta
    s.velocity = delta
  }
  const endDrag = () => {
    state.current.dragging = false
  }

  const active = hovered ?? highlight

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-square w-full max-w-[480px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="img"
      aria-label={`A rotating globe circled by my skills: ${skills.map((s) => s.name).join(', ')}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      {skills.map((skill, i) => {
        const isActive = active === skill.name
        return (
          <div
            key={skill.name}
            ref={(el) => {
              iconRefs.current[i] = el
            }}
            className="absolute left-1/2 top-1/2 will-change-transform"
            onPointerEnter={() => setHovered(skill.name)}
            onPointerLeave={() => setHovered(null)}
          >
            <div
              className={`relative flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg ring-2 transition-all duration-300 sm:h-12 sm:w-12 ${
                isActive ? 'scale-125 ring-primary' : 'ring-white/70'
              }`}
            >
              <skill.icon className="h-6 w-6 sm:h-7 sm:w-7" style={{ color: skill.color }} />
              <span
                className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-secondary px-2 py-1 text-xs font-medium text-white shadow-md transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {skill.name}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default SkillGlobe
