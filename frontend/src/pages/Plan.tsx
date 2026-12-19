import { Link } from 'react-router-dom'
import FlowHeader from '../components/FlowHeader'
import ProgressTrail from '../components/ProgressTrail'

export default function Plan() {
  return <div className="flow-page"><FlowHeader/><main className="flow-main"><section className="flow-panel choose-panel plan-panel"><ProgressTrail current="Plan"/><p className="eyebrow"><span className="eyebrow-line"/>A gentle next step</p><h1>Your gentle plan is coming next</h1><p className="flow-intro">Your memories stay yours. You can return whenever you're ready.</p><Link className="button button-secondary" to="/choose">Back to Choose</Link></section></main></div>
}
