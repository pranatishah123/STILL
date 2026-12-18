import letter from '../assets/images/handwritten-letter.png'
import dough from '../assets/images/dough-hands.png'
import frost from '../assets/images/frost.jpg'
import Reveal from './Reveal'

const cards = [
  { title: 'Remember', line: 'Keep the stories, photos and recipes that matter.', image: letter, alt: 'A handwritten letter kept as a treasured memory', number: '01' },
  { title: 'Continue', line: "Preserve, continue or adapt a tradition. It's always your choice.", image: dough, alt: 'Hands gently preparing dough for a family recipe', number: '02' },
  { title: 'Navigate', line: 'Take difficult occasions one small step at a time.', image: frost, alt: 'Winter frost resting quietly on a window', number: '03' },
]

export default function ExperienceCards() {
  return <section className="experiences section-wrap" id="experiences"><Reveal className="section-heading"><div><p className="eyebrow"><span className="eyebrow-line" />A companion, in your own way</p><h2>There is no one way <em>to remember.</em></h2></div><p className="heading-aside">Some days you may want to revisit a story. Other days, simply let it rest.</p></Reveal><div className="experience-grid">{cards.map((card, i) => <Reveal as="article" className="experience-card" delay={i * 140} key={card.title}><div className="card-image"><img src={card.image} alt={card.alt} loading="lazy" /><span className="card-number">{card.number}</span></div><div className="card-copy"><h3>{card.title}</h3><p>{card.line}</p><span className="card-arrow" aria-hidden="true">&#8594;</span></div></Reveal>)}</div><span className="section-number" aria-hidden="true">02 / 03</span></section>
}
