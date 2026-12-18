import useScrollSpy from '../hooks/useScrollSpy'

const links = [
  { id: 'why', label: 'Why STILL' }, { id: 'experiences', label: 'Experiences' },
  { id: 'how-it-works', label: 'How it works' }, { id: 'privacy', label: 'Privacy' },
]

export default function Nav() {
  const activeId = useScrollSpy()
  return <header className="site-nav"><nav className="nav-inner" aria-label="Main navigation"><a className="wordmark" href="#top" aria-label="STILL home">STILL<span>.</span></a><div className="nav-right"><div className="nav-links">{links.map((link) => <a key={link.id} href={`#${link.id}`} className={activeId === link.id ? 'active' : ''} aria-current={activeId === link.id ? 'location' : undefined}>{link.label}</a>)}</div><a className="button button-primary nav-cta" href="#how-it-works">Preserve a memory <span aria-hidden="true">&#8594;</span></a></div></nav></header>
}
