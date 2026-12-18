import type { CSSProperties } from 'react'
import hero from '../assets/images/hero-kitchen.png'
import { Link } from 'react-router-dom'

const specks = Array.from({ length: 20 }, (_, index) => ({
  left: `${4 + ((index * 37) % 92)}%`, top: `${8 + ((index * 29) % 80)}%`,
  animationDuration: `${6 + (index % 9)}s`, animationDelay: `${-((index * 7) % 14)}s`,
} satisfies CSSProperties))

export default function Hero() {
  return <section className="hero" id="top" aria-labelledby="hero-title"><img className="hero-image" src={hero} alt="A warm winter kitchen with a softly lit window" fetchPriority="high" /><div className="hero-wash" /><div className="candle-glow" aria-hidden="true" /><div className="hero-specks" aria-hidden="true">{specks.map((style, i) => <span key={i} style={style} />)}</div><div className="hero-content"><p className="eyebrow hero-intro"><span className="eyebrow-line" />A place for what matters</p><h1 id="hero-title">Some things are worth <em>carrying forward.</em></h1><p className="hero-copy">STILL helps you keep the memories, recipes and traditions of the people you love, and continue them only if and how you choose.</p><div className="hero-actions"><Link className="button button-primary" to="/preserve">Preserve a memory <span aria-hidden="true">&#8594;</span></Link><a className="button button-quiet" href="#how-it-works">See how it works <span aria-hidden="true">&#8595;</span></a></div><div className="hero-note"><span aria-hidden="true">&#10038;</span> A little more room for the things you carry</div></div></section>
}
