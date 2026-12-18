import { useEffect, useState } from 'react'

export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 520)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return <a className={`back-to-top${visible ? ' is-visible' : ''}`} href="#top" aria-label="Back to top" tabIndex={visible ? 0 : -1}>↑</a>
}
