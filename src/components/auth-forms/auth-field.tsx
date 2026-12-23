import type { AuthFieldProps } from './types'

export function AuthField({
  id,
  label,
  hint,
  problem,
  ...input
}: Readonly<AuthFieldProps>) {
  const notes = [hint && `${id}-hint`, problem && `${id}-problem`]
    .filter(Boolean)
    .join(' ')
  return (
    <div>
      <label htmlFor={id} className='mb-1 block font-bold'>
        {label}
      </label>
      <input
        id={id}
        name={id}
        className='field'
        aria-invalid={problem ? true : undefined}
        aria-describedby={notes || undefined}
        {...input}
      />
      {hint && (
        <p id={`${id}-hint`} className='mt-1 text-sm text-slate'>
          {hint}
        </p>
      )}
      {problem && (
        <p id={`${id}-problem`} className='mt-1 text-sm font-bold text-maroon'>
          {problem}
        </p>
      )}
    </div>
  )
}
