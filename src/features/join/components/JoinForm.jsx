import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'

import { Choices, Field } from '@/components/common/FormFields'
import TransitionLink from '@/components/common/TransitionLink'

import { fieldErrors } from '@/utils/fieldErrors'

import { DEPARTMENTS, MEMBERSHIP, OPEN_TEAMS, facebookUrl, YEARS } from '../fields'
import { joinSchema } from '../schema'
import { submitApplication } from '../submitApplication'

const readValues = form => Object.fromEntries(new FormData(form))

// The membership application. Answers go to the club's Google Sheet.
export default function JoinForm() {
  const [search] = useSearchParams()
  const requested = OPEN_TEAMS.find(team => team.slug === search.get('department'))
  const [memberOnly, setMemberOnly] = useState(!OPEN_TEAMS.length)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'failed' | 'limited' | 'closed' | 'sent'
  const sentRef = useRef(null)
  // Fields the applicant has left at least once; they are re-checked as they change.
  const touched = useRef(new Set())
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
    const values = readValues(form)
    const result = joinSchema.safeParse(values)
    if (!result.success) {
      const found = fieldErrors(result.error)
      setErrors(found)
      setStatus('idle')
      form.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    setErrors({})

    setStatus('sending')
    try {
      const application = result.data
      await submitApplication({ ...application, facebook: facebookUrl(application.facebook), website: values.website, id })
      setMemberOnly(application.department === MEMBERSHIP)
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

  const recheck = (form, name) => {
    const result = joinSchema.safeParse(readValues(form))
    const message = result.success ? undefined : fieldErrors(result.error)[name]
    setErrors(current => (current[name] === message ? current : { ...current, [name]: message }))
  }

  const handleBlur = event => {
    const { name } = event.target
    if (!(name in joinSchema.shape)) return
    // Moving between options of one radio group isn't leaving the question.
    if (event.relatedTarget?.name === name) return
    touched.current.add(name)
    recheck(event.currentTarget, name)
  }

  const handleChange = event => {
    const { name } = event.target
    if (name === 'department') {
      setMemberOnly(event.target.value === MEMBERSHIP)
      if (status === 'closed') setStatus('idle')
    }
    if (touched.current.has(name) || errors[name]) recheck(event.currentTarget, name)
  }

  if (status === 'sent') {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="border border-ink/10 bg-white p-8 outline-none sm:p-12">
        <span className="flex size-12 items-center justify-center rounded-full bg-ink text-paper">
          <Check className="size-5" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="type-h3 mt-6">{memberOnly ? 'Registration received.' : 'Application sent.'}</p>
        <p className="type-body mt-3 max-w-[40ch] text-ink/70">
          {memberOnly ? 'Thanks for registering with Genesis. You only need to submit once.' : 'Thank you for applying to Genesis.'}
        </p>
        <TransitionLink to="/" className="btn btn-dark mt-8">
          Back to home <ArrowRight aria-hidden="true" />
        </TransitionLink>
      </div>
    )
  }

  return (
    <form
      method="post"
      inert={import.meta.env.SSR}
      noValidate
      onSubmit={handleSubmit}
      onChange={handleChange}
      onBlur={handleBlur}
      className="relative border border-ink/10 bg-white p-6 sm:p-10"
    >
      <p className="type-small mb-6 text-ink/70">All fields are required. Please register only once.</p>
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
          {status === 'failed' && 'We couldn’t confirm your submission. Your answers are still here. Please try again.'}
          {status === 'closed' && (OPEN_TEAMS.length
            ? `Applications for this department have closed. Choose another option or “${MEMBERSHIP}” to join as a member.`
            : 'Membership applications have closed.')}
          {status === 'limited' && 'We’ve received too many submissions. Please try again later.'}
        </p>
        <button type="submit" disabled={status === 'sending' || status === 'closed'} className="btn btn-dark w-full shrink-0 sm:w-auto">
          {status === 'sending' ? 'Submitting…' : memberOnly ? 'Register as a member' : 'Submit application'}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
