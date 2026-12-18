import { useEffect, useRef, useState } from 'react'

export default function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [isInView, setIsInView] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (!('IntersectionObserver' in window)) { setIsInView(true); return }
    try {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { setIsInView(true); observer.unobserve(node) }
      }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' })
      observer.observe(node)
      return () => observer.disconnect()
    } catch {
      setIsInView(true)
    }
  }, [])
  return { ref, isInView }
}
