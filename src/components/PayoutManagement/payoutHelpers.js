// Customer Payouts: badge colours, labels and the pure helpers behind the
// table, cards, details popup and Excel export.
import { NOT_SENT, logisticsStatusText } from '../LogisticsStatus/logisticsStatusHelpers'

// Badge colours used by more than one badge.
export const NEUTRAL_BADGE = 'bg-gray-100 text-gray-800'
export const RED_BADGE = 'bg-red-100 text-red-800'
export const GREEN_BADGE = 'bg-green-100 text-green-800'

export const STATUS_BADGES = {
  PENDING_APPROVAL: 'bg-amber-100 text-amber-800',
  READY_FOR_PAYMENT: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-indigo-100 text-indigo-800',
  STATUS_UNKNOWN: NEUTRAL_BADGE,
  EXPIRED: RED_BADGE,
  FAILED: RED_BADGE,
  AWAITING_VPA: 'bg-amber-100 text-amber-800',
  PAID: GREEN_BADGE,
  COMPLETED: GREEN_BADGE,
}

export const STATUS_BADGE = 'inline-block px-2.5 py-0.5 rounded text-xs font-semibold'

// The shared search box is 350px wide; on narrow phones it shrinks to fit.
export const SEARCH_BOX_STYLE = { width: '100%', maxWidth: 350, marginLeft: 0 }

export const formatPayoutDate = (value) =>
  value ? new Date(value).toLocaleString('en-IN') : ''

export const PROVIDER_LABELS = {
  HSBC_UPI: 'UPI',
  HSBC_IMPS: 'IMPS',
  HSBC_NEFT: 'NEFT',
}

export const PROVIDER_BADGES = {
  HSBC_UPI: 'bg-purple-100 text-purple-800',
  HSBC_IMPS: 'bg-sky-100 text-sky-800',
  HSBC_NEFT: 'bg-teal-100 text-teal-800',
}

export const RECEIPT_BADGES = {
  COMPLETED: GREEN_BADGE,
  PROCESSING: 'bg-indigo-100 text-indigo-800',
  FAILED: RED_BADGE,
  NOT_READY: NEUTRAL_BADGE,
}

export const RECEIPT_LABELS = {
  COMPLETED: 'Emailed',
  PROCESSING: 'Generating',
  FAILED: 'Failed',
  NOT_READY: 'Not ready',
}

// The Actions column stays pinned to the right edge when the table scrolls
// sideways on smaller laptops.

export const TD_CLASS =
  'px-4 py-2 text-sm text-center md:px-6 md:py-3 md:text-base whitespace-nowrap'
export const TH_CLASS =
  'px-4 py-2 text-sm font-medium md:px-6 md:py-3 md:text-base whitespace-nowrap text-center'
export const TABLE_HEADERS = [
  'Lead',
  'Store / Sales Person',
  'Amount',
  'Mode',
  'Status',
  'Approval',
  'Payout to',
  'Order / RRN',
  'Paid On',
  'Receipt',
  'Logistics',
  'Logistics Status',
  'Actions',
]

export const canSendToLogistics = (item) =>
  item.status === 'SUCCESS' && !item.logistics?.lotId

export const isBankTransfer = (item) =>
  ['HSBC_IMPS', 'HSBC_NEFT'].includes(item.provider)

export const providerLabel = (item) => PROVIDER_LABELS[item.provider] || item.provider || '-'

export const userLabel = (user) => user?.name || user?.email || ''

// Who sent the device to logistics: a person, or the system right after the
// payment succeeded.
export const logisticsBy = (logistics) =>
  logistics?.automatic ? 'Automatic (after payment)' : userLabel(logistics?.assignedBy)

// Ordered lifecycle of a payout, built from the timestamps the API returns.
// Steps without a timestamp are omitted.
export const buildTimeline = (item) =>
  [
    { label: 'Payout created', at: item.createdAt, by: userLabel(item.initiatedBy) },
    {
      label: `Payment link ${item.linkNotificationState === 'FAILED' ? 'failed to send' : 'sent to customer'}`,
      at: item.linkNotificationLastAttemptAt,
    },
    {
      label: isBankTransfer(item)
        ? 'Customer submitted bank details'
        : 'Customer submitted UPI ID',
      at: item.customerLinkSubmittedAt,
    },
    { label: 'UPI ID validated', at: item.vpaValidatedAt },
    {
      label: `Approval ${String(item.approval?.status || '').toLowerCase()}`,
      at: item.approval?.decidedAt,
      by: userLabel(item.approval?.decidedBy),
      note: item.approval?.remarks,
    },
    {
      label: 'Payment sent to HSBC',
      at: item.paymentClaimedAt,
      by: userLabel(item.paymentClaimedBy),
    },
    { label: 'Paid (confirmed by HSBC)', at: item.paidAt },
    { label: 'Payment failed', at: item.failedAt, note: item.statusMessage },
    { label: 'Receipt generated & emailed', at: item.receiptGeneratedAt },
    {
      label: `Success notification ${item.successNotificationState === 'FAILED' ? 'failed' : 'sent'}`,
      at: item.successNotificationLastAttemptAt,
    },
    { label: 'Last HSBC status check', at: item.lastStatusCheckedAt },
    {
      label: `Sent to logistics (${item.logistics?.lotCode || 'lot'})`,
      at: item.logistics?.assignedAt,
      by: logisticsBy(item.logistics),
      note: item.logistics?.remarks,
    },
  ]
    .filter((step) => step.at)
    .sort((a, b) => new Date(a.at) - new Date(b.at))

export const getResendLinkLabel = (item) => {
  if (item.status === 'FAILED') {
    return ['HSBC_IMPS', 'HSBC_NEFT'].includes(item.provider)
      ? 'Re-enter bank details'
      : 'Re-enter UPI'
  }
  if (item.linkNotificationState === 'FAILED') {
    return 'Retry Link'
  }
  return 'Send Link'
}

export const shouldShowResendLink = (item) =>
  item.status === 'EXPIRED' ||
  item.status === 'FAILED' ||
  (item.status === 'AWAITING_VPA' && item.linkNotificationState !== 'DELIVERED')

// Empty text for a missing value.
const blank = (value) => value || ''
const yesNo = (value) => (value ? 'Yes' : 'No')

export const toExportRow = (item) => ({
  'Payout ID': item._id,
  Lead: blank(item.leadId?.uniqueCode || item.leadId?._id),
  Store: blank(item.storeId?.storeName),
  Amount: Number(item.amount || 0),
  Status: item.status,
  'Status Message': blank(item.statusMessage),
  'Payment Mode': providerLabel(item),
  'Masked UPI': blank(item.beneficiaryVpaMasked),
  'Masked Account': blank(item.beneficiaryAccountMasked),
  'Sales Person': userLabel(item.initiatedBy),
  'Payment Sent By': userLabel(item.paymentClaimedBy),
  'Approval Required': yesNo(item.approval?.required),
  'Approval Status': blank(item.approval?.status),
  'Approval By': userLabel(item.approval?.decidedBy),
  'Approval Remarks': blank(item.approval?.remarks),
  'Merchant Order Number': blank(item.merchantOrderNo),
  'HSBC Reference': blank(item.providerReferenceNo),
  RRN: blank(item.providerTransactionRrn),
  'HSBC Code': blank(item.providerResponseCode),
  'HSBC Status': blank(item.providerStatus),
  'HSBC Message': blank(item.providerMessage),
  Attempts: item.attempts?.length || 0,
  'Receipt State': blank(item.receiptState),
  'Receipt Generated': formatPayoutDate(item.receiptGeneratedAt),
  Created: formatPayoutDate(item.createdAt),
  'Payment Sent': formatPayoutDate(item.paymentClaimedAt),
  Paid: formatPayoutDate(item.paidAt),
  Failed: formatPayoutDate(item.failedAt),
  'Logistics Lot': blank(item.logistics?.lotCode),
  'Sent To Logistics': formatPayoutDate(item.logistics?.assignedAt),
  'Sent To Logistics By': logisticsBy(item.logistics),
  'Logistics Status': blank(payoutLogisticsStatus(item)),
})

// Shipment stage from Warehouse & Logistics. "Not Sent" only matters once the
// payment has succeeded; before that the column shows "-".
export const payoutLogisticsStatus = (item) =>
  item.logisticsStatus === NOT_SENT && item.status !== 'SUCCESS'
    ? ''
    : logisticsStatusText(item.logisticsStatus)

export const getActedRowId = (updated) =>
  updated && String(updated._id || updated.id || '')

// Fields an action response may update on its row, in this order.
const ACTED_ROW_FIELDS = [
  'status',
  'statusMessage',
  'merchantOrderNo',
  'providerTransactionRrn',
  'providerStatus',
  'providerMessage',
  'providerResponseCode',
  'lastStatusCheckedAt',
  'paidAt',
  'failedAt',
  'paymentClaimedAt',
  'receiptState',
  'logistics',
]

// The row with the action response applied; a field the response leaves
// out keeps the row's value.
const mergeActedRow = (item, updated) => {
  const merged = { ...item }
  for (const field of ACTED_ROW_FIELDS) {
    merged[field] = updated[field] ?? item[field]
  }
  // Keep the populated user objects from the list; action responses
  // carry approval.decidedBy as a bare id.
  merged.approval = updated.approval
    ? {
        ...updated.approval,
        decidedBy: item.approval?.decidedBy ?? updated.approval.decidedBy,
      }
    : item.approval
  return merged
}

export const reconcileActedRow = (updated, updatedId, items) =>
  items.map((item) => (String(item._id) === updatedId ? mergeActedRow(item, updated) : item))
