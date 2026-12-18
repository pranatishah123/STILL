import lights from '../assets/images/tree-lights.png'
import Reveal from './Reveal'

export default function QuoteSection() {
  return <section className="quote-section" id="quote"><img src={lights} alt="Soft candlelike lights glowing on a winter tree" loading="lazy" /><div className="quote-overlay" /><Reveal className="quote-content"><span className="quote-mark" aria-hidden="true">&#8220;</span><blockquote><span className="quote-line">Remembering should be enough.</span><span className="quote-line" style={{ transitionDelay: '180ms' }}>Continuing should always be a choice.</span></blockquote><span className="quote-rule" /></Reveal></section>
}
