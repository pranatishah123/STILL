import { useEffect, useRef, useState, type ComponentType } from 'react'
import TabNav from '../components/TabNav'
import Hero from '../components/Hero'
import WhySection from '../components/WhySection'
import ExperienceCards from '../components/ExperienceCards'
import TraditionsEngine from '../components/TraditionsEngine'
import TrustStrip from '../components/TrustStrip'
import QuoteSection from '../components/QuoteSection'
import Footer from '../components/Footer'
import useHashTab, { type PanelId } from '../hooks/useHashTab'

const panels: Record<PanelId, ComponentType> = { why: WhySection, experiences: ExperienceCards, 'how-it-works': TraditionsEngine, privacy: TrustStrip }

function Divider() {
  return <div className="ornamental-divider" aria-hidden="true"><span /><svg viewBox="0 0 40 16" fill="none"><path d="M2 8h11m14 0h11M20 2c-2.6 2.6-2.6 9.4 0 12m0-12c2.6 2.6 2.6 9.4 0 12m-5-4c2.2-1 2.8-3 5-4 2.2 1 2.8 3 5 4" stroke="currentColor" strokeWidth=".8" /></svg><span /></div>
}

export default function Home() {
  const { activeTab, selectTab } = useHashTab()
  const panelArea = useRef<HTMLDivElement>(null)
  const initialScrollHandled = useRef(false)
  const [renderedTab, setRenderedTab] = useState(activeTab)
  const [isLeaving, setIsLeaving] = useState(false)
  const Panel = panels[renderedTab]
  useEffect(() => {
    if (activeTab === renderedTab) return
    setIsLeaving(true)
    const timer = window.setTimeout(() => {
      setRenderedTab(activeTab)
      setIsLeaving(false)
    }, 150)
    return () => window.clearTimeout(timer)
  }, [activeTab, renderedTab])
  useEffect(() => {
    const area = panelArea.current
    if (!initialScrollHandled.current) {
      initialScrollHandled.current = true
      if (!window.location.hash) return
    }
    if (area) {
      const rect = area.getBoundingClientRect()
      if (rect.top < 0 || rect.top > window.innerHeight) area.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [activeTab])
  return <><TabNav activeTab={activeTab} onSelect={selectTab} /><main><Hero onHowItWorks={() => selectTab('how-it-works')} /><Divider /><div className="panel-area" ref={panelArea}><section id="tab-panel" role="tabpanel" aria-labelledby={`tab-${renderedTab}`} aria-hidden={isLeaving} tabIndex={isLeaving ? -1 : 0} key={renderedTab} className={`active-panel${isLeaving ? ' panel-exit' : ''}`}><Panel /></section></div><Divider /><QuoteSection /><Footer /></main></>
}
