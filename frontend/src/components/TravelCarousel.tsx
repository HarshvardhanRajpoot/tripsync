import { useEffect, useState } from 'react'

// To use real photos, put them in public/travel/ and change the src values.
const slides = [
  { src: '/travel/mountains.svg', title: 'Himalayan mornings', place: 'Himachal Pradesh' },
  { src: '/travel/beach.svg', title: 'Sunsets by the sea', place: 'Goa' },
  { src: '/travel/desert.svg', title: 'Golden dunes', place: 'Rajasthan' },
  { src: '/travel/backwaters.svg', title: 'Slow boat days', place: 'Kerala' },
]

function TravelCarousel() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => setActive((active + 1) % slides.length), 4500)
    return () => window.clearTimeout(id)
  }, [active, paused])

  return (
    <div className="carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {slides.map((s, i) => (
        <figure key={s.src} className={i === active ? 'slide slide-active' : 'slide'} aria-hidden={i !== active}>
          <img src={s.src} alt={s.title} />
          <figcaption><strong>{s.title}</strong><span>{s.place}</span></figcaption>
        </figure>
      ))}
      <span className="plane" aria-hidden="true">✈️</span>
      <div className="carousel-dots">
        {slides.map((s, i) => (
          <button key={s.src} type="button" aria-label={`Show ${s.place}`}
            className={i === active ? 'on' : ''} onClick={() => setActive(i)} />
        ))}
      </div>
    </div>
  )
}

export default TravelCarousel
