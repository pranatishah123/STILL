import { Link } from 'react-router-dom'
import FlowHeader from '../components/FlowHeader'

export default function Choose() {
  return <div className="flow-page"><FlowHeader /><main className="flow-main"><section className="flow-panel choose-panel"><p className="eyebrow"><span className="eyebrow-line" />Whenever you're ready</p><h1>Preserve, Continue or Adapt: coming next</h1><p className="flow-intro">Your memory is saved here for you to return to.</p><Link className="button button-primary" to="/">Back to STILL <span aria-hidden="true">&#8594;</span></Link></section></main></div>
}
