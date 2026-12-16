// Logistics (shipment) status shown on Customer Payouts and Store Payments.
// The values come from Warehouse & Logistics; "Not Sent" means the payout has
// not been handed to logistics yet and "Mixed" means a lot's devices are at
// different stages (see logisticsSummary).

export const NOT_SENT = 'Not Sent'
export const MIXED = 'Mixed'

export const LOGISTICS_STATUS_COLORS = {
  [NOT_SENT]: 'bg-gray-100 text-gray-700 border border-gray-300',
  'Not Booked': 'bg-amber-50 text-amber-800 border border-amber-300',
  Booked: 'bg-blue-50 text-blue-800 border border-blue-300',
  'Pickup Registered': 'bg-blue-50 text-blue-800 border border-blue-300',
  'Out For Pickup': 'bg-indigo-50 text-indigo-800 border border-indigo-300',
  'Pickup Complete': 'bg-indigo-50 text-indigo-800 border border-indigo-300',
  'In Transit': 'bg-purple-50 text-purple-800 border border-purple-300',
  Delivered: 'bg-green-50 text-green-800 border border-green-300',
  Cancelled: 'bg-red-50 text-red-700 border border-red-300',
  [MIXED]: 'bg-gray-100 text-gray-800 border border-gray-300',
}

// Logistics Status filter choices on Customer Payouts and Store Payments, in
// shipment order. "Not Sent" means not on the Logistics screen yet (payment not
// done); the rest are the stages shown on that screen.
export const LOGISTICS_FILTER_OPTIONS = [
  NOT_SENT,
  'Not Booked',
  'Booked',
  'Pickup Registered',
  'Out For Pickup',
  'Pickup Complete',
  'In Transit',
  'Delivered',
  'Cancelled',
].map((status) => [status, status])

export const logisticsStatusColor = (status) =>
  LOGISTICS_STATUS_COLORS[status] || 'bg-gray-100 text-gray-700 border border-gray-300'

// "2 Delivered · 1 In Transit" for a lot whose devices are at different stages.
export const logisticsSummaryText = (summary = []) =>
  summary.map((row) => `${row.count} ${row.status}`).join(' · ')

// Text for exports and cards: the status, or the per-stage counts when mixed.
export const logisticsStatusText = (status, summary) => {
  if (!status) {
    return ''
  }
  return status === MIXED ? logisticsSummaryText(summary) || MIXED : status
}
