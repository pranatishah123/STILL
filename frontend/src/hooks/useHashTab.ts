import { useCallback, useEffect, useState } from 'react'

export const panelIds = ['why', 'experiences', 'how-it-works', 'privacy'] as const
export type PanelId = (typeof panelIds)[number]

function readHash(): PanelId {
  const value = window.location.hash.slice(1)
  return panelIds.includes(value as PanelId) ? (value as PanelId) : 'why'
}

export default function useHashTab() {
  const [activeTab, setActiveTab] = useState<PanelId>(readHash)
  useEffect(() => {
    const syncHash = () => setActiveTab(readHash())
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [])
  const selectTab = useCallback((tab: PanelId) => {
    setActiveTab(tab)
    if (window.location.hash !== `#${tab}`) window.history.pushState(null, '', `#${tab}`)
  }, [])
  return { activeTab, selectTab }
}
