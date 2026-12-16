// Reason, effective date and change summary shared by the user, company and
// store edit forms. The server checks the same rules again.
export const REASON_MIN_LENGTH = 5
export const REASON_MAX_LENGTH = 500

// Today's date (YYYY-MM-DD) in India: the only effective date the server takes.
export const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)

export const reasonError = (reason) => {
  const text = (reason || '').trim()
  if (text.length < REASON_MIN_LENGTH) {
    return `Please give a reason for this change (at least ${REASON_MIN_LENGTH} characters)`
  }
  if (text.length > REASON_MAX_LENGTH) {
    return `Reason can be at most ${REASON_MAX_LENGTH} characters`
  }
  return ''
}

const shown = (value) => {
  if (value === undefined || value === null || value === '') {
    return '—'
  }
  if (Array.isArray(value)) {
    return value.length ? value.join(', ') : '—'
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }
  return String(value)
}

const same = (a, b) => {
  const norm = (value) => {
    if (value === undefined || value === null || value === '') {
      return ''
    }
    if (Array.isArray(value)) {
      return [...value].map(String).sort().join('|')
    }
    return String(value).trim()
  }
  return norm(a) === norm(b)
}

// [{ field, label, from, to }] for the fields that differ. `fields` is
// [[field, label, toText?]]; toText turns a stored value into display text
// (an id into a name, for example).
export const describeChanges = (before, after, fields) =>
  fields
    .filter(([field]) => !same(before?.[field], after?.[field]))
    .map(([field, label, toText = (value) => value]) => ({
      field,
      label,
      from: shown(toText(before?.[field])),
      to: shown(toText(after?.[field])),
    }))

// Message from a failed save, whichever key the API used.
export const apiErrorMessage = (error, fallback) =>
  error?.response?.data?.msg || error?.response?.data?.message || fallback
