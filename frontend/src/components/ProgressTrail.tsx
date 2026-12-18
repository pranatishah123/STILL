export type ProgressStep = 'Remember' | 'Review' | 'Choose' | 'Plan'

const steps: ProgressStep[] = ['Remember', 'Review', 'Choose', 'Plan']

type ProgressTrailProps = { current: ProgressStep }

export default function ProgressTrail({ current }: ProgressTrailProps) {
  return <nav className="progress-trail" aria-label="Memory flow progress"><ol>{steps.map((step, index) => <li key={step} className={step === current ? 'is-current' : ''} aria-current={step === current ? 'step' : undefined}><span className="progress-dot" aria-hidden="true" />{step}{index < steps.length - 1 && <span className="progress-separator" aria-hidden="true">&#8250;</span>}</li>)}</ol></nav>
}
