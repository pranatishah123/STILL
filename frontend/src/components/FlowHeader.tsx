import { Link } from 'react-router-dom'

export default function FlowHeader() {
  return <header className="flow-header"><Link className="wordmark" to="/" aria-label="STILL home">STILL<span>.</span></Link></header>
}
