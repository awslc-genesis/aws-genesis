import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'

import { Choices, Field } from '@/components/common/FormFields'
import TransitionLink from '@/components/common/TransitionLink'

import { DEPARTMENTS, MEMBERSHIP, OPEN_TEAMS, facebookUrl, validate, YEARS } from '../fields'
import { submitApplication } from '../submitApplication'

// The membership application. Answers go to the club's Google Sheet.
export default function JoinForm() {
  const [search] = useSearchParams()
  const requested = OPEN_TEAMS.find(team => team.slug === search.get('department'))
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'failed' | 'limited' | 'closed' | 'sent'
  const sentRef = useRef(null)
  // Sent along with every attempt, so retrying after a lost connection can't
  // add the same application to the sheet twice.
  const [id] = useState(() => `${Date.now()}-${Math.random().toString(36).slice(2)}`)

  useEffect(() => {
    if (status !== 'sent') return
    sentRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
    sentRef.current?.focus({ preventScroll: true })
  }, [status])

  const handleSubmit = async event => {
    event.preventDefault()
    if (status === 'sending' || status === 'closed') return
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
      setStatus('sent')
    } catch (error) {
      if (error.message === 'closed') {
        setStatus('closed')
        return
      }
      console.error('Application not sent:', error)
      setStatus(error.message === 'rate_limited' ? 'limited' : 'failed')
    }
  }

  // Drop a field's error as soon as it is edited.
  const handleChange = event => {
    const { name } = event.target
    if (name === 'department' && status === 'closed') setStatus('idle')
    setErrors(current => (current[name] ? { ...current, [name]: undefined } : current))
  }

  if (status === 'sent') {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="border border-ink/10 bg-white p-8 outline-none sm:p-12">
        <span className="flex size-12 items-center justify-center rounded-full bg-ink text-paper">
          <Check className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="type-h3 mt-6">Application sent.</p>
        <p className="type-body mt-3 max-w-[40ch] text-ink/70">Thank you for applying to Genesis.</p>
        <TransitionLink to="/" className="btn btn-dark mt-8">
          Back to home <ArrowRight aria-hidden="true" />
        </TransitionLink>
      </div>
    )
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      onChange={handleChange}
      className="relative border border-ink/10 bg-white p-6 sm:p-10"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-6 sm:grid-cols-2">
        <Field form="join" name="name" label="Name" autoComplete="name" maxLength={100} error={errors.name} />
        <Field form="join" name="college" label="College" maxLength={120} error={errors.college} />
        <Choices form="join" name="year" label="Year" options={YEARS} error={errors.year} className="sm:col-span-2" />
        <Field form="join" name="email" label="Email" type="email" autoComplete="email" maxLength={150} error={errors.email} />
        <Field
          form="join"
          name="facebook"
          label="Facebook link"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={250}
          placeholder="facebook.com/yourname"
          error={errors.facebook}
        />
        {OPEN_TEAMS.length ? (
          <Choices
            key={requested?.slug ?? 'membership'}
            form="join"
            name="department"
            label="Department you want to join"
            options={DEPARTMENTS}
            defaultValue={requested?.application}
            error={errors.department}
            className="sm:col-span-2"
          />
        ) : (
          <input type="hidden" name="department" value={MEMBERSHIP} />
        )}
        <Field
          form="join"
          as="textarea"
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

      <div className="mt-8 flex flex-col gap-4 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p role="alert" className="type-small text-red-700 sm:max-w-[36ch]">
          {status === 'failed' && "Your application wasn't sent. Your answers are still here, so please try again."}
          {status === 'closed' && (OPEN_TEAMS.length
            ? `Applications for this department have closed. Choose another option or “${MEMBERSHIP}” to join as a member.`
            : 'Membership applications have closed.')}
          {status === 'limited' &&
            "We've received several applications from this email recently. Please try again in a few hours."}
        </p>
        <button type="submit" disabled={status === 'sending' || status === 'closed'} className="btn btn-dark w-full shrink-0 sm:w-auto">
          {status === 'sending' ? 'Submitting…' : 'Submit application'}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
