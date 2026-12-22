import { cn } from '@/utils/cn'

// Plain form fields shared by the Join and event registration forms.
// `form` prefixes every id (e.g. "join" → "join-name"), so two forms never clash.

// 16px text on purpose: iOS zooms the page when a smaller field is focused.
export const INPUT_CLASS =
  'mt-2 block w-full rounded-none border border-ink/15 bg-white px-3.5 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink/35 hover:border-ink/35 focus:border-ink aria-invalid:border-red-700'

// A square radio option; the checked one fills in dark.
export const CHOICE_CLASS =
  'relative inline-flex min-h-11 cursor-pointer items-center border border-ink/15 bg-white px-4 type-small text-ink/70 transition-colors hover:border-ink/40 hover:text-ink has-checked:border-ink has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink'

/**
 * A field's error line, linked to its input with aria-describedby.
 * @param {{ id: string, message?: string, className?: string }} props
 * `className` replaces the default size and spacing; the red colour stays.
 */
export function FieldError({ id, message, className = 'type-small mt-2' }) {
  if (!message) return null
  return (
    <p id={id} className={cn(className, 'text-red-700')}>
      {message}
    </p>
  )
}

// One labelled text field. `as="textarea"` makes it multi-line.
export function Field({ form, as: Tag = 'input', name, label, error, className, required = true, ...props }) {
  const errorId = `${form}-${name}-error`
  return (
    <div className={className}>
      <label htmlFor={`${form}-${name}`} className="type-small font-medium">
        {label}
        {!required && <span className="font-normal text-ink/40"> · optional</span>}
      </label>
      <Tag
        id={`${form}-${name}`}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(INPUT_CLASS, Tag === 'textarea' && 'resize-y')}
        {...props}
      />
      <FieldError id={errorId} message={error} />
    </div>
  )
}

// A question answered by picking one of a few options.
export function Choices({ form, name, label, options, defaultValue, error, className }) {
  const errorId = `${form}-${name}-error`
  return (
    <fieldset className={cn('min-w-0', className)} aria-describedby={error ? errorId : undefined}>
      <legend className="type-small font-medium">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(option => (
          <label key={option} className={CHOICE_CLASS}>
            <input
              type="radio"
              name={name}
              value={option}
              defaultChecked={option === defaultValue}
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              className="absolute inset-0 cursor-pointer appearance-none outline-none"
            />
            {option}
          </label>
        ))}
      </div>
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
