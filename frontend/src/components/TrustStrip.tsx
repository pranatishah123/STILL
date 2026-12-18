const promises = [
  { text: 'Your memories stay private', icon: <><path d="M12 3 5 6v5c0 4.7 3 8.2 7 10 4-1.8 7-5.3 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></> },
  { text: 'Nothing is saved until you confirm', icon: <><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 4h4"/></> },
  { text: 'Nothing happens without your approval', icon: <><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/></> },
]

export default function TrustStrip() {
  return <section className="trust-strip" id="privacy" aria-label="Your choices and privacy"><div className="trust-inner">{promises.map((item) => <div className="trust-item" key={item.text}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{item.icon}</svg><span>{item.text}</span></div>)}</div></section>
}
