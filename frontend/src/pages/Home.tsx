import Nav from '../components/Nav'
import Hero from '../components/Hero'
import WhySection from '../components/WhySection'
import ExperienceCards from '../components/ExperienceCards'
import TraditionsEngine from '../components/TraditionsEngine'
import TrustStrip from '../components/TrustStrip'
import QuoteSection from '../components/QuoteSection'
import Footer from '../components/Footer'
import BackToTop from '../components/BackToTop'

function Divider() {
  return <div className="ornamental-divider" aria-hidden="true"><span /><svg viewBox="0 0 40 16" fill="none"><path d="M2 8h11m14 0h11M20 2c-2.6 2.6-2.6 9.4 0 12m0-12c2.6 2.6 2.6 9.4 0 12m-5-4c2.2-1 2.8-3 5-4 2.2 1 2.8 3 5 4" stroke="currentColor" strokeWidth=".8" /></svg><span /></div>
}

export default function Home() {
  return <><Nav /><main><Hero /><Divider /><WhySection /><Divider /><ExperienceCards /><Divider /><TraditionsEngine /><Divider /><TrustStrip /><Divider /><QuoteSection /></main><Footer /><BackToTop /></>
}
