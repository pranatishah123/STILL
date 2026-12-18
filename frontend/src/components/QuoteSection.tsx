import lights from '../assets/images/tree-lights.png'

export default function QuoteSection() {
  return <section className="quote-section"><img src={lights} alt="Soft candlelike lights glowing on a winter tree" loading="lazy" /><div className="quote-overlay" /><div className="quote-content reveal"><span className="quote-mark" aria-hidden="true">“</span><blockquote>Remembering should be enough.<br />Continuing should always be a choice.</blockquote><span className="quote-rule" /></div></section>
}
