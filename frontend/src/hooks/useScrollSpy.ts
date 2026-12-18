import { useEffect, useState } from 'react'

const sectionIds = ['why', 'experiences', 'how-it-works', 'privacy']

export default function useScrollSpy() {
  const [activeId, setActiveId] = useState('why')
  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null)
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
      if (visible[0]?.target instanceof HTMLElement) setActiveId(visible[0].target.id)
    }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75] })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (window.location.hash !== `#${activeId}`) window.history.replaceState(null, '', `#${activeId}`)
  }, [activeId])
  return activeId
}
