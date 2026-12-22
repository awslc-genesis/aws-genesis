import { Check, User } from 'lucide-react'

import { CHOICE_CLASS, FieldError, INPUT_CLASS } from '@/components/common/FormFields'
import { cn } from '@/utils/cn'

const optionValue = option => option.value ?? option

// One question, whatever its type. `name` is the input's full name
// ("email", "members.0.email"); `value`/`onValue` hold its answer, and
// `onLeave` runs when focus leaves the question.
export default function Question({ field, name, value, onValue, onLeave, error, values, formId }) {
  const id = `${formId}-${name.replaceAll('.', '-')}`
  const errorId = `${id}-error`
  const described = error ? errorId : field.hint ? `${id}-hint` : undefined
  // Moving between options of one radio group isn't leaving the question.
  const onBlur = event => {
    if (event.relatedTarget?.name !== name) onLeave?.()
  }
  const hint = field.hint && (
    <p id={`${id}-hint`} className="type-fine mt-1 text-ink/45">
      {field.hint}
    </p>
  )
  const span = field.wide && 'sm:col-span-2'

  if (field.type === 'note') {
    const text = typeof field.text === 'function' ? field.text(values) : field.text
    return <p className={cn('type-small rounded-sm border border-ink/10 bg-white/60 p-3 text-ink/75', span)}>{text}</p>
  }

  if (field.type === 'check') {
    return (
      <div className={span}>
        <label className="group flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name={name}
            checked={Boolean(value)}
            onChange={event => onValue(event.target.checked)}
            onBlur={onBlur}
            aria-invalid={Boolean(error)}
            aria-describedby={described}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-check border border-ink/30 transition-colors group-hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
          >
            {value && <Check className="size-3.5" strokeWidth={2.5} />}
          </span>
          <span className="type-small text-ink/80">{field.label}</span>
        </label>
        <FieldError id={errorId} message={error} />
      </div>
    )
  }

  if (field.type === 'choice' || field.type === 'cards') {
    const cards = field.type === 'cards'
    return (
      <fieldset className={cn('min-w-0', span)} aria-describedby={described}>
        <legend className="type-small font-medium">{field.label}</legend>
        {hint}
        <div
          className={cn(
            cards ? 'mt-3 grid grid-cols-2 gap-2 lg:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]' : 'mt-2 flex flex-wrap gap-2',
          )}
        >
          {field.options.map(option => {
            const optValue = optionValue(option)
            const checked = value === optValue
            const radio = (
              <input
                type="radio"
                name={name}
                value={optValue}
                checked={checked}
                onChange={() => onValue(optValue)}
                onBlur={onBlur}
                aria-invalid={Boolean(error)}
                aria-describedby={described}
                className="absolute inset-0 cursor-pointer appearance-none outline-none"
              />
            )
            if (!cards) {
              return (
                <label key={optValue} className={CHOICE_CLASS}>
                  {radio}
                  {optValue}
                </label>
              )
            }
            return (
              <label
                key={optValue}
                className={cn(
                  'relative flex min-h-20 cursor-pointer flex-col justify-between gap-3 rounded-sm border p-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink',
                  checked ? 'border-ink bg-ink text-paper' : 'border-ink/15 bg-white/50 hover:border-ink/50',
                )}
              >
                {radio}
                {option.size ? (
                  <span aria-hidden="true" className="flex gap-1">
                    {Array.from({ length: option.size }, (_, i) => (
                      <span
                        key={i}
                        className={cn(
                          'flex size-6 items-center justify-center rounded-check border',
                          checked ? 'border-paper/30' : 'border-ink/15',
                        )}
                      >
                        <User className="size-3.5" strokeWidth={1.75} />
                      </span>
                    ))}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full border',
                      checked ? 'border-paper bg-paper text-ink' : 'border-ink/25',
                    )}
                  >
                    {checked && <Check className="size-3" strokeWidth={3} />}
                  </span>
                )}
                <span>
                  <span className="type-small block font-medium">{optValue}</span>
                  {option.hint && (
                    <span className={cn('type-fine mt-0.5 block', checked ? 'text-paper/60' : 'text-ink/50')}>
                      {option.hint}
                    </span>
                  )}
                </span>
              </label>
            )
          })}
        </div>
        <FieldError id={errorId} message={error} />
      </fieldset>
    )
  }

  const Tag = field.type === 'textarea' ? 'textarea' : 'input'
  return (
    <div className={span}>
      <label htmlFor={id} className="type-small font-medium">
        {field.label}
        {field.required === false && <span className="font-normal text-ink/40"> · optional</span>}
      </label>
      <Tag
        id={id}
        name={name}
        type={Tag === 'input' ? field.type : undefined}
        rows={Tag === 'textarea' ? 2 : undefined}
        value={value ?? ''}
        onChange={event => onValue(event.target.value)}
        onBlur={onBlur}
        autoComplete={field.autoComplete}
        maxLength={Tag === 'textarea' ? 2000 : 200}
        aria-invalid={Boolean(error)}
        aria-describedby={described}
        className={cn(INPUT_CLASS, Tag === 'textarea' && 'resize-y')}
      />
      {hint}
      <FieldError id={errorId} message={error} />
    </div>
  )
}
