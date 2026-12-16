export const EMPTY_PAYOUT_FILTERS = {
  status: '',
  companyId: '',
  storeId: '',
  approvalStatus: '',
  linkState: '',
  paidBy: '',
  decidedBy: '',
  logisticsStatus: '',
  createdFrom: '',
  createdTo: '',
  paidFrom: '',
  paidTo: '',
}

export const STATUS_OPTIONS = [
  ['AWAITING_VPA', 'Awaiting customer details'],
  ['EXPIRED', 'Link expired'],
  ['PENDING_APPROVAL', 'Pending approval'],
  ['READY_FOR_PAYMENT', 'Ready for payment'],
  ['PROCESSING', 'Processing'],
  ['STATUS_UNKNOWN', 'Status unknown'],
  ['SUCCESS', 'Success'],
  ['FAILED', 'Failed'],
  ['REJECTED', 'Rejected'],
]

export const APPROVAL_OPTIONS = [
  ['NOT_REQUIRED', 'Not required'],
  ['PENDING', 'Pending'],
  ['APPROVED', 'Approved'],
  ['REJECTED', 'Rejected'],
]

export const LINK_OPTIONS = [
  ['NOT_SENT', 'Not sent'],
  ['DELIVERED', 'Delivered'],
  ['FAILED', 'Failed'],
]

const DATE_RANGES = [
  ['createdFrom', 'createdTo', 'Created'],
  ['paidFrom', 'paidTo', 'Paid on'],
]

// A date range whose From day is after its To day is not sent to the server.
export const invalidDateRanges = (filters) =>
  DATE_RANGES.filter(
    ([fromKey, toKey]) =>
      filters[fromKey] && filters[toKey] && filters[fromKey] > filters[toKey]
  ).map(([, , label]) => label)

export const payoutFilterParams = (filters) => {
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params[key] = value
    }
  })
  DATE_RANGES.forEach(([fromKey, toKey]) => {
    if (params[fromKey] && params[toKey] && params[fromKey] > params[toKey]) {
      delete params[fromKey]
      delete params[toKey]
    }
  })
  return params
}

export const activeFilterCount = (filters) =>
  Object.values(filters).filter(Boolean).length

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// "2026-12-03" -> "03 Dec 2026" (no time zone shift: the text is split, not parsed).
export const formatDay = (day) => {
  const [year, month, date] = String(day || '').split('-')
  const name = MONTHS[Number(month) - 1]
  return year && name && date ? `${date} ${name} ${year}` : String(day || '')
}

const dateRangeLabel = (title, from, to) => {
  if (from && to) {
    return `${title}: ${formatDay(from)} – ${formatDay(to)}`
  }
  return from ? `${title}: from ${formatDay(from)}` : `${title}: until ${formatDay(to)}`
}

const labelFrom = (pairs, value) =>
  (pairs.find(([optionValue]) => optionValue === value) || [])[1] || value

const rowLabel = (rows, value) =>
  ((rows || []).find((row) => row.value === value) || {}).label || 'Selected'

// One chip per active filter (a date range is one chip); removing a chip
// clears only that filter.
export const payoutFilterChips = (filters, options, onChange) => {
  const clear = (...keys) => () =>
    onChange({ ...filters, ...Object.fromEntries(keys.map((key) => [key, ''])) })
  const chips = []
  const add = (key, label) => chips.push({ key, label, onRemove: clear(key) })
  if (filters.status) {
    add('status', `Status: ${labelFrom(STATUS_OPTIONS, filters.status)}`)
  }
  if (filters.companyId) {
    add('companyId', `Company: ${rowLabel(options.companies, filters.companyId)}`)
  }
  if (filters.storeId) {
    add('storeId', `Store: ${rowLabel(options.stores, filters.storeId)}`)
  }
  if (filters.approvalStatus) {
    add('approvalStatus', `Approval: ${labelFrom(APPROVAL_OPTIONS, filters.approvalStatus)}`)
  }
  if (filters.linkState) {
    add('linkState', `Customer link: ${labelFrom(LINK_OPTIONS, filters.linkState)}`)
  }
  if (filters.paidBy) {
    add('paidBy', `Paid by: ${rowLabel(options.paidBy, filters.paidBy)}`)
  }
  if (filters.decidedBy) {
    add('decidedBy', `Approved / rejected by: ${rowLabel(options.decidedBy, filters.decidedBy)}`)
  }
  if (filters.logisticsStatus) {
    add('logisticsStatus', `Logistics: ${filters.logisticsStatus}`)
  }
  // Date ranges: one chip per range (added for every filter set).
  const dateRanges = [
    ['createdFrom', 'createdTo', 'Created'],
    ['paidFrom', 'paidTo', 'Paid on'],
  ]
  dateRanges.forEach(([fromKey, toKey, title]) => {
    if (filters[fromKey] || filters[toKey]) {
      chips.push({
        key: fromKey,
        label: dateRangeLabel(title, filters[fromKey], filters[toKey]),
        onRemove: clear(fromKey, toKey),
      })
    }
  })
  return chips
}
