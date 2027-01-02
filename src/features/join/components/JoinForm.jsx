import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'

import { CHOICE_CLASS, FieldError } from '@/components/common/FormFields'
import TransitionLink from '@/components/common/TransitionLink'
import { cn } from '@/utils/cn'
import { fieldErrors } from '@/utils/fieldErrors'

import { DEPARTMENTS, MEMBERSHIP, OPEN_TEAMS, facebookUrl, YEARS } from '../fields'
import { joinSchema } from '../schema'
import { submitApplication } from '../submitApplication'

const REASON_MAX = 2000

const readValues = form => Object.fromEntries(new FormData(form))

// 16px text on purpose: iOS zooms the page when a smaller field is focused.
const CELL_INPUT_CLASS =
  'mt-1.5 block w-full bg-transparent py-0.5 text-base text-ink outline-none placeholder:text-ink/35'

// One seamless ruled cell inside the membership sheet — no nested box borders.
function SheetField({
  as: Tag = 'input',
  name,
  label,
  meta,
  error,
  className,
  ...props
}) {
  const id = `join-${name}`
  const errorId = `${id}-error`
  return (
    <div
      className={cn(
        'group relative flex min-w-0 flex-col px-5 pt-4 pb-4 transition-colors hover:bg-paper/45 focus-within:bg-paper/45 sm:px-8 sm:pt-5 sm:pb-5',
        'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
        error
          ? 'after:bg-red-700 after:opacity-100'
          : 'after:bg-ink after:opacity-0 focus-within:after:opacity-100',
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={id}
          className={cn(
            'type-fine font-medium',
            error ? 'text-red-700' : 'text-ink/60 group-focus-within:text-ink',
          )}
        >
          {label}
        </label>
        {meta}
      </div>
      <Tag
        id={id}
        name={name}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(CELL_INPUT_CLASS, Tag === 'textarea' && 'min-h-[6rem] resize-y leading-relaxed')}
        {...props}
      />
      <FieldError id={errorId} message={error} className="type-fine mt-1.5" />
    </div>
  )
}

// The membership application as a ruled editorial sheet. Answers go to the
// club's Google Sheet.
export default function JoinForm() {
  const [search] = useSearchParams()
  const requested = OPEN_TEAMS.find(team => team.slug === search.get('department'))
  const [memberOnly, setMemberOnly] = useState(!OPEN_TEAMS.length)
  const [reasonLength, setReasonLength] = useState(0)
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
    const { name, value } = event.target
    if (name === 'reason') setReasonLength(value.length)
    if (name === 'department') {
      setMemberOnly(value === MEMBERSHIP)
      if (status === 'closed') setStatus('idle')
    }
    if (touched.current.has(name) || errors[name]) recheck(event.currentTarget, name)
  }

  if (status === 'sent') {
    return (
      <div
        ref={sentRef}
        tabIndex={-1}
        role="status"
        className="border border-ink/10 bg-white outline-none animate-in fade-in slide-in-from-bottom-2 duration-500"
      >
        <div className="border-b border-ink/10 px-5 py-4 sm:px-8">
          <span className="type-label text-ink">
            {memberOnly ? 'Registration confirmed' : 'Application received'}
          </span>
        </div>
        <div className="p-6 sm:p-10">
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
      </div>
    )
  }

  const alertMessage =
    status === 'failed'
      ? 'We couldn’t confirm your submission. Your answers are still here. Please try again.'
      : status === 'closed'
        ? OPEN_TEAMS.length
          ? `Applications for this department have closed. Choose another option or “${MEMBERSHIP}” to join as a member.`
          : 'Membership applications have closed.'
        : status === 'limited'
          ? 'We’ve received too many submissions. Please try again later.'
          : null

  return (
    <form
      method="post"
      inert={import.meta.env.SSR}
      noValidate
      onSubmit={handleSubmit}
      onChange={handleChange}
      onBlur={handleBlur}
      className="relative border border-ink/10 bg-white"
    >
      {/* Sheet header */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-ink/10 px-5 py-4 sm:px-8">
        <span className="type-label text-ink">Member registration</span>
        <p className="type-fine text-ink/55">All fields required</p>
      </div>

      {/* Row 1: Identity */}
      <div className="grid grid-cols-[minmax(0,1fr)] border-b border-ink/10 sm:grid-cols-2">
        <SheetField
          name="name"
          label="Name"
          autoComplete="name"
          maxLength={100}
          placeholder="Your full name"
          error={errors.name}
        />
        <SheetField
          name="college"
          label="College"
          maxLength={120}
          placeholder="e.g. College of Computer Studies"
          error={errors.college}
          className="border-t border-ink/10 sm:border-t-0 sm:border-l"
        />
      </div>

      {/* Row 2: Year level (equal segmented strip) */}
      <div className="border-b border-ink/10 px-5 py-4 sm:px-8 sm:py-5">
        <fieldset
          className="group min-w-0"
          aria-describedby={errors.year ? 'join-year-error' : undefined}
        >
          <legend
            className={cn(
              'type-fine block w-full font-medium',
              errors.year ? 'text-red-700' : 'text-ink/60 group-focus-within:text-ink',
            )}
          >
            Year
          </legend>
          <div className="mt-3 grid grid-cols-2 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-5">
            {YEARS.map(option => (
              <label
                key={option}
                className={cn(
                  'relative flex min-h-11 cursor-pointer items-center justify-center bg-white px-2 text-center type-small text-ink/70 transition-colors max-sm:last:col-span-2',
                  'hover:bg-paper hover:text-ink',
                  'has-checked:bg-ink has-checked:font-medium has-checked:text-paper',
                  'has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink',
                )}
              >
                <input
                  type="radio"
                  name="year"
                  value={option}
                  required
                  aria-invalid={Boolean(errors.year)}
                  aria-describedby={errors.year ? 'join-year-error' : undefined}
                  className="absolute inset-0 cursor-pointer appearance-none outline-none"
                />
                {option}
              </label>
            ))}
          </div>
          <FieldError id="join-year-error" message={errors.year} className="type-fine mt-2" />
        </fieldset>
      </div>

      {/* Row 3: Contact */}
      <div className="grid grid-cols-[minmax(0,1fr)] border-b border-ink/10 sm:grid-cols-2">
        <SheetField
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={150}
          placeholder="you@example.com"
          error={errors.email}
        />
        <SheetField
          name="facebook"
          label="Facebook link"
          inputMode="url"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={250}
          placeholder="facebook.com/yourname"
          error={errors.facebook}
          className="border-t border-ink/10 sm:border-t-0 sm:border-l"
        />
      </div>

      {/* Optional Row: Department (shown when recruiting is open) */}
      {OPEN_TEAMS.length ? (
        <div key={requested?.slug ?? 'membership'} className="border-b border-ink/10 px-5 py-4 sm:px-8 sm:py-5">
          <fieldset
            className="group min-w-0"
            aria-describedby={errors.department ? 'join-department-error' : undefined}
          >
            <legend
              className={cn(
                'type-fine block w-full font-medium',
                errors.department ? 'text-red-700' : 'text-ink/60 group-focus-within:text-ink',
              )}
            >
              Department you want to join
            </legend>
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-2">
              {DEPARTMENTS.map(option => (
                <label key={option} className={cn(CHOICE_CLASS, 'justify-center text-center')}>
                  <input
                    type="radio"
                    name="department"
                    value={option}
                    defaultChecked={option === requested?.application}
                    required
                    aria-invalid={Boolean(errors.department)}
                    aria-describedby={errors.department ? 'join-department-error' : undefined}
                    className="absolute inset-0 cursor-pointer appearance-none outline-none"
                  />
                  {option}
                </label>
              ))}
            </div>
            <FieldError id="join-department-error" message={errors.department} className="type-fine mt-2" />
          </fieldset>
        </div>
      ) : (
        <input type="hidden" name="department" value={MEMBERSHIP} />
      )}

      {/* Row 4: Motivation */}
      <div className="border-b border-ink/10">
        <SheetField
          as="textarea"
          name="reason"
          label="Reason to join"
          rows={3}
          maxLength={REASON_MAX}
          placeholder="Tell us what you’d like to learn or build with Genesis…"
          meta={
            <span aria-hidden="true" className="type-fine text-ink/45 tabular-nums">
              {reasonLength} / {REASON_MAX}
            </span>
          }
          error={errors.reason}
        />
      </div>

      {/* Trap for spam bots: people never see or reach this field, and the
          sheet ignores any application that fills it in. */}
      <div aria-hidden="true" className="absolute size-px overflow-hidden [clip-path:inset(50%)]">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {/* Action bar */}
      <div className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">
        {alertMessage ? (
          <p role="alert" className="type-small text-red-700 sm:max-w-[38ch]">
            {alertMessage}
          </p>
        ) : (
          <p className="type-fine text-ink/55">
            Please register only once.
          </p>
        )}
        <button type="submit" disabled={status === 'sending' || status === 'closed'} className="btn btn-dark w-full shrink-0 sm:w-auto">
          {status === 'sending' ? 'Submitting…' : memberOnly ? 'Register as a member' : 'Submit application'}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
