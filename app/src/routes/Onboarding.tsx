import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wordmark } from '../components/Wordmark'
import { Button } from '../components/ui/Button'
import { ambitionOptions, backgroundOptions, goalOptions } from '../data/course'
import { useSession, type Profile } from '../state/session'
import './Auth.css'

type StepKey = 'goal' | 'background' | 'ambition'

type Step = {
  key: StepKey
  eyebrow: string
  question: string
  why: string
  options: { id: string; label: string; detail: string }[]
}

const steps: Step[] = [
  {
    key: 'goal',
    eyebrow: 'What you are aiming at',
    question: 'Which seat do you want to be sitting in?',
    why: 'This decides which briefs you get and which mentor reviews your work. You can change it later.',
    options: goalOptions,
  },
  {
    key: 'background',
    eyebrow: 'Where you are starting from',
    question: 'How much have you shipped before?',
    why: 'Nobody is filtered out by this answer. It sets how much scaffolding you get in the first two weeks.',
    options: backgroundOptions,
  },
  {
    key: 'ambition',
    eyebrow: 'What you want to build',
    question: 'Do you already have something in mind?',
    why: 'Your cohort uses this to find collaborators. "I do not know yet" is a real answer at this point.',
    options: ambitionOptions,
  },
]

export function Onboarding() {
  const [step, setStep] = useState(0)
  const { state, dispatch } = useSession()
  const navigate = useNavigate()

  const current = steps[step]
  const chosen = state.profile[current.key as keyof Profile] as string | undefined
  const isLast = step === steps.length - 1

  function next() {
    if (!chosen) return
    if (isLast) {
      dispatch({ type: 'finish-onboarding' })
      navigate('/preview')
    } else {
      setStep((s) => s + 1)
    }
  }

  return (
    <div className="vs-auth">
      <header className="vs-auth__bar">
        <Wordmark />
        <div className="vs-onb__steps" aria-label={`Step ${step + 1} of ${steps.length}`}>
          <span className="vs-eyebrow vs-eyebrow--on-ink">
            Step {String(step + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
          </span>
          {steps.map((s, i) => (
            <span key={s.key} className={`vs-onb__tick${i <= step ? ' vs-onb__tick--on' : ''}`} />
          ))}
        </div>
      </header>

      <main className="vs-auth__body vs-auth__body--single">
        <div key={current.key} className="vs-rise">
          <span className="vs-eyebrow vs-eyebrow--you">{current.eyebrow}</span>
          <h1 className="vs-display vs-display--xl vs-onb__question">{current.question}</h1>
          <p className="vs-onb__why">{current.why}</p>

          <fieldset className="vs-onb__options">
            <legend className="vs-visually-hidden">{current.question}</legend>
            {current.options.map((option) => (
              <label className="vs-onb__option" key={option.id}>
                <input
                  type="radio"
                  name={current.key}
                  value={option.id}
                  checked={chosen === option.label}
                  onChange={() =>
                    dispatch({ type: 'set-onboarding', patch: { [current.key]: option.label } })
                  }
                />
                <span className="vs-onb__option-label">{option.label}</span>
                <span className="vs-onb__option-detail">{option.detail}</span>
              </label>
            ))}
          </fieldset>

          <div className="vs-onb__actions">
            <Button
              tone="quiet"
              onClick={() => (step === 0 ? navigate('/') : setStep((s) => s - 1))}
            >
              {step === 0 ? 'Back to sign in' : 'Previous'}
            </Button>
            <Button tone="primary" size="lg" onClick={next} disabled={!chosen}>
              {isLast ? 'See your cohort’s course' : 'Continue'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}
