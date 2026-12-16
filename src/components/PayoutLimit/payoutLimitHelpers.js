// Display rules and form helpers for the store payout limit.
import { todayInIndia } from '../ChangeAudit/changeAuditHelpers'

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
export const formatInr = (amount) => inr.format(Number(amount || 0))

export const formatDate = (date) =>
  date
    ? new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(date))
    : ''

// Date input value (YYYY-MM-DD, India) from a stored date.
export const dayOf = (date) => (date ? todayInIndia(new Date(date)) : '')

const INACTIVE_REASONS = {
  NOT_SET: 'No limit set',
  OFF: 'Turned off',
  EXPIRED: 'Expired',
  USED_UP: 'Used up',
}

const inactiveReasonOf = (view) => {
  if (!view?.configured) {
    return 'NOT_SET'
  }
  if (!view.enabled) {
    return 'OFF'
  }
  if (view.expired) {
    return 'EXPIRED'
  }
  return Number(view.availableAmount || 0) <= 0 ? 'USED_UP' : null
}

// Active or Not active, with the reason when not active.
export const limitStatus = (view) => {
  const reason = view?.inactiveReason !== undefined ? view.inactiveReason : inactiveReasonOf(view)
  if (!reason) {
    return { key: 'ACTIVE', label: 'Active', tone: 'green', reason: '' }
  }
  return { key: reason, label: 'Not active', tone: reason === 'NOT_SET' || reason === 'OFF' ? 'gray' : 'red', reason: INACTIVE_REASONS[reason] || '' }
}

// "Never expires", "Expires today", "12 Dec 2026 · 5 days left" or "Expired on …".
export const expiryText = (view) => {
  if (!view?.validUntil) {
    return 'Never expires'
  }
  const date = formatDate(view.validUntil)
  if (view.expired) {
    return `Expired on ${date}`
  }
  if (view.daysLeft === 0) {
    return `Expires today (${date})`
  }
  if (Number.isInteger(view.daysLeft)) {
    return `${date} · ${view.daysLeft} day${view.daysLeft === 1 ? '' : 's'} left`
  }
  return `Valid until ${date}`
}

export const TONE_CLASSES = {
  gray: 'bg-gray-100 text-gray-700 border-gray-300',
  green: 'bg-green-100 text-green-800 border-green-300',
  amber: 'bg-amber-100 text-amber-800 border-amber-300',
  red: 'bg-red-100 text-red-800 border-red-300',
  indigo: 'bg-indigo-100 text-indigo-800 border-indigo-300',
}

export const REQUEST_STATUS = {
  PENDING: { label: 'Waiting for decision', tone: 'amber' },
  APPROVED: { label: 'Approved', tone: 'green' },
  REJECTED: { label: 'Rejected', tone: 'red' },
  CANCELLED: { label: 'Cancelled', tone: 'gray' },
}

export const HISTORY_LABELS = {
  SET: 'Limit set',
  TOP_UP: 'Request approved',
  RESERVE: 'Sale',
  RELEASE: 'Amount returned',
  USE: 'Payment completed',
}

// ---------------------------------------------------------------------------
// Store form: Super Admin's settings.

export const DEFAULT_ALERTS = { at80: true, at90: true, nearExpiryDays: 2 }

// A store being added has no limit yet: nothing used, nothing waiting.
export const NEW_STORE_LIMIT_VIEW = Object.freeze({
  configured: false,
  enabled: false,
  limitAmount: 0,
  availableAmount: 0,
  validUntil: null,
  alerts: DEFAULT_ALERTS,
  canSet: true,
})

export const toDraft = (view) => ({
  enabled: Boolean(view?.enabled),
  limitAmount: view?.configured ? String(view.limitAmount) : '',
  neverExpires: !view?.validUntil,
  validUntil: dayOf(view?.validUntil),
  at80: view?.alerts?.at80 ?? DEFAULT_ALERTS.at80,
  at90: view?.alerts?.at90 ?? DEFAULT_ALERTS.at90,
  nearExpiryDays: String(view?.alerts?.nearExpiryDays ?? DEFAULT_ALERTS.nearExpiryDays),
})

export const draftToBody = (draft) => ({
  enabled: draft.enabled,
  limitAmount: Number(draft.limitAmount || 0),
  validUntil: draft.neverExpires ? '' : draft.validUntil,
  alerts: {
    at80: draft.at80,
    at90: draft.at90,
    nearExpiryDays: Number(draft.nearExpiryDays || 0),
  },
})

// Same checks the server makes, shown before saving.
export const draftError = (draft) => {
  const amount = Number(draft.limitAmount || 0)
  if (draft.limitAmount !== '' && (!Number.isFinite(amount) || amount < 0)) {
    return 'Limit amount must be a positive number'
  }
  if (draft.enabled && amount <= 0) {
    return 'Enter a limit amount greater than ₹0 to turn the limit on'
  }
  if (!draft.neverExpires && !draft.validUntil) {
    return 'Choose a "valid until" date, or tick "Never expires"'
  }
  if (!draft.neverExpires && draft.validUntil < todayInIndia()) {
    return '"Valid until" must be today or a later date'
  }
  const days = Number(draft.nearExpiryDays || 0)
  if (!Number.isInteger(days) || days < 0 || days > 60) {
    return 'Expiry reminder must be 0 to 60 days'
  }
  return ''
}

const yesNo = (value) => (value ? 'On' : 'Off')
const validityText = (draft) => (draft.neverExpires ? 'Never expires' : formatDate(`${draft.validUntil}T12:00:00+05:30`))

// [{ field, label, from, to }] for the confirmation pop-up.
export const describeLimitChanges = (before, after) => {
  const rows = [
    ['enabled', 'Payout limit', (d) => yesNo(d.enabled)],
    ['limitAmount', 'Limit amount', (d) => formatInr(d.limitAmount)],
    ['validUntil', 'Valid until', validityText],
    ['at80', 'Alert at 80% used', (d) => yesNo(d.at80)],
    ['at90', 'Alert at 90% used', (d) => yesNo(d.at90)],
    ['nearExpiryDays', 'Expiry reminder', (d) => (Number(d.nearExpiryDays) ? `${d.nearExpiryDays} days before` : 'Off')],
  ]
  return rows
    .map(([field, label, show]) => ({ field: `payoutLimit.${field}`, label, from: show(before), to: show(after) }))
    .filter((row) => row.from !== row.to)
}

// The approver's latest word on a request: amount added, rejection reason
// or question.
export const requestNote = (request) => {
  const messages = [...(request.messages || [])].reverse()
  if (request.status === 'APPROVED') {
    const comment = messages.find((m) => m.kind === 'APPROVE')?.text
    const suffix = comment ? ': ' + comment : ''
    return `${formatInr(request.approvedAmount)} added${suffix}`
  }
  if (request.status === 'REJECTED') {
    return messages.find((m) => m.kind === 'REJECT')?.text || '-'
  }
  if (request.status === 'CANCELLED') {
    return 'Cancelled by the requester'
  }
  return 'Waiting for approval'
}
