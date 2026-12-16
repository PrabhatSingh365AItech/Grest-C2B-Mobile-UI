// Customer Payouts: table row, card, action buttons and popups.
import PropTypes from 'prop-types'
import DataCard, { CardField } from '../DataCard/DataCard'
import LogisticsStatusBadge from '../LogisticsStatus/LogisticsStatusBadge'
import { formatStatusCheckedAt, getPayoutDisplayState } from '../../utils/payoutDisplay'
import {
  GREEN_BADGE,
  NEUTRAL_BADGE,
  STATUS_BADGES,
  STATUS_BADGE,
  formatPayoutDate,
  PROVIDER_BADGES,
  RECEIPT_BADGES,
  RECEIPT_LABELS,
  TD_CLASS,
  canSendToLogistics,
  isBankTransfer,
  providerLabel,
  userLabel,
  buildTimeline,
  getResendLinkLabel,
  shouldShowResendLink,
  payoutLogisticsStatus,
} from './payoutHelpers'

const NOT_REQUIRED = 'Not required'

// Badge classes: the colour for this key, or neutral grey.
const badgeClass = (colours, key) => `${STATUS_BADGE} ${colours[key] || NEUTRAL_BADGE}`

export const LogisticsCell = ({ item }) => {
  if (item.logistics?.lotId) {
    return (
      <>
        <span className={`${STATUS_BADGE} ${GREEN_BADGE}`}>
          In Logistics
        </span>
        <p className='mt-1 text-xs font-medium text-gray-700'>
          {item.logistics.lotCode}
        </p>
        <p className='text-xs text-gray-500'>
          {formatPayoutDate(item.logistics.assignedAt)}
        </p>
        {item.logistics.automatic && (
          <p className='text-xs text-gray-500'>Sent automatically</p>
        )}
      </>
    )
  }
  if (item.status === 'SUCCESS') {
    // Normally sent automatically on payment success; this shows only if that
    // hand-off is still pending (it is retried in the background).
    return (
      <span className={`${STATUS_BADGE} bg-amber-100 text-amber-800`}>
        Not sent
      </span>
    )
  }
  return '-'
}

LogisticsCell.propTypes = {
  item: PropTypes.object.isRequired,
}

const rowBackground = (index) => (index % 2 === 0 ? 'bg-gray-200' : 'bg-white')

// Under the status badge: HSBC code / message, failure reason, last check.
const RowStatusNotes = ({ item }) => (
  <>
    {(item.providerResponseCode || item.providerStatus) && (
      <p className='mt-1 max-w-52 whitespace-normal text-xs text-gray-600'>
        HSBC: {[item.providerResponseCode, item.providerStatus].filter(Boolean).join(' / ')}
        {item.providerMessage ? ` — ${item.providerMessage}` : ''}
      </p>
    )}
    {item.status === 'FAILED' && item.statusMessage && (
      <p className='mt-1 max-w-52 whitespace-normal text-xs text-red-700'>
        {item.statusMessage}
      </p>
    )}
    {item.lastStatusCheckedAt && (
      <p className='mt-1 text-xs text-gray-500'>
        Checked: {formatStatusCheckedAt(item.lastStatusCheckedAt)}
      </p>
    )}
  </>
)

RowStatusNotes.propTypes = { item: PropTypes.object.isRequired }

const RowApproval = ({ item }) => {
  if (!item.approval?.required) {
    return NOT_REQUIRED
  }
  return (
    <>
      <p className='font-medium text-black'>{item.approval?.status || 'PENDING'}</p>
      {item.approval?.decidedBy && (
        <p className='text-xs text-gray-500'>by {userLabel(item.approval.decidedBy)}</p>
      )}
    </>
  )
}

RowApproval.propTypes = { item: PropTypes.object.isRequired }

const RowPaidOn = ({ item }) => {
  if (!item.paidAt) {
    return '-'
  }
  return (
    <>
      <p>{formatPayoutDate(item.paidAt)}</p>
      {item.paymentClaimedBy && (
        <p className='text-xs text-gray-500'>by {userLabel(item.paymentClaimedBy)}</p>
      )}
    </>
  )
}

RowPaidOn.propTypes = { item: PropTypes.object.isRequired }

export const PayoutRow = ({
  item,
  index,
  busyId,
  onAction,
  onReject,
  onView,
  onSendToLogistics,
}) => (
  <tr className={rowBackground(index)}>
    <td className={TD_CLASS}>
      <p className='font-medium'>{item.leadId?.uniqueCode || item.leadId?._id}</p>
      <p className='text-xs text-gray-500'>{formatPayoutDate(item.createdAt)}</p>
    </td>
    <td className={TD_CLASS}>
      <p>{item.storeId?.storeName || '-'}</p>
      {item.initiatedBy && (
        <p className='text-xs text-gray-500'>{userLabel(item.initiatedBy)}</p>
      )}
    </td>
    <td className={TD_CLASS}>
      <span className='font-semibold'>₹{Number(item.amount).toFixed(2)}</span>
    </td>
    <td className={TD_CLASS}>
      <span className={badgeClass(PROVIDER_BADGES, item.provider)}>
        {providerLabel(item)}
      </span>
    </td>
    <td className={TD_CLASS}>
      <span className={badgeClass(STATUS_BADGES, item.status)}>
        {getPayoutDisplayState(item).statusLabel}
      </span>
      <RowStatusNotes item={item} />
    </td>
    <td className={TD_CLASS}>
      <RowApproval item={item} />
    </td>
    <td className={TD_CLASS}>
      {isBankTransfer(item)
        ? item.beneficiaryAccountMasked || '-'
        : item.beneficiaryVpaMasked || '-'}
    </td>
    <td className={TD_CLASS}>
      <p className='font-medium'>{item.merchantOrderNo || '-'}</p>
      <p className='text-sm text-gray-500'>
        RRN: {item.providerTransactionRrn || '-'}
      </p>
    </td>
    <td className={TD_CLASS}>
      <RowPaidOn item={item} />
    </td>
    <td className={TD_CLASS}>
      <span className={badgeClass(RECEIPT_BADGES, item.receiptState)}>
        {RECEIPT_LABELS[item.receiptState] || item.receiptState || '-'}
      </span>
    </td>
    <td className={TD_CLASS}>
      <LogisticsCell item={item} />
    </td>
    <td className={TD_CLASS}>
      <LogisticsStatusBadge status={payoutLogisticsStatus(item)} />
    </td>
    <td className={TD_CLASS}>
      <PayoutActions
        item={item}
        busyId={busyId}
        onAction={onAction}
        onReject={onReject}
        onView={onView}
        onSendToLogistics={onSendToLogistics}
      />
    </td>
  </tr>
)

PayoutRow.propTypes = {
  item: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  busyId: PropTypes.string.isRequired,
  onAction: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onSendToLogistics: PropTypes.func.isRequired,
}

export const DetailField = ({ label, children }) => (
  <div>
    <p className='text-xs uppercase tracking-wide text-gray-500'>{label}</p>
    <p className='break-words font-medium text-gray-900'>{children || '-'}</p>
  </div>
)

DetailField.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
}

// Logistics line of the details popup.
const logisticsDetailText = (item) => {
  if (item.logistics?.lotCode) {
    return `In logistics · ${item.logistics.lotCode}`
  }
  return item.status === 'SUCCESS' ? 'Not sent yet' : 'Available after payment succeeds'
}

const TimelineList = ({ timeline }) => {
  if (timeline.length === 0) {
    return <p className='text-sm text-gray-500'>No events yet.</p>
  }
  return (
    <ol className='border-l-2 border-gray-300 pl-4'>
      {timeline.map((step) => (
        <li key={`${step.label}-${step.at}`} className='mb-3'>
          <p className='font-medium'>{step.label}</p>
          <p className='text-xs text-gray-500'>
            {formatPayoutDate(step.at)}
            {step.by ? ` · ${step.by}` : ''}
          </p>
          {step.note && <p className='text-xs text-gray-700'>{step.note}</p>}
        </li>
      ))}
    </ol>
  )
}

TimelineList.propTypes = { timeline: PropTypes.array.isRequired }

const AttemptsTable = ({ attempts }) => {
  if (attempts.length === 0) {
    return <p className='text-sm text-gray-500'>No HSBC calls made yet.</p>
  }
  return (
    <div className='overflow-x-auto rounded-md border'>
      <table className='w-full text-sm'>
        <thead className='bg-gray-100'>
          <tr>
            <th className='px-3 py-2 text-left'>Time</th>
            <th className='px-3 py-2 text-left'>Outcome</th>
            <th className='px-3 py-2 text-left'>HTTP</th>
            <th className='px-3 py-2 text-left'>Code</th>
            <th className='px-3 py-2 text-left'>Message</th>
            <th className='px-3 py-2 text-left'>Reference</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt, attemptIndex) => (
            <tr key={attempt._id || attemptIndex} className='border-t align-top'>
              <td className='px-3 py-2 whitespace-nowrap'>
                {formatPayoutDate(attempt.attemptedAt)}
              </td>
              <td className='px-3 py-2'>{attempt.outcome || '-'}</td>
              <td className='px-3 py-2'>{attempt.httpStatus || '-'}</td>
              <td className='px-3 py-2'>{attempt.responseCode || '-'}</td>
              <td className='px-3 py-2'>{attempt.responseMessage || '-'}</td>
              <td className='px-3 py-2 break-all'>
                {attempt.requestReference || '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

AttemptsTable.propTypes = { attempts: PropTypes.array.isRequired }

export const PayoutDetailsModal = ({ item, onClose }) => {
  if (!item) {
    return null
  }
  const timeline = buildTimeline(item)
  const attempts = item.attempts || []
  return (
    <div
      className='fixed inset-0 z-[60] grid place-items-center bg-black/50 px-4'
      onClick={onClose}
    >
      <div
        className='max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-4 shadow-xl sm:p-5'
        onClick={(event) => event.stopPropagation()}
      >
        <div className='flex items-start justify-between gap-4'>
          <div className='min-w-0'>
            <h2 className='break-words text-lg font-semibold sm:text-xl'>
              Payout {item.leadId?.uniqueCode || ''}
            </h2>
            <p className='break-all text-sm text-gray-500'>ID: {item._id}</p>
          </div>
          <button
            type='button'
            onClick={onClose}
            className='shrink-0 rounded-md border px-3 py-1 text-sm'
          >
            Close
          </button>
        </div>

        <h3 className='mt-5 mb-2 font-semibold'>Summary</h3>
        <div className='grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 md:grid-cols-3'>
          <DetailField label='Amount'>
            ₹{Number(item.amount || 0).toFixed(2)} {item.currency || 'INR'}
          </DetailField>
          <DetailField label='Payment mode'>{providerLabel(item)} (HSBC)</DetailField>
          <DetailField label='Status'>
            {getPayoutDisplayState(item).statusLabel}
          </DetailField>
          <DetailField label='Status message'>{item.statusMessage}</DetailField>
          <DetailField label='Store'>{item.storeId?.storeName}</DetailField>
          <DetailField label='Sales person'>{userLabel(item.initiatedBy)}</DetailField>
          <DetailField label={isBankTransfer(item) ? 'Bank account' : 'UPI ID'}>
            {isBankTransfer(item)
              ? item.beneficiaryAccountMasked
              : item.beneficiaryVpaMasked}
          </DetailField>
          <DetailField label='Payment sent by'>
            {userLabel(item.paymentClaimedBy)}
          </DetailField>
          <DetailField label='Paid on'>{formatPayoutDate(item.paidAt)}</DetailField>
        </div>

        <h3 className='mt-5 mb-2 font-semibold'>HSBC references</h3>
        <div className='grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 md:grid-cols-3'>
          <DetailField label='Order number'>{item.merchantOrderNo}</DetailField>
          <DetailField label='RRN / UTR'>{item.providerTransactionRrn}</DetailField>
          <DetailField label='HSBC reference'>{item.providerReferenceNo}</DetailField>
          <DetailField label='HSBC transaction ID'>
            {item.providerTransactionId}
          </DetailField>
          <DetailField label='HSBC code / status'>
            {[item.providerResponseCode, item.providerStatus]
              .filter(Boolean)
              .join(' / ')}
          </DetailField>
          <DetailField label='HSBC message'>{item.providerMessage}</DetailField>
        </div>

        <h3 className='mt-5 mb-2 font-semibold'>Approval, receipt &amp; notifications</h3>
        <div className='grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 md:grid-cols-3'>
          <DetailField label='Approval'>
            {item.approval?.required
              ? item.approval?.status || 'PENDING'
              : NOT_REQUIRED}
          </DetailField>
          <DetailField label='Approved / rejected by'>
            {userLabel(item.approval?.decidedBy)}
          </DetailField>
          <DetailField label='Approval remarks'>{item.approval?.remarks}</DetailField>
          <DetailField label='Receipt'>
            {RECEIPT_LABELS[item.receiptState] || item.receiptState}
          </DetailField>
          <DetailField label='Payment link to customer'>
            {item.linkNotificationState}
            {item.linkNotificationError ? ` — ${item.linkNotificationError}` : ''}
          </DetailField>
          <DetailField label='Success notification'>
            {item.successNotificationState}
          </DetailField>
          <DetailField label='Logistics'>{logisticsDetailText(item)}</DetailField>
          <DetailField label='Sent to logistics by'>
            {userLabel(item.logistics?.assignedBy)}
          </DetailField>
          <DetailField label='Sent to logistics on'>
            {formatPayoutDate(item.logistics?.assignedAt)}
          </DetailField>
        </div>

        <h3 className='mt-5 mb-2 font-semibold'>Timeline</h3>
        <TimelineList timeline={timeline} />

        <h3 className='mt-5 mb-2 font-semibold'>HSBC attempts ({attempts.length})</h3>
        <AttemptsTable attempts={attempts} />
      </div>
    </div>
  )
}

PayoutDetailsModal.propTypes = {
  item: PropTypes.object,
  onClose: PropTypes.func.isRequired,
}

export const PayoutActions = ({
  item,
  busyId,
  onAction,
  onReject,
  onView,
  onSendToLogistics,
  inCard,
}) => {
  const disabled = busyId === item._id
  return (
    <div
      className={
        inCard
          ? 'flex flex-wrap gap-2 [&>button]:min-h-[36px] [&>button]:flex-1 [&>button]:whitespace-nowrap'
          : 'flex justify-center gap-1.5 whitespace-nowrap'
      }
    >
      <button
        type='button'
        onClick={() => onView(item)}
        className='border border-primary bg-white text-primary px-2 py-1 text-sm font-medium rounded-md'
      >
        View
      </button>
      {canSendToLogistics(item) && (
        <button
          type='button'
          disabled={disabled}
          onClick={() => onSendToLogistics(item)}
          title='Hand this device to the logistics team for pickup'
          className='bg-emerald-600 text-white px-2 py-1 text-sm font-medium rounded-md disabled:opacity-60'
        >
          Send to Logistics
        </button>
      )}
      {item.status === 'PENDING_APPROVAL' && (
        <>
          <button
            disabled={disabled}
            onClick={() => onAction(item._id, 'approval', { approved: true })}
            className='bg-green-600 text-white px-2 py-1 text-sm font-medium rounded-md disabled:opacity-60'
          >
            Approve
          </button>
          <button
            disabled={disabled}
            onClick={() => onReject(item)}
            className='bg-red-600 text-white px-2 py-1 text-sm font-medium rounded-md disabled:opacity-60'
          >
            Reject
          </button>
        </>
      )}
      {item.status === 'READY_FOR_PAYMENT' && (
        <button
          disabled={disabled}
          onClick={() => onAction(item._id, 'pay')}
          className='bg-primary text-white px-2 py-1 text-sm font-medium rounded-md disabled:opacity-60'
        >
          Make Payment
        </button>
      )}
      {['PROCESSING', 'STATUS_UNKNOWN'].includes(item.status) && (
        <button
          disabled={disabled}
          onClick={() => onAction(item._id, 'status')}
          className='border border-primary bg-white text-primary px-2 py-1 text-sm font-medium rounded-md disabled:opacity-60'
        >
          Check Status
        </button>
      )}
      {shouldShowResendLink(item) && (
        <button
          disabled={disabled}
          onClick={() => onAction(item._id, 'resend-link')}
          className='border border-primary bg-white text-primary px-2 py-1 text-sm font-medium rounded-md disabled:opacity-60'
        >
          {getResendLinkLabel(item)}
        </button>
      )}
    </div>
  )
}

PayoutActions.propTypes = {
  item: PropTypes.object.isRequired,
  busyId: PropTypes.string.isRequired,
  onAction: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onSendToLogistics: PropTypes.func.isRequired,
  inCard: PropTypes.bool,
}

PayoutActions.defaultProps = { inCard: false }

// " by Name" after a value, when there is a person.
const byText = (user) => (user ? ' by ' + userLabel(user) : '')

const cardApprovalText = (item) => {
  if (!item.approval?.required) {
    return NOT_REQUIRED
  }
  return `${item.approval?.status || 'PENDING'}${byText(item.approval?.decidedBy)}`
}

const cardPaidOnText = (item) => {
  if (!item.paidAt) {
    return ''
  }
  return `${formatPayoutDate(item.paidAt)}${byText(item.paymentClaimedBy)}`
}

const cardLogisticsText = (item) => {
  if (item.logistics?.lotId) {
    const automatic = item.logistics.automatic ? ' (automatic)' : ''
    return `${item.logistics.lotCode || 'In logistics'}${automatic}`
  }
  return item.status === 'SUCCESS' ? 'Not sent' : ''
}

// Phones and tablets: one card per payout instead of the wide table.
export const PayoutCard = ({
  item,
  busyId,
  onAction,
  onReject,
  onView,
  onSendToLogistics,
}) => (
  <DataCard
    title={item.leadId?.uniqueCode || item.leadId?._id}
    subtitle={formatPayoutDate(item.createdAt)}
    amount={`₹${Number(item.amount).toFixed(2)}`}
    badges={
      <>
        <span className={badgeClass(PROVIDER_BADGES, item.provider)}>
          {providerLabel(item)}
        </span>
        <span className={badgeClass(STATUS_BADGES, item.status)}>
          {getPayoutDisplayState(item).statusLabel}
        </span>
        <span className={badgeClass(RECEIPT_BADGES, item.receiptState)}>
          Receipt: {RECEIPT_LABELS[item.receiptState] || item.receiptState || '-'}
        </span>
      </>
    }
    note={
      <>
        {(item.providerResponseCode || item.providerStatus) && (
          <p className='text-xs text-gray-600'>
            HSBC: {[item.providerResponseCode, item.providerStatus].filter(Boolean).join(' / ')}
            {item.providerMessage ? ` — ${item.providerMessage}` : ''}
          </p>
        )}
        {item.status === 'FAILED' && item.statusMessage && (
          <p className='text-xs text-red-700'>{item.statusMessage}</p>
        )}
      </>
    }
    actions={
      <PayoutActions
        item={item}
        busyId={busyId}
        onAction={onAction}
        onReject={onReject}
        onView={onView}
        onSendToLogistics={onSendToLogistics}
        inCard
      />
    }
  >
    <CardField label='Store'>{item.storeId?.storeName}</CardField>
    <CardField label='Sales person'>{userLabel(item.initiatedBy)}</CardField>
    <CardField label='Approval'>{cardApprovalText(item)}</CardField>
    <CardField label='Payout to'>
      {isBankTransfer(item) ? item.beneficiaryAccountMasked : item.beneficiaryVpaMasked}
    </CardField>
    <CardField label='Order no.' wide>
      <span className='break-words'>{item.merchantOrderNo}</span>
    </CardField>
    <CardField label='RRN'>
      <span className='break-words'>{item.providerTransactionRrn}</span>
    </CardField>
    <CardField label='Paid on'>{cardPaidOnText(item)}</CardField>
    <CardField label='Logistics'>{cardLogisticsText(item)}</CardField>
    <CardField label='Logistics status'>
      <LogisticsStatusBadge status={payoutLogisticsStatus(item)} />
    </CardField>
    {item.lastStatusCheckedAt && (
      <CardField label='Last checked'>
        {formatStatusCheckedAt(item.lastStatusCheckedAt)}
      </CardField>
    )}
  </DataCard>
)

PayoutCard.propTypes = {
  item: PropTypes.object.isRequired,
  busyId: PropTypes.string.isRequired,
  onAction: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onSendToLogistics: PropTypes.func.isRequired,
}

export const SendToLogisticsModal = ({ item, busy, onClose, onSubmit }) => {
  if (!item) {
    return null
  }
  return (
    <div className='fixed inset-0 z-[60] grid place-items-center bg-black/50 px-4'>
      <div className='max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-4 shadow-xl sm:p-5'>
        <h2 className='text-xl font-semibold'>Send device to logistics</h2>
        <p className='mt-2 text-sm text-gray-600'>
          The customer has been paid. This hands the device to the logistics team
          for pickup from the store. It will appear on the Logistics screen marked
          as <span className='font-medium'>Customer Payout</span>.
        </p>
        <dl className='mt-4 grid grid-cols-2 gap-x-4 gap-y-2 rounded-md bg-gray-50 p-3 text-sm'>
          <dt className='text-gray-500'>Lead</dt>
          <dd className='font-medium'>{item.leadId?.uniqueCode || '-'}</dd>
          <dt className='text-gray-500'>Store</dt>
          <dd className='font-medium'>{item.storeId?.storeName || '-'}</dd>
          <dt className='text-gray-500'>Amount paid</dt>
          <dd className='font-medium'>₹{Number(item.amount || 0).toFixed(2)}</dd>
          <dt className='text-gray-500'>Paid via</dt>
          <dd className='font-medium'>
            {providerLabel(item)} · {formatPayoutDate(item.paidAt) || '-'}
          </dd>
        </dl>
        <div className='mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
          <button
            type='button'
            disabled={busy}
            onClick={onClose}
            className='rounded-md border px-4 py-2 disabled:opacity-60'
          >
            Cancel
          </button>
          <button
            type='button'
            disabled={busy}
            onClick={onSubmit}
            className='rounded-md bg-emerald-600 px-4 py-2 text-white disabled:opacity-60'
          >
            {busy ? 'Sending…' : 'Send to Logistics'}
          </button>
        </div>
      </div>
    </div>
  )
}

SendToLogisticsModal.propTypes = {
  item: PropTypes.object,
  busy: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
}

export const RejectPayoutModal = ({ item, remarks, setRemarks, busy, onClose, onSubmit }) => {
  if (!item) {
    return null
  }
  return (
    <div className='fixed inset-0 z-[60] grid place-items-center bg-black/50 px-4'>
      <div className='max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white p-4 shadow-xl sm:p-5'>
        <h2 className='text-xl font-semibold'>Reject customer payout</h2>
        <p className='mt-2 text-sm text-gray-600'>
          Enter the reason for rejecting {item.leadId?.uniqueCode || 'this payout'}.
          The customer and Sales Person will be notified.
        </p>
        <textarea
          value={remarks}
          onChange={(event) => setRemarks(event.target.value)}
          maxLength={250}
          rows={4}
          autoFocus
          className='mt-4 w-full rounded-md border border-gray-300 p-3'
          placeholder='Rejection remark (required)'
        />
        <p className='mt-1 text-right text-xs text-gray-500'>{remarks.length}/250</p>
        <div className='mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end'>
          <button
            type='button'
            disabled={busy}
            onClick={onClose}
            className='rounded-md border px-4 py-2 disabled:opacity-60'
          >
            Cancel
          </button>
          <button
            type='button'
            disabled={busy || !remarks.trim()}
            onClick={onSubmit}
            className='rounded-md bg-red-600 px-4 py-2 text-white disabled:opacity-60'
          >
            Reject payout
          </button>
        </div>
      </div>
    </div>
  )
}

RejectPayoutModal.propTypes = {
  item: PropTypes.object,
  remarks: PropTypes.string.isRequired,
  setRemarks: PropTypes.func.isRequired,
  busy: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
}
