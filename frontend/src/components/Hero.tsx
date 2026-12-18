import hero from '../assets/images/hero-kitchen.png'

type HeroProps = { onHowItWorks: () => void }

export default function Hero({ onHowItWorks }: HeroProps) {
  return <section className="hero" id="top" aria-labelledby="hero-title"><img className="hero-image" src={hero} alt="A warm winter kitchen with a softly lit window" fetchPriority="high" /><div className="hero-wash" /><div className="candle-glow" aria-hidden="true" /><div className="hero-specks" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <span key={i} />)}</div><div className="hero-content"><p className="eyebrow hero-intro"><span className="eyebrow-line" />A place for what matters</p><h1 id="hero-title">Some things are worth <em>carrying forward.</em></h1><p className="hero-copy">STILL helps you keep the memories, recipes and traditions of the people you love, and continue them only if and how you choose.</p><div className="hero-actions"><button className="button button-primary" type="button">Preserve a memory <span aria-hidden="true">&#8599;</span></button><button className="button button-quiet" type="button" onClick={onHowItWorks}>See how it works <span aria-hidden="true">&#8595;</span></button></div><div className="hero-note"><span aria-hidden="true">&#10038;</span> A little more room for the things you carry</div></div><div className="hero-index" aria-hidden="true">01 <span /> 04</div></section>
}
