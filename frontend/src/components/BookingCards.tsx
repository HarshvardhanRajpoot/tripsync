import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import './BookingCards.css'

/* --------------------------------------------------------------------------
   Booking cards for the home page.
   Every card opens a small dialog that says the feature is "Upcoming".
   To add a card: write a scene (an animated <svg>) and add one entry to
   SERVICES below. To make one live later, replace its onOpen behaviour.
   -------------------------------------------------------------------------- */

interface Service {
  id: string
  title: string
  tagline: string
  tint: string // matches a .tint-* class in BookingCards.css
  perks: string[]
  scene: ReactNode
}

const SVG_PROPS = {
  className: 'svc-svg',
  viewBox: '0 0 200 100',
  preserveAspectRatio: 'xMidYMid slice',
  'aria-hidden': true,
} as const

/* ---------- Animated scenes ---------- */

function FlightScene() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="165" cy="26" r="14" fill="#FFF3C4" opacity=".9" />
      <g className="sc-cloud sc-cloud-a" fill="#fff" opacity=".9">
        <ellipse cx="38" cy="30" rx="18" ry="6" />
        <ellipse cx="50" cy="25" rx="11" ry="7" />
      </g>
      <g className="sc-cloud sc-cloud-b" fill="#fff" opacity=".75">
        <ellipse cx="150" cy="78" rx="20" ry="6" />
        <ellipse cx="162" cy="73" rx="10" ry="6" />
      </g>
      <path d="M-30 64 Q100 12 230 52" fill="none" stroke="#fff" strokeWidth="1.6" strokeDasharray="1 6" strokeLinecap="round" />
      <g transform="translate(0 50)">
        <g className="sc-plane">
          <path d="M-14 0 Q-14 -3 -10 -3 L10 -3 Q16 -2 17 0 Q16 2 10 3 L-10 3 Q-14 3 -14 0Z" fill="#fff" />
          <path d="M-2 -2 L-9 -13 L-5 -13 L6 -2Z" fill="#E8E2FF" />
          <path d="M-2 2 L-9 13 L-5 13 L6 2Z" fill="#E8E2FF" />
          <path d="M-13 -1 L-17 -6 L-14 -6 L-9 -1Z" fill="#fff" />
          <path d="M-13 1 L-17 6 L-14 6 L-9 1Z" fill="#fff" />
        </g>
      </g>
    </svg>
  )
}

function TrainScene() {
  const trees = [0, 1, 2, 3, 4]
  return (
    <svg {...SVG_PROPS}>
      <circle cx="160" cy="24" r="13" fill="#FFF3C4" opacity=".9" />
      <g className="sc-scroll">
        {trees.map((k) => (
          <path key={k} d={`M${10 + k * 80} 80 l9 -26 l9 26Z`} fill="#F29B73" opacity=".8" />
        ))}
        {trees.map((k) => (
          <path key={`s${k}`} d={`M${46 + k * 80} 80 l7 -17 l7 17Z`} fill="#F29B73" opacity=".55" />
        ))}
      </g>
      <rect x="0" y="80" width="200" height="20" fill="#1A1442" opacity=".16" />
      <line x1="0" y1="81" x2="200" y2="81" stroke="#fff" strokeWidth="1.6" />
      <line x1="-10" y1="88" x2="210" y2="88" stroke="#fff" strokeWidth="4" strokeDasharray="3 6" className="sc-ties" />
      <g transform="translate(26 0)">
        <g className="sc-bob">
          <rect x="8" y="46" width="40" height="28" rx="5" fill="#fff" />
          <rect x="52" y="46" width="40" height="28" rx="5" fill="#fff" />
          {[13, 25, 37, 57, 69, 81].map((x) => (
            <rect key={x} x={x} y="52" width="8" height="8" rx="2" fill="#6C5CE7" opacity=".45" />
          ))}
          <rect x="48" y="64" width="4" height="3" fill="#1A1442" />
          <rect x="92" y="64" width="4" height="3" fill="#1A1442" />
          <path d="M96 74 L96 50 Q96 44 102 44 L128 44 L142 58 L142 74 Z" fill="#FF6B4A" />
          <rect x="104" y="49" width="12" height="9" rx="2" fill="#fff" opacity=".9" />
          <circle cx="139" cy="66" r="2.5" fill="#FFC93C" />
          {[18, 38, 62, 82, 106, 128].map((x) => (
            <circle key={x} cx={x} cy="77" r="4" fill="#1A1442" stroke="#fff" strokeWidth="1.4" />
          ))}
        </g>
        {[0, 1, 2].map((i) => (
          <circle key={i} className="sc-smoke" cx="118" cy="40" r="4" fill="#fff" style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
      </g>
    </svg>
  )
}

function HotelScene() {
  const windows = []
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) windows.push({ x: 76 + c * 18, y: 47 + r * 13, i: r * 3 + c })
  return (
    <svg {...SVG_PROPS}>
      {[[20, 14], [44, 26], [92, 10], [130, 18], [184, 40], [10, 52]].map(([x, y], i) => (
        <circle key={i} className="sc-star" cx={x} cy={y} r="1.3" fill="#fff" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      <path d="M164 12 a10 10 0 1 0 0 20 a8 8 0 1 1 0 -20z" fill="#FFF3C4" />
      <rect x="18" y="52" width="38" height="48" rx="2" fill="#5A4BC4" />
      <rect x="146" y="44" width="36" height="56" rx="2" fill="#5A4BC4" />
      {[[26, 60], [38, 60], [26, 72], [38, 72], [154, 54], [166, 54], [154, 68], [166, 68]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="6" height="5" rx="1" fill="#FFC93C" opacity=".55" />
      ))}
      <rect x="68" y="38" width="64" height="62" rx="3" fill="#fff" />
      <rect x="82" y="28" width="36" height="12" rx="3" fill="#FF6B4A" />
      <text x="100" y="37" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#fff" fontFamily="Inter, sans-serif" letterSpacing=".6">HOTEL</text>
      {windows.map((w) => (
        <rect key={w.i} className="sc-win" x={w.x} y={w.y} width="10" height="8" rx="1.5" fill="#FFC93C" style={{ animationDelay: `${(w.i * 0.37) % 2.6}s` }} />
      ))}
      <rect x="94" y="86" width="12" height="14" rx="2" fill="#6C5CE7" />
    </svg>
  )
}

function BusScene() {
  const trees = [0, 1, 2, 3, 4]
  return (
    <svg {...SVG_PROPS}>
      <circle cx="30" cy="22" r="11" fill="#fff" opacity=".7" />
      <g className="sc-scroll">
        {trees.map((k) => (
          <g key={k}>
            <circle cx={20 + k * 80} cy="58" r="13" fill="#3DB89F" opacity=".75" />
            <rect x={18 + k * 80} y="64" width="4" height="16" fill="#2E8F7B" opacity=".75" />
            <circle cx={64 + k * 80} cy="64" r="9" fill="#3DB89F" opacity=".5" />
            <rect x={62 + k * 80} y="68" width="4" height="12" fill="#2E8F7B" opacity=".5" />
          </g>
        ))}
      </g>
      <rect x="0" y="80" width="200" height="20" fill="#1A1442" opacity=".28" />
      <line x1="-10" y1="91" x2="210" y2="91" stroke="#fff" strokeWidth="2.2" strokeDasharray="10 8" className="sc-ties" />
      <g className="sc-bob">
        <rect x="40" y="44" width="108" height="34" rx="8" fill="#fff" />
        <rect x="40" y="63" width="108" height="6" fill="#00C2A8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={48 + i * 19} y="50" width="14" height="10" rx="2" fill="#6C5CE7" opacity=".4" />
        ))}
        <circle cx="145" cy="72" r="2.5" fill="#FFC93C" />
      </g>
      {[64, 124].map((x) => (
        <g key={x} transform={`translate(${x} 79)`}>
          <g className="sc-wheel">
            <circle r="7" fill="#1A1442" />
            <circle r="3" fill="#fff" />
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#1A1442" strokeWidth="1.4" />
          </g>
        </g>
      ))}
    </svg>
  )
}

function CabScene() {
  return (
    <svg {...SVG_PROPS}>
      <circle cx="170" cy="22" r="12" fill="#fff" opacity=".7" />
      <g className="sc-scroll">
        {[0, 1, 2, 3, 4].map((k) => (
          <g key={k} fill="#E6B84A" opacity=".55">
            <rect x={k * 80} y="50" width="14" height="30" />
            <rect x={20 + k * 80} y="40" width="18" height="40" />
            <rect x={44 + k * 80} y="56" width="12" height="24" />
          </g>
        ))}
      </g>
      <rect x="0" y="80" width="200" height="20" fill="#1A1442" opacity=".22" />
      <line x1="-10" y1="91" x2="210" y2="91" stroke="#fff" strokeWidth="2.2" strokeDasharray="10 8" className="sc-ties" />
      {[44, 54, 64].map((y, i) => (
        <line key={y} className="sc-speed" x1="8" y1={y} x2="34" y2={y} stroke="#fff" strokeWidth="2" strokeLinecap="round" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
      <g className="sc-bob">
        <path d="M44 76 L44 64 Q44 59 50 57 L66 55 L76 43 Q78 41 82 41 L116 41 Q120 41 122 43 L132 55 L150 59 Q156 61 156 67 L156 76 Z" fill="#FF6B4A" />
        <path d="M70 55 L78 45 L96 45 L96 55Z" fill="#fff" opacity=".88" />
        <path d="M100 45 L116 45 L126 55 L100 55Z" fill="#fff" opacity=".88" />
        <rect x="92" y="32" width="20" height="9" rx="2" fill="#1A1442" />
        <text x="102" y="39" textAnchor="middle" fontSize="5.4" fontWeight="700" fill="#FFC93C" fontFamily="Inter, sans-serif">TAXI</text>
        <circle cx="153" cy="66" r="3" fill="#FFF3C4" />
      </g>
      {[68, 134].map((x) => (
        <g key={x} transform={`translate(${x} 77)`}>
          <g className="sc-wheel">
            <circle r="8" fill="#1A1442" />
            <circle r="3.4" fill="#fff" />
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#1A1442" strokeWidth="1.4" />
          </g>
        </g>
      ))}
    </svg>
  )
}

const STAR = 'M0 -6 Q0 0 6 0 Q0 0 0 6 Q0 0 -6 0 Q0 0 0 -6Z'

function PackageScene() {
  return (
    <svg {...SVG_PROPS}>
      {[[46, 32], [156, 38], [150, 76], [52, 70], [100, 18]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path className="sc-twinkle" d={STAR} fill="#fff" style={{ animationDelay: `${i * 0.4}s` }} />
        </g>
      ))}
      <ellipse className="sc-shadow" cx="100" cy="85" rx="26" ry="4" fill="#1A1442" opacity=".2" />
      <g className="sc-hop">
        <path d="M90 46 v-7 a4 4 0 0 1 4 -4 h12 a4 4 0 0 1 4 4 v7" fill="none" stroke="#1A1442" strokeWidth="3.5" />
        <rect x="72" y="46" width="56" height="38" rx="8" fill="#FF6B4A" />
        <rect x="88" y="46" width="5" height="38" fill="#fff" opacity=".35" />
        <rect x="107" y="46" width="5" height="38" fill="#fff" opacity=".35" />
        <circle cx="122" cy="56" r="4" fill="#FFC93C" />
      </g>
    </svg>
  )
}

function ActivityScene() {
  const rim = [0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
    const a = (deg * Math.PI) / 180
    return { x: +(30 * Math.cos(a)).toFixed(1), y: +(30 * Math.sin(a)).toFixed(1) }
  })
  const colors = ['#FF6B4A', '#FFC93C', '#00C2A8', '#6C5CE7']
  return (
    <svg {...SVG_PROPS}>
      {[[22, 20], [176, 28], [34, 74], [170, 70], [150, 12]].map(([x, y], i) => (
        <circle key={i} className="sc-star" cx={x} cy={y} r="2" fill={colors[i % 4]} style={{ animationDelay: `${i * 0.45}s` }} />
      ))}
      <path d="M100 52 L80 92 M100 52 L120 92 M70 92 H130" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(100 52)">
        <g className="sc-spin">
          <circle r="30" fill="none" stroke="#fff" strokeWidth="2.5" />
          {rim.map((p, i) => (
            <line key={`l${i}`} x1="0" y1="0" x2={p.x} y2={p.y} stroke="#fff" strokeWidth="1.2" opacity=".8" />
          ))}
          {rim.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="4.5" fill={colors[i % 4]} stroke="#fff" strokeWidth="1.2" />
          ))}
          <circle r="4" fill="#fff" />
        </g>
      </g>
    </svg>
  )
}

function InsuranceScene() {
  return (
    <svg {...SVG_PROPS}>
      {[0, 1].map((i) => (
        <circle key={i} className="sc-ring" cx="100" cy="52" r="24" fill="none" stroke="#fff" strokeWidth="2" style={{ animationDelay: `${i * 1.2}s` }} />
      ))}
      <path d="M100 22 L126 31 V53 Q126 72 100 83 Q74 72 74 53 V31 Z" fill="#fff" />
      <path className="sc-check" d="M89 53 L97 61 L112 44" fill="none" stroke="#00A896" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ---------- The cards ---------- */

const SERVICES: Service[] = [
  {
    id: 'flights', title: 'Flights', tagline: 'Fly anywhere in India', tint: 'tint-sky', scene: <FlightScene />,
    perks: ['Compare fares across airlines', 'Book for the whole group together', 'Fares counted against your trip budget'],
  },
  {
    id: 'trains', title: 'Trains', tagline: 'Rail journeys, sorted', tint: 'tint-peach', scene: <TrainScene />,
    perks: ['Search routes and seat availability', 'Group bookings in one place', 'Travel dates synced with your plan'],
  },
  {
    id: 'hotels', title: 'Hotels', tagline: 'Stays that fit the budget', tint: 'tint-night', scene: <HotelScene />,
    perks: ['Stays matched to your daily budget', 'Share options and vote as a group', 'Check-in dates follow your trip'],
  },
  {
    id: 'buses', title: 'Buses', tagline: 'Overnight and day rides', tint: 'tint-mint', scene: <BusScene />,
    perks: ['Seat selection for the group', 'Compare operators and timings', 'Boarding details in your trip'],
  },
  {
    id: 'cabs', title: 'Cabs', tagline: 'Airport and local rides', tint: 'tint-sun', scene: <CabScene />,
    perks: ['Airport and station pickups', 'Day-wise local cab plans', 'Split the fare with friends'],
  },
  {
    id: 'packages', title: 'Holiday Packages', tagline: 'All-in-one getaways', tint: 'tint-rose', scene: <PackageScene />,
    perks: ['Ready-made trips by destination', 'Customize days and budget', 'One shared booking for everyone'],
  },
  {
    id: 'activities', title: 'Activities', tagline: 'Things to do, tickets', tint: 'tint-lilac', scene: <ActivityScene />,
    perks: ['Tickets for attractions and tours', 'Pick by interests of the group', 'Added straight to your daily plan'],
  },
  {
    id: 'insurance', title: 'Travel Insurance', tagline: 'Travel with peace of mind', tint: 'tint-teal', scene: <InsuranceScene />,
    perks: ['Cover for the whole group', 'Simple plans for domestic trips', 'Policy details kept with your trip'],
  },
]

function ServiceCard({ svc, index, onOpen }: { svc: Service; index: number; onOpen: (s: Service, el: HTMLElement) => void }) {
  const ref = useRef<HTMLButtonElement>(null)

  // Gentle 3D tilt and a moving highlight that follow the mouse
  function handleMove(e: PointerEvent<HTMLButtonElement>) {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${((px - 0.5) * 10).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${((0.5 - py) * 8).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }

  function handleLeave() {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }

  return (
    <li className="svc-item" style={{ ['--i' as string]: index }}>
      <button
        ref={ref}
        type="button"
        className="svc-card"
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={(e) => onOpen(svc, e.currentTarget)}
        aria-haspopup="dialog"
        aria-label={`${svc.title} — upcoming`}
      >
        <span className={`svc-scene ${svc.tint}`}>
          {svc.scene}
          <span className="svc-badge"><i /> Upcoming</span>
        </span>
        <span className="svc-body">
          <strong>{svc.title}</strong>
          <span>{svc.tagline}</span>
        </span>
        <span className="svc-open" aria-hidden="true">Open <b>→</b></span>
      </button>
    </li>
  )
}

function BookingCards() {
  const [active, setActive] = useState<Service | null>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  function open(svc: Service, trigger: HTMLElement) {
    returnFocus.current = trigger
    setActive(svc)
  }

  function close() {
    setActive(null)
    returnFocus.current?.focus()
  }

  // While the dialog is open: Esc closes it, the page behind does not scroll
  useEffect(() => {
    if (!active) return
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActive(null)
        returnFocus.current?.focus()
      }
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [active])

  return (
    <section className="svc" aria-labelledby="svc-heading">
      <div className="svc-head">
        <h2 className="section-label" id="svc-heading">Book your journey</h2>
        <p className="svc-sub">Flights, trains, stays and more — all arriving in TripSync soon.</p>
      </div>

      <ul className="svc-grid">
        {SERVICES.map((s, i) => (
          <ServiceCard key={s.id} svc={s} index={i} onOpen={open} />
        ))}
      </ul>

      {active && (
        <div className="svc-backdrop" onClick={close}>
          <div
            className="svc-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="svc-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`svc-modal-scene ${active.tint}`}>{active.scene}</div>
            <div className="svc-modal-body">
              <span className="svc-pill"><i /> Upcoming</span>
              <h3 id="svc-modal-title">{active.title}: coming soon</h3>
              <p>We’re getting this ready. Here’s what you can look forward to:</p>
              <ul className="svc-perks">
                {active.perks.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <button ref={closeBtn} type="button" className="btn-primary svc-close" onClick={close}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default BookingCards
