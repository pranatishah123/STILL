import kitchen from '../assets/images/old-kitchen.png'
import Reveal from './Reveal'

export default function WhySection() {
  return <section className="why section-wrap" id="why"><Reveal className="why-photo"><img src={kitchen} alt="A familiar old kitchen, full of the traces of everyday life" loading="lazy" /><span className="photo-caption">The little things stay with us</span></Reveal><Reveal className="why-copy" delay={120}><p className="eyebrow"><span className="eyebrow-line" />Why STILL exists</p><h2>Love lives in the <em>little things.</em></h2><p>Losing someone isn't only losing the person. It's the little things they did, the knowledge they carried and the traditions they kept. STILL helps you hold on to those, at your own pace.</p><a className="text-link" href="#how-it-works">A gentler way to remember <span aria-hidden="true">&#8599;</span></a></Reveal><span className="section-number" aria-hidden="true">01 / 03</span></section>
}
