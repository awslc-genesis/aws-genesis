import { useRef, useState } from 'react'
import { Check, PenSquare, Send } from 'lucide-react'

import logo from '@/assets/images/logo.webp'
import { FieldError } from '@/components/common/FormFields'
import { CLUB_EMAIL } from '@/config/contact'
import { cn } from '@/utils/cn'
import { fieldErrors } from '@/utils/fieldErrors'

import { LIMITS } from '../fields'
import { contactSchema, partnershipSchema } from '../schema'
import { sendMessage } from '../sendMessage'

const readValues = form => Object.fromEntries(new FormData(form))

// One header line of the message: a grey label, then the field, with its
// error at the end of the line.
function HeaderRow({ id, label, error, children }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-3 border-b border-ink/10 px-4 focus-within:border-ink sm:px-6">
      <label htmlFor={id} className="type-small w-16 shrink-0 text-ink/45 sm:w-20">
        {label}
      </label>
      <div className="min-w-0 flex-1">{children}</div>
      <FieldError id={`${id}-error`} message={error} className="type-fine w-full pb-2 sm:w-auto sm:pb-0" />
    </div>
  )
}

// 16px text on purpose: iOS zooms the page when a smaller field is focused.
const HEADER_INPUT = 'block w-full bg-transparent py-3 text-base text-ink outline-none placeholder:text-ink/50'

// The contact form written like a new email: To is the club, the
// visitor fills in From, Reply-To, Subject and the body. Messages are emailed
// to the club's inbox by api/contact.js, with Reply-To set to the visitor.
export default function ContactForm({ partnership = false }) {
  const schema = partnership ? partnershipSchema : contactSchema
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'failed' | 'limited'
  const formRef = useRef(null)
  // Fields the visitor has left at least once; they are re-checked as they change.
  const touched = useRef(new Set())

  async function onSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const values = readValues(form)
    const result = schema.safeParse(values)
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
      await sendMessage({ ...result.data, website: values.website })
      form.reset()
      touched.current.clear()
      setStatus('sent')
    } catch (error) {
      console.error('Message not sent:', error)
      setStatus(error.message === 'rate_limited' ? 'limited' : 'failed')
    }
  }

  const recheck = (form, name) => {
    const result = schema.safeParse(readValues(form))
    const message = result.success ? undefined : fieldErrors(result.error)[name]
    setErrors(current => (current[name] === message ? current : { ...current, [name]: message }))
  }

  const onBlur = event => {
    const { name } = event.target
    if (!Object.hasOwn(LIMITS, name)) return
    touched.current.add(name)
    recheck(event.currentTarget, name)
  }

  const onChange = event => {
    const { name } = event.target
    if (touched.current.has(name) || errors[name]) recheck(event.currentTarget, name)
  }

  const field = name => ({
    id: `contact-${name}`,
    name,
    maxLength: LIMITS[name],
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  })

  const sent = status === 'sent'

  return (
    <div className="border border-ink/10 bg-white">
      {sent ? (
        <div role="status" className="flex min-h-[26rem] flex-col items-center justify-center gap-4 px-6 py-16 text-center animate-in fade-in slide-in-from-bottom-2 duration-500">
          <span className="flex size-12 items-center justify-center rounded-full bg-ink text-paper">
            <Check className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <p className="type-h3">{partnership ? 'Partnership request sent.' : 'Message sent.'}</p>
          <p className="type-body max-w-[36ch] text-ink/65">Thank you. We’ll reply to the email you gave us soon.</p>
          <button
            type="button"
            onClick={() => {
              setStatus('idle')
              requestAnimationFrame(() => formRef.current?.querySelector('[name="name"]')?.focus())
            }}
            className="btn btn-quiet mt-2"
          >
            <PenSquare aria-hidden="true" /> Write another
          </button>
        </div>
      ) : (
        <form
          ref={formRef}
          method="post"
          inert={import.meta.env.SSR}
          noValidate
          onSubmit={onSubmit}
          onChange={onChange}
          onBlur={onBlur}
          className="relative"
        >
          <div className="flex min-h-12 items-center gap-3 border-b border-ink/8 px-4 sm:px-6">
            <span className="type-small w-16 shrink-0 text-ink/45 sm:w-20">To:</span>
            <span className="inline-flex min-w-0 items-center gap-2 py-1">
              <img width="500" height="500" src={logo} alt="" className="size-6 shrink-0 rounded-full bg-white object-contain" />
              <span className="type-small break-all">{CLUB_EMAIL}</span>
            </span>
          </div>
          <HeaderRow id="contact-name" label={partnership ? 'Contact:' : 'From:'} error={errors.name}>
            <input {...field('name')} autoComplete="name" placeholder={partnership ? 'Your full name' : 'Your name'} className={HEADER_INPUT} />
          </HeaderRow>
          <HeaderRow id="contact-email" label={partnership ? 'Email:' : 'Reply-To:'} error={errors.email}>
            <input
              {...field('email')}
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@example.com"
              className={HEADER_INPUT}
            />
          </HeaderRow>
          {partnership ? (
            <HeaderRow id="contact-organization" label="Your org:" error={errors.organization}>
              <input {...field('organization')} autoComplete="organization" placeholder="Organization name" className={HEADER_INPUT} />
            </HeaderRow>
          ) : (
            <HeaderRow id="contact-subject" label="Subject:" error={errors.subject}>
              <input {...field('subject')} placeholder="Partnership, talk, workshop…" className={cn(HEADER_INPUT, 'font-medium')} />
            </HeaderRow>
          )}

          <label htmlFor="contact-message" className={partnership ? 'type-small block px-4 pt-4 font-medium sm:px-6' : 'sr-only'}>
            {partnership ? 'Collaboration idea' : 'Message'}
          </label>
          <textarea
            {...field('message')}
            rows={partnership ? 5 : 10}
            placeholder={partnership ? 'What would you like to organize together? Who would it help?' : 'Hi Genesis,\n\n'}
            className={cn(
              'block w-full resize-y bg-transparent px-4 text-base leading-relaxed text-ink outline-none placeholder:text-ink/50 focus-visible:inset-ring focus-visible:inset-ring-ink sm:px-6',
              partnership ? 'min-h-36 pt-2 pb-5' : 'min-h-[18rem] py-5',
            )}
          />

          {/* Trap for spam bots: people never see or reach this field, and the
              server drops any message that fills it in. */}
          <div aria-hidden="true" className="absolute size-px overflow-hidden [clip-path:inset(50%)]">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="flex flex-col gap-3 border-t border-ink/8 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p
              role="alert"
              id={errors.message ? 'contact-message-error' : undefined}
              className={cn(
                'type-small',
                errors.message || status === 'failed' || status === 'limited' ? 'text-red-700' : 'text-ink/45',
              )}
            >
              {status === 'failed'
                ? 'Your message wasn’t sent. It’s still here, so please try again.'
                : status === 'limited'
                  ? 'Too many messages for now. Please wait a few minutes before sending another.'
                  : errors.message || (partnership
                    ? 'Your request goes to the Genesis inbox.'
                    : 'Goes straight to the Genesis inbox. We reply to your Reply-To address.')}
            </p>
            <button
              type="submit"
              disabled={status === 'sending'}
              className="btn btn-dark h-10 w-full shrink-0 px-5 sm:w-auto"
            >
              <Send aria-hidden="true" />
              {status === 'sending' ? 'Sending…' : partnership ? 'Send request' : 'Send'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
