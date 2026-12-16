export const EMPTY_STORE_PAYMENT_FILTERS = {
  companyId: '',
  storeId: '',
  region: '',
  paymentMode: '',
  logisticsStatus: '',
  fromDate: '',
  toDate: '',
  paidFrom: '',
  paidTo: '',
}

export const PAYMENT_MODE_OPTIONS = [
  ['COMPANY_ACCOUNTS', 'Company Accounts'],
  ['MANAGER_FUNDS', 'Manager Funds'],
  ['PREPAID_DEFERRED', 'Pre-paid / Deferred'],
]

export const DATE_RANGES = [
  ['fromDate', 'toDate', 'Request date'],
  ['paidFrom', 'paidTo', 'Paid-on date'],
]

// A date range is sent only when both days are picked and From is not after To.
const rangeProblem = (filters, fromKey, toKey) => {
  const from = filters[fromKey]
  const to = filters[toKey]
  if (!from && !to) {
    return ''
  }
  if (!from || !to) {
    return 'pick both From and To'
  }
  if (from > to) {
    return 'the From date is after the To date'
  }
  return ''
}

export const dateRangeNotes = (filters) =>
  DATE_RANGES.map(([fromKey, toKey, label]) => {
    const problem = rangeProblem(filters, fromKey, toKey)
    return problem ? `${label}: ${problem}, so it is not applied yet.` : ''
  }).filter(Boolean)

export const storePaymentFilterParams = (filters) => {
  const params = {}
  ;['companyId', 'storeId', 'region', 'paymentMode', 'logisticsStatus'].forEach((key) => {
    if (filters[key]) {
      params[key] = filters[key]
    }
  })
  DATE_RANGES.forEach(([fromKey, toKey]) => {
    if (!rangeProblem(filters, fromKey, toKey) && filters[fromKey]) {
      params[fromKey] = filters[fromKey]
      params[toKey] = filters[toKey]
    }
  })
  return params
}

export const activeFilterCount = (filters) =>
  Object.values(filters).filter(Boolean).length

const sameText = (a, b) =>
  String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase()

// Stores shown in the Store dropdown: narrowed by the company and region picked.
export const visibleStores = (stores, filters) =>
  (stores || []).filter(
    (store) =>
      (!filters.companyId || String(store.companyId || '') === filters.companyId) &&
      (!filters.region || sameText(store.region, filters.region))
  )

// Regions taken from the stores (blank ones skipped, duplicates merged).
export const regionOptions = (stores, companyId) => {
  const seen = new Map()
  ;(stores || []).forEach((store) => {
    const region = String(store.region || '').trim()
    if (!region || (companyId && String(store.companyId || '') !== companyId)) {
      return
    }
    const key = region.toLowerCase()
    if (!seen.has(key)) {
      seen.set(key, region)
    }
  })
  return [...seen.values()].sort((a, b) => a.localeCompare(b))
}

// A picked store that no longer fits the company / region is cleared.
export const applyFilterChange = (filters, key, value, stores) => {
  const next = { ...filters, [key]: value }
  if ((key === 'companyId' || key === 'region') && next.storeId) {
    const stillVisible = visibleStores(stores, next).some(
      (store) => String(store._id) === next.storeId
    )
    if (!stillVisible) {
      next.storeId = ''
    }
  }
  if (key === 'companyId' && next.region && !regionOptions(stores, next.companyId).some((r) => sameText(r, next.region))) {
    next.region = ''
  }
  return next
}
