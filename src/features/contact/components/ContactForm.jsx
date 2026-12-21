import { useRef, useState } from 'react'
import { Check, PenSquare, Send } from 'lucide-react'

import logo from '@/assets/images/logo.webp'
import { CLUB_EMAIL } from '@/config/contact'
import { cn } from '@/utils/cn'

import { LIMITS, validate } from '../fields'
import { sendMessage } from '../sendMessage'

// One header line of the message: a grey label, then the field, with its
// error at the end of the line.
function HeaderRow({ id, label, error, children }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-3 border-b border-ink/10 px-4 focus-within:border-ink sm:px-6">
      <label htmlFor={id} className="type-small w-16 shrink-0 text-ink/45 sm:w-20">
        {label}
      </label>
      <div className="min-w-0 flex-1">{children}</div>
      {error && (
        <p id={`${id}-error`} className="type-fine w-full pb-2 text-red-700 sm:w-auto sm:pb-0">
          {error}
        </p>
      )}
    </div>
  )
}

// 16px text on purpose: iOS zooms the page when a smaller field is focused.
const HEADER_INPUT = 'block w-full bg-transparent py-3 text-base text-ink outline-none placeholder:text-ink/50'

// The contact form written like a new email: To is the club, the
// visitor fills in From, Reply-To, Subject and the body. Messages are emailed
// to the club's inbox by api/contact.js, with Reply-To set to the visitor.
export default function ContactForm() {
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // 'idle' | 'sending' | 'sent' | 'failed' | 'limited'
  const formRef = useRef(null)

  async function onSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return
    const form = event.currentTarget
    const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]))
    const found = validate(values)
    setErrors(found)
    const firstInvalid = Object.keys(found)[0]
    if (firstInvalid) {
      form.querySelector(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setStatus('sending')
    try {
      await sendMessage(values)
      form.reset()
      setStatus('sent')
    } catch (error) {
      console.error('Message not sent:', error)
      setStatus(error.message === 'rate_limited' ? 'limited' : 'failed')
    }
  }

  // Drop a field's error as soon as it is edited.
  const onChange = event => {
    const { name } = event.target
    setErrors(current => (current[name] ? { ...current, [name]: undefined } : current))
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
          <p className="type-h3">Message sent.</p>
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
        <form ref={formRef} noValidate onSubmit={onSubmit} onChange={onChange} className="relative">
          <div className="flex min-h-12 items-center gap-3 border-b border-ink/8 px-4 sm:px-6">
            <span className="type-small w-16 shrink-0 text-ink/45 sm:w-20">To:</span>
            <span className="inline-flex min-w-0 items-center gap-2 py-1">
              <img width="500" height="500" src={logo} alt="" className="size-6 shrink-0 rounded-full bg-white object-contain" />
              <span className="type-small break-all">{CLUB_EMAIL}</span>
            </span>
          </div>
          <HeaderRow id="contact-name" label="From:" error={errors.name}>
            <input {...field('name')} autoComplete="name" placeholder="Your name" className={HEADER_INPUT} />
          </HeaderRow>
          <HeaderRow id="contact-email" label="Reply-To:" error={errors.email}>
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
          <HeaderRow id="contact-subject" label="Subject:" error={errors.subject}>
            <input {...field('subject')} placeholder="Partnership, talk, workshop…" className={cn(HEADER_INPUT, 'font-medium')} />
          </HeaderRow>

          <label htmlFor="contact-message" className="sr-only">
            Message
          </label>
          <textarea
            {...field('message')}
            rows={10}
            placeholder={'Hi Genesis,\n\n'}
            className="block min-h-[18rem] w-full resize-y bg-transparent px-4 py-5 text-base leading-relaxed text-ink outline-none placeholder:text-ink/50 focus-visible:inset-ring focus-visible:inset-ring-ink sm:px-6"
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
                  : errors.message || 'Goes straight to the Genesis inbox. We reply to your Reply-To address.'}
            </p>
            <button
              type="submit"
              disabled={status === 'sending'}
              className="btn btn-dark h-10 w-full shrink-0 px-5 sm:w-auto"
            >
              <Send aria-hidden="true" />
              {status === 'sending' ? 'Sending…' : 'Send'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
