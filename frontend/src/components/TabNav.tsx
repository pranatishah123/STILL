import type { KeyboardEvent } from 'react'
import { panelIds, type PanelId } from '../hooks/useHashTab'

const tabs: { id: PanelId; label: string }[] = [
  { id: 'why', label: 'Why STILL' }, { id: 'experiences', label: 'Experiences' },
  { id: 'how-it-works', label: 'How it works' }, { id: 'privacy', label: 'Privacy' },
]
type TabNavProps = { activeTab: PanelId; onSelect: (tab: PanelId) => void }

export default function TabNav({ activeTab, onSelect }: TabNavProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = panelIds.indexOf(activeTab)
    let next: number | undefined
    if (event.key === 'ArrowRight') next = (index + 1) % panelIds.length
    if (event.key === 'ArrowLeft') next = (index - 1 + panelIds.length) % panelIds.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = panelIds.length - 1
    if (next !== undefined) {
      event.preventDefault()
      const id = panelIds[next]
      onSelect(id)
      document.getElementById(`tab-${id}`)?.focus()
    }
  }
  return <header className="site-nav"><nav className="nav-inner" aria-label="Main navigation"><a className="wordmark" href="#top" aria-label="STILL home">STILL<span>.</span></a><div className="nav-right"><div className="tab-list" role="tablist" aria-label="STILL sections">{tabs.map((tab) => <button className={`nav-tab${activeTab === tab.id ? ' active' : ''}`} type="button" role="tab" id={`tab-${tab.id}`} aria-selected={activeTab === tab.id} aria-controls="tab-panel" tabIndex={activeTab === tab.id ? 0 : -1} key={tab.id} onClick={() => onSelect(tab.id)} onKeyDown={handleKeyDown}>{tab.label}</button>)}</div><button className="button button-primary nav-cta" type="button">Preserve a memory <span aria-hidden="true">&#8599;</span></button></div></nav></header>
}
