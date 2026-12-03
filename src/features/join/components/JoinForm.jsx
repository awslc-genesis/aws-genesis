import { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'

import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'

import { DEPARTMENTS, facebookUrl, validate, YEARS } from '../fields'
import { submitApplication } from '../submitApplication'
import { Choices, Field } from './PaperFields'

// How long the Received stamp sits on the sheet before the confirmation shows.
const STAMP_MS = 1100

const TODAY = new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date())

function Stamp({ className }) {
  return (
    <div className={cn('paper-stamp', className)} aria-hidden="true">
      {/* Ink texture: roughened edges, plus speckles where the ink didn't take. */}
      <svg width="0" height="0" className="absolute">
        <filter id="paper-stamp-ink" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 2" result="speckle" />
          <feComposite in="rough" in2="speckle" operator="in" />
        </filter>
      </svg>
      <div className="paper-stamp-inner">
        <span className="paper-stamp-top">Genesis · TSU</span>
        <span className="paper-stamp-main">Received</span>
        <span className="paper-stamp-date">{TODAY}</span>
      </div>
    </div>
  )
}

// The membership application, filled in on a paper sheet. Answers go to the
// club's Google Sheet; once saved, the sheet is stamped Received.
export default function JoinForm() {
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'failed' | 'limited' | 'stamped' | 'sent'
  const [draft, setDraft] = useState({ name: '' })
  const sentRef = useRef(null)
  // Sent along with every attempt, so retrying after a lost connection can't
  // add the same application to the sheet twice.
  const [id] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`)

  useEffect(() => {
    if (status !== 'stamped') return undefined
    const timer = setTimeout(() => setStatus('sent'), STAMP_MS)
    return () => clearTimeout(timer)
  }, [status])

  useEffect(() => {
    if (status !== 'sent') return
    sentRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
    sentRef.current?.focus({ preventScroll: true })
  }, [status])

  const handleSubmit = async event => {
    event.preventDefault()
    if (status === 'sending' || status === 'stamped') return
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]))
    const found = validate(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      setStatus('idle')
      form.querySelector(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setStatus('sending')
    try {
      await submitApplication({ ...values, facebook: facebookUrl(values.facebook), id })
      setStatus('stamped')
    } catch (error) {
      console.error('Application not sent:', error)
      setStatus(error.message === 'rate_limited' ? 'limited' : 'failed')
    }
  }

  // Drop a field's error as soon as it is edited, and keep the name for the
  // signature line.
  const handleChange = event => {
    const { name, value } = event.target
    setErrors(current => (current[name] ? { ...current, [name]: undefined } : current))
    if (name in draft) setDraft(current => ({ ...current, [name]: value.trim() }))
  }

  if (status === 'sent') {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="mx-auto w-full max-w-[210mm] outline-none">
        <div className="paper-sent-note">
          <p className="type-h3">Application sent.</p>
          <p className="type-body mt-3 max-w-[40ch] text-ink/70">Thank you for applying to Genesis.</p>
          <TransitionLink to="/" className="btn btn-dark mt-8">
            Back to home <ArrowRight aria-hidden="true" />
          </TransitionLink>
        </div>
      </div>
    )
  }

  const busy = status === 'sending' || status === 'stamped'

  return (
    <div className="paper">
      <form noValidate onSubmit={handleSubmit} onChange={handleChange} className="paper-sheet">
        <span aria-hidden="true" className="paper-hole top-[26%]" />
        <span aria-hidden="true" className="paper-hole top-[60%]" />
        <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-5">
          <div>
            <p className="type-h3">Membership application</p>
            <p className="type-fine mt-1 text-ink/50">Form G-01 · Fill in every line</p>
          </div>
          <p className="type-fine shrink-0 pt-1 text-right text-ink/50 tabular-nums">{TODAY}</p>
        </div>

        <div className="mt-7 mb-8 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 sm:grid-cols-2">
          <Field form="join" n={1} name="name" label="Name" autoComplete="name" maxLength={100} error={errors.name} />
          <Field form="join" n={2} name="college" label="College" maxLength={120} error={errors.college} />
          <Choices form="join" n={3} name="year" label="Year" options={YEARS} error={errors.year} className="sm:col-span-2" />
          <Field form="join" n={4} name="email" label="Email" type="email" autoComplete="email" maxLength={150} error={errors.email} />
          <Field
            form="join"
            n={5}
            name="facebook"
            label="Facebook link"
            inputMode="url"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={250}
            placeholder="facebook.com/yourname"
            error={errors.facebook}
          />
          <Choices
            form="join"
            n={6}
            name="department"
            label="Department you want to join"
            options={DEPARTMENTS}
            error={errors.department}
            className="sm:col-span-2"
          />
          <Field
            form="join"
            as="textarea"
            n={7}
            name="reason"
            label="Reason to join"
            rows={4}
            maxLength={2000}
            error={errors.reason}
            className="sm:col-span-2"
          />
        </div>

        {/* Trap for spam bots: people never see or reach this field, and the
            sheet ignores any application that fills it in. */}
        <div aria-hidden="true" className="absolute size-px overflow-hidden [clip-path:inset(50%)]">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        {/* Pinned to the foot of the page, like the signature block on a printed form. */}
        <div className="relative mt-auto flex flex-col gap-6 border-t border-dashed border-ink/15 pt-6 sm:flex-row sm:items-end sm:justify-between">
          {/* The name, signed back at the foot of the sheet. */}
          <div aria-hidden="true" className="min-w-0 sm:w-1/2">
            <p className="paper-ink truncate border-b border-ink/30 pb-1 text-[22px] font-semibold tracking-[-0.03em] min-h-9">
              {draft.name}
            </p>
            <p className="type-fine mt-1.5 text-ink/45">Applicant</p>
          </div>
          <button type="submit" disabled={busy} className="btn btn-dark w-full sm:w-auto">
            {status === 'sending' ? 'Submitting…' : 'Submit application'}
            <ArrowRight aria-hidden="true" />
          </button>
          {status === 'stamped' && <Stamp className="right-[6%] -top-6 sm:right-[30%]" />}
        </div>

        <div role="alert">
          {status === 'failed' && (
            <p className="type-small mt-4 text-red-700">
              Your application wasn't sent. Your answers are still here, so please try again.
            </p>
          )}
          {status === 'limited' && (
            <p className="type-small mt-4 text-red-700">
              We've received several applications from this email recently. Please try again in a few hours.
            </p>
          )}
        </div>

        <p className="type-fine mt-6 flex justify-between gap-4 text-ink/35">
          <span>AWS Learning Club – Genesis · Tarlac State University</span>
          <span className="shrink-0">Page 1 of 1</span>
        </p>
      </form>
    </div>
  )
}
