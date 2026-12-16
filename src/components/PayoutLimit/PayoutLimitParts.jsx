import { useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import toast from 'react-hot-toast'
import { BeatLoader } from 'react-spinners'
import { TONE_CLASSES, expiryText, formatInr, limitStatus } from './payoutLimitHelpers'
import LimitModal, { MODAL_BUTTON } from './LimitModal'

// Same full-screen loader as Customer Payouts and Store Payments.
export const LoadingOverlay = ({ loading }) => {
  if (!loading) {
    return null
  }
  return (
    <div className='fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50'>
      <BeatLoader color='var(--primary-color)' size={15} />
    </div>
  )
}

LoadingOverlay.propTypes = {
  loading: PropTypes.bool.isRequired,
}

export const Chip = ({ tone, children }) => (
  <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium border ${TONE_CLASSES[tone] || TONE_CLASSES.gray}`}>
    {children}
  </span>
)

Chip.propTypes = { tone: PropTypes.string, children: PropTypes.node }

const Figure = ({ label, value, strong }) => (
  <div className='flex flex-col'>
    <span className='text-xs font-semibold text-gray-600'>{label}</span>
    <span className={`text-sm ${strong ? 'font-semibold text-gray-900' : 'text-gray-800'}`}>{value}</span>
  </div>
)

Figure.propTypes = { label: PropTypes.string, value: PropTypes.string, strong: PropTypes.bool }

// One store's limit: Active / Not active, limit, limit left and expiry.
export const LimitSummary = ({ view }) => {
  const status = limitStatus(view)
  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <Chip tone={status.tone}>{status.label}</Chip>
        {status.reason && <span className='text-xs text-gray-600'>{status.reason}</span>}
      </div>
      {view?.configured && (
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
          <Figure label='Limit' value={formatInr(view.limitAmount)} />
          <Figure label='Limit left' value={formatInr(view.availableAmount)} strong />
          <Figure label='Expiry' value={expiryText(view)} />
        </div>
      )}
    </div>
  )
}

LimitSummary.propTypes = { view: PropTypes.object }

// A store user asks for more limit (amount + reason).
export const RequestLimitModal = ({ store, onClose, onSaved, defaultAmount = '', defaultReason = '' }) => {
  const [amount, setAmount] = useState(defaultAmount ? String(defaultAmount) : '')
  const [reason, setReason] = useState(defaultReason)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const value = Number(amount)
    if (!Number.isFinite(value) || value < 1) {
      setError('Enter the amount you need (at least ₹1)')
      return
    }
    if (reason.trim().length < 5) {
      setError('Please explain why the store needs more (at least 5 characters)')
      return
    }
    setBusy(true)
    setError('')
    try {
      const token = sessionStorage.getItem('authToken')
      await axios.post(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/limit-requests`,
        { storeId: store.storeId, amount: value, reason: reason.trim() },
        { headers: { Authorization: token } }
      )
      toast.success('Request sent. You will get a notification when it is decided.')
      onSaved()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not send the request')
    } finally {
      setBusy(false)
    }
  }

  return (
    <LimitModal
      title='Request more payout limit'
      subtitle={store.storeName}
      onClose={onClose}
      onSubmit={submit}
      layer='z-[1100]'
      footer={
        <>
          <button type='button' onClick={onClose} className={`${MODAL_BUTTON} border border-gray-300`}>
            Cancel
          </button>
          <button type='submit' disabled={busy} className={`${MODAL_BUTTON} bg-primary text-white`}>
            {busy ? 'Sending…' : 'Send request'}
          </button>
        </>
      }
    >
      <div className='flex flex-col gap-4'>
        <p className='text-xs text-blue-800 bg-blue-50 border border-blue-200 rounded-lg p-3'>
          Limit left: <b>{formatInr(store.availableAmount)}</b> of {formatInr(store.limitAmount)}. Your request goes to the
          store&apos;s Manager, the company&apos;s Sub Admin and Super Admin. Someone other than you must approve it.
        </p>
        <label className='flex flex-col gap-1.5'>
          <span className='text-sm font-medium'>Extra amount needed (₹)<span className='text-red-500'>*</span></span>
          <input
            type='number'
            inputMode='numeric'
            min='1'
            step='1'
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder='e.g. 50000'
            className='border border-gray-300 px-3 py-2.5 rounded-lg text-base sm:text-sm'
            required
          />
        </label>
        <label className='flex flex-col gap-1.5'>
          <span className='text-sm font-medium'>Why does the store need it?<span className='text-red-500'>*</span></span>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            rows={3}
            placeholder='e.g. Festival sale: about 20 more phones expected this week'
            className='border border-gray-300 px-3 py-2.5 rounded-lg text-base sm:text-sm resize-none'
            required
          />
        </label>
        {error && <p className='text-sm text-red-600'>{error}</p>}
      </div>
    </LimitModal>
  )
}

RequestLimitModal.propTypes = {
  store: PropTypes.shape({
    storeId: PropTypes.string,
    storeName: PropTypes.string,
    availableAmount: PropTypes.number,
    limitAmount: PropTypes.number,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
  defaultAmount: PropTypes.number,
  defaultReason: PropTypes.string,
}
