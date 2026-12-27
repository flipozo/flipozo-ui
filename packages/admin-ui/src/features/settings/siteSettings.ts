export const rowClass = 'grid gap-3 md:grid-cols-3 md:items-center md:gap-4'

// Default only unset values. Stale saved choices need an explicit replacement.
export function choice(value: string | undefined, options: string[], preferred: string) {
  return value || (options.includes(preferred) ? preferred : (options[0] ?? ''))
}

export function unavailable(value: string, field: string) {
  return value
    ? value + ' is unavailable. Choose another ' + field + '.'
    : 'No ' + field + ' options are available.'
}
