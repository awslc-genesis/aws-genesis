import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'

import { cn } from '@/utils/cn'
import { fieldErrors } from '@/utils/fieldErrors'

import { memberCount, memberFields, submitRegistration, toRows, visibleFields } from '../registration'
import { flatValues, registrationSchema, stepSchema } from '../schema'
import Question from './RegistrationQuestion'

// Errors for one step's questions, keyed by input name; empty when all is fine.
const stepErrors = (step, form, values) => {
  const result = stepSchema(step, form, values).safeParse(flatValues(values))
  return result.success ? {} : fieldErrors(result.error)
}

// Copies `values` with one answer changed; `name` may be "members.0.email".
function withValue(values, name, value) {
  const [root, index, key] = name.split('.')
  if (!key) return { ...values, [root]: value }
  const list = [...(values[root] ?? [])]
  list[index] = { ...list[index], [key]: value }
  return { ...values, [root]: list }
}

// The registration sheet: tabs along the top, one step at a time, a Review
// step at the end, then it's sent to the event's tab in Google Sheets.
export default function RegistrationForm({ event }) {
  const form = event.registration.form
  const steps = useMemo(() => [...form, { title: 'Review', review: true, fields: [] }], [form])
  const formId = `reg-${event.slug}`

  const [values, setValues] = useState({})
  const [errors, setErrors] = useState({})
  // Questions left at least once; they are re-checked as their answers change.
  const [touched, setTouched] = useState({})
  const [current, setCurrent] = useState(0)
  // The furthest step reached, so the tabs can jump back (never ahead).
  const [reached, setReached] = useState(0)
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'failed' | 'limited' | 'closed'
  const [id] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`)
  const sheet = useRef(null)
  const trap = useRef(null)

  const step = steps[current]
  const last = current === steps.length - 1

  const recheck = (name, answers) => {
    const message = stepErrors(step, form, answers)[name]
    setErrors(previous => (previous[name] === message ? previous : { ...previous, [name]: message }))
  }

  const setValue = (name, value) => {
    const next = withValue(values, name, value)
    setValues(next)
    if (touched[name] || errors[name]) recheck(name, next)
  }

  const leave = name => {
    setTouched(previous => (previous[name] ? previous : { ...previous, [name]: true }))
    recheck(name, values)
  }

  const scrollToSheet = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    sheet.current?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' })
  }

  const goTo = index => {
    setCurrent(index)
    setReached(r => Math.max(r, index))
    setErrors({})
    scrollToSheet()
  }

  // Checks every step up to `upTo`; stops on the first one with a problem.
  const firstInvalidStep = upTo => {
    for (let i = 0; i <= upTo; i++) {
      if (steps[i].review) continue
      const found = stepErrors(steps[i], form, values)
      if (Object.keys(found).length > 0) return { index: i, found }
    }
    return null
  }

  const showErrors = ({ index, found }) => {
    setCurrent(index)
    setErrors(found)
    requestAnimationFrame(() => {
      const name = Object.keys(found)[0]
      sheet.current?.querySelector(`[name="${CSS.escape(name)}"]`)?.focus({ preventScroll: true })
      scrollToSheet()
    })
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!last) {
      const problem = firstInvalidStep(current)
      if (problem) return showErrors(problem)
      return goTo(current + 1)
    }
    if (status === 'sending' || status === 'closed') return
    const result = registrationSchema(form, values).safeParse(flatValues(values))
    if (!result.success) {
      const found = fieldErrors(result.error)
      // Keys follow the form's order, so the first one is on the earliest bad step.
      const [first] = Object.keys(found)
      const index = form.findIndex(s => first in stepSchema(s, form, values).shape)
      return showErrors({ index, found })
    }

    setStatus('sending')
    try {
      await submitRegistration({ event, form, values, id, website: trap.current?.value })
      setStatus('sent')
      scrollToSheet()
    } catch (error) {
      if (error.message === 'closed') {
        setStatus('closed')
        return
      }
      console.error('Registration not sent:', error)
      setStatus(error.message === 'rate_limited' ? 'limited' : 'failed')
    }
  }

  if (status === 'sent') {
    return (
      <div ref={sheet} role="status" className="scroll-mt-28 border border-ink/10 bg-white">
        <div className="flex flex-col items-start gap-5 p-8 sm:p-12">
          <span className="flex size-12 items-center justify-center rounded-full bg-ink text-paper">
            <Check className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <p className="type-h3">You’re registered for {event.title}.</p>
          <p className="type-body max-w-[48ch] text-ink/70">
            We saved your registration. Check the event page for updates.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div ref={sheet} className="scroll-mt-28">
      {/* Step tabs: done steps can be revisited, later ones unlock in order. */}
      <ol className="flex flex-wrap gap-1.5">
        {steps.map((s, i) => {
          const active = i === current
          const done = i <= reached && !active
          return (
            <li key={s.title}>
              <button
                type="button"
                disabled={i > reached || status === 'sending'}
                aria-current={active ? 'step' : undefined}
                onClick={() => {
                  if (i <= current) return goTo(i)
                  const problem = firstInvalidStep(i - 1)
                  if (problem) showErrors(problem)
                  else goTo(i)
                }}
                className={cn(
                  'flex min-h-11 items-center gap-2 rounded-none border px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                  active
                    ? 'border-ink bg-ink text-paper'
                    : done
                      ? 'border-ink/20 text-ink hover:border-ink/60'
                      : 'border-ink/10 text-ink/35',
                )}
              >
                <span className={cn('type-fine tabular-nums', active ? 'text-paper/55' : 'text-ink/40')}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="type-small truncate font-medium">{s.title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="mt-4 border border-ink/10 bg-white">
        <form
          method="post"
          inert={import.meta.env.SSR}
          noValidate
          onSubmit={onSubmit}
          className="relative flex flex-col px-5 py-5 sm:px-8 sm:py-6"
        >
          <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-3">
            <div>
              <p className="type-body font-medium">{step.title}</p>
              {(step.intro || step.review) && (
                <p className="type-fine mt-0.5 max-w-[52ch] text-ink/55">
                  {step.review ? 'Check your answers, then send. Use the tabs above to change anything.' : step.intro}
                </p>
              )}
            </div>
            <p className="type-fine shrink-0 pt-1 text-ink/45 tabular-nums">
              Step {current + 1} of {steps.length}
            </p>
          </div>

          {step.review ? (
            <dl className="mt-4 mb-5 grid gap-x-8 sm:grid-cols-2">
              {toRows(form, values).map(([label, answer]) => (
                <div key={label} className="border-b border-ink/10 py-2">
                  <dt className="type-fine text-ink/45">{label}</dt>
                  <dd className={cn('type-small mt-0.5 break-words', !answer && 'text-ink/35')}>{answer || '—'}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="mt-4 mb-5 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-4 sm:grid-cols-2">
              {visibleFields(step, values).map(field =>
                field.type === 'members' ? (
                  Array.from({ length: memberCount(field, form, values) }, (_, i) => (
                    <fieldset
                      key={`${field.name}-${i}`}
                      className={cn('min-w-0 sm:col-span-2', i > 0 && 'mt-4 border-t border-dashed border-ink/15 pt-6')}
                    >
                      <legend className="type-small flex items-center gap-2 font-medium">
                        <span
                          aria-hidden="true"
                          className="flex size-6 items-center justify-center rounded-full bg-ink type-fine text-paper tabular-nums"
                        >
                          {i + 1}
                        </span>
                        Member {i + 1}
                        {i === 0 && memberCount(field, form, values) > 1 && (
                          <span className="font-normal text-ink/45">· Team leader</span>
                        )}
                      </legend>
                      <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-4 sm:grid-cols-2">
                        {memberFields(field, i).map(sub => {
                          const name = `${field.name}.${i}.${sub.name}`
                          return (
                            <Question
                              key={name}
                              // Hints show once, under Member 1, not repeated for everyone.
                              field={i > 0 ? { ...sub, hint: undefined } : sub}
                              name={name}
                              value={values[field.name]?.[i]?.[sub.name]}
                              onValue={value => setValue(name, value)}
                              onLeave={() => leave(name)}
                              error={errors[name]}
                              values={values}
                              formId={formId}
                            />
                          )
                        })}
                      </div>
                    </fieldset>
                  ))
                ) : (
                  <Question
                    key={field.name}
                    field={field}
                    name={field.name}
                    value={values[field.name]}
                    onValue={value => setValue(field.name, value)}
                    onLeave={() => leave(field.name)}
                    error={errors[field.name]}
                    values={values}
                    formId={formId}
                  />
                ),
              )}
            </div>
          )}

          {/* Trap for spam bots: people never see or reach this field. */}
          <div aria-hidden="true" className="absolute size-px overflow-hidden [clip-path:inset(50%)]">
            <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="mt-auto flex flex-col-reverse gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            {current > 0 ? (
              <button type="button" disabled={status === 'sending'} onClick={() => goTo(current - 1)} className="btn btn-quiet -ml-3 self-start">
                <ArrowLeft aria-hidden="true" /> Back
              </button>
            ) : (
              <span />
            )}
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <p
                role="status"
                className={cn('type-small sm:max-w-[30ch] sm:text-right', status === 'idle' || status === 'sending' ? 'sr-only' : 'text-red-700')}
              >
                {status === 'failed' && 'Your registration wasn’t sent. Your answers are still here, so please try again.'}
                {status === 'closed' && 'Registration has closed for this event. Your answers were not submitted.'}
                {status === 'limited' && 'Too many registrations from this email for now. Please try again later.'}
                {status === 'sending' && 'Sending…'}
              </p>
              <button type="submit" disabled={status === 'sending' || (last && status === 'closed')} className="btn btn-dark w-full sm:w-auto">
                {last ? (status === 'sending' ? 'Sending…' : 'Send registration') : `Next: ${steps[current + 1].title}`}
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

