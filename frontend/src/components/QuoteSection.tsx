import lights from '../assets/images/tree-lights.png'
import { useEffect, useRef, useState } from 'react'

export default function QuoteSection() {
  const quote = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const target = quote.current
    if (!target || !('IntersectionObserver' in window)) { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { threshold: 0.2 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])
  return <section className="quote-section" ref={quote}><img src={lights} alt="Soft candlelike lights glowing on a winter tree" loading="lazy" /><div className="quote-overlay" /><div className={`quote-content quote-reveal${visible ? ' is-visible' : ''}`}><span className="quote-mark" aria-hidden="true">&#8220;</span><blockquote>Remembering should be enough.<br />Continuing should always be a choice.</blockquote><span className="quote-rule" /></div></section>
}
