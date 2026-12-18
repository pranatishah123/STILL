import Reveal from './Reveal'

const promises = [
  { text: 'Your memories stay private', icon: <><path d="M12 3 5 6v5c0 4.7 3 8.2 7 10 4-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></> },
  { text: 'Nothing is saved until you confirm', icon: <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></> },
  { text: 'Nothing happens without your approval', icon: <><path d="M7 10v10H4a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h3Zm0 10h9.4a2 2 0 0 0 1.9-1.4l2.1-6.2A2 2 0 0 0 18.5 10H14l.7-3.4A2.2 2.2 0 0 0 12.5 4L7 10v10Z"/></> },
]

export default function TrustStrip() {
  return <section className="trust-strip section-wrap" id="privacy" aria-label="Your choices and privacy"><div className="trust-inner">{promises.map((item, index) => <Reveal as="div" className="trust-item" delay={index * 120} key={item.text}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg><span>{item.text}</span></Reveal>)}</div></section>
}
