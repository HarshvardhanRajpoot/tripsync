import './AnimatedBackground.css'

/* --------------------------------------------------------------------------
   Aesthetic backdrop for the home page. Sits behind everything
   (position: fixed, pointer-events: none) and is built only from
   transforms and opacity, so it stays smooth.

   Layers, back to front:
   1. drifting colour blobs (aurora)   2. faint dot texture
   3. two flight routes with planes    4. slow clouds   5. rising sparkles
   -------------------------------------------------------------------------- */

const SPARK_COLORS = ['#FF6B4A', '#6C5CE7', '#00C2A8', '#FFC93C']

// Fixed values (not random) so the layout is the same on every render
const SPARKS = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 47 + 13) % 100,
  size: 4 + ((i * 5) % 7),
  duration: 16 + ((i * 7) % 15),
  delay: -((i * 3.7) % 28),
  color: SPARK_COLORS[i % SPARK_COLORS.length],
}))

const ROUTE_A = 'M-40 700 C 260 460, 520 860, 820 560 S 1260 260, 1500 360'
const ROUTE_B = 'M1500 220 C 1200 80, 900 330, 600 200 S 200 90, -40 260'

const PINS_A = [[390, 652], [820, 560], [1182, 310]]
const PINS_B = [[1050, 206], [600, 200], [257, 117]]

function Plane({ color, scale }: { color: string; scale: number }) {
  return (
    <g transform={`scale(${scale})`} fill={color}>
      <path d="M-14 0 Q-14 -3 -10 -3 L10 -3 Q16 -2 17 0 Q16 2 10 3 L-10 3 Q-14 3 -14 0Z" />
      <path d="M-2 -2 L-9 -13 L-5 -13 L6 -2Z" />
      <path d="M-2 2 L-9 13 L-5 13 L6 2Z" />
      <path d="M-13 -1 L-17 -6 L-14 -6 L-9 -1Z" />
      <path d="M-13 1 L-17 6 L-14 6 L-9 1Z" />
    </g>
  )
}

function Pins({ points, color }: { points: number[][]; color: string }) {
  return (
    <>
      {points.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle className="bg-ripple" r="6" fill="none" stroke={color} strokeWidth="2" style={{ animationDelay: `${i * 0.9}s` }} />
          <circle r="5" fill="#fff" stroke={color} strokeWidth="2.5" />
        </g>
      ))}
    </>
  )
}

function AnimatedBackground() {
  return (
    <div className="bg-scene" aria-hidden="true">
      <span className="bg-blob bg-blob-1" />
      <span className="bg-blob bg-blob-2" />
      <span className="bg-blob bg-blob-3" />
      <span className="bg-blob bg-blob-4" />

      <span className="bg-dots" />

      <svg className="bg-route" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <path className="bg-route-line" d={ROUTE_A} stroke="#6C5CE7" />
        <path className="bg-route-line bg-route-line-b" d={ROUTE_B} stroke="#FF6B4A" />
        <Pins points={PINS_A} color="#6C5CE7" />
        <Pins points={PINS_B} color="#FF6B4A" />
        <g className="bg-plane" opacity=".6">
          <Plane color="#6C5CE7" scale={1.5} />
          <animateMotion dur="34s" repeatCount="indefinite" rotate="auto" path={ROUTE_A} />
        </g>
        <g className="bg-plane" opacity=".55">
          <Plane color="#FF6B4A" scale={1.1} />
          <animateMotion dur="42s" repeatCount="indefinite" rotate="auto" path={ROUTE_B} begin="-14s" />
        </g>
      </svg>

      <span className="bg-cloud bg-cloud-1" />
      <span className="bg-cloud bg-cloud-2" />
      <span className="bg-cloud bg-cloud-3" />

      {SPARKS.map((s, i) => (
        <span
          key={i}
          className="bg-spark"
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            background: s.color,
            boxShadow: `0 0 ${s.size * 2.5}px ${s.color}`,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

export default AnimatedBackground
