import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { BeatLoader } from 'react-spinners'
import { Chip, RequestLimitModal } from './PayoutLimitParts'
import { REQUEST_STATUS, formatInr } from './payoutLimitHelpers'
import LimitModal, { MODAL_BUTTON } from './LimitModal'

// Shown on the Sell Now screen when the store's payout limit is too low for
// this sale. The seller can ask for more straight away; the amount missing
// is filled in for them.
const LimitBlockedModal = ({ details, onClose }) => {
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [asking, setAsking] = useState(false)
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const token = sessionStorage.getItem('authToken')
    axios
      .get(`${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/limits`, {
        headers: { Authorization: token },
        params: { page: 1, limit: 50 },
      })
      .then((response) => {
        const items = response.data?.data?.items || []
        setStore(items.find((item) => String(item.storeId) === String(details.storeId)) || null)
      })
      .catch(() => setStore(null))
      .finally(() => setLoading(false))
  }, [details.storeId, sent])

  if (asking && store) {
    return (
      <RequestLimitModal
        store={store}
        defaultAmount={details.shortfallAmount || undefined}
        defaultReason={`A customer sale needs ${formatInr(details.neededAmount)}, but only ${formatInr(details.availableAmount)} is left.`}
        onClose={() => setAsking(false)}
        onSaved={() => {
          setAsking(false)
          setSent(true)
        }}
      />
    )
  }

  const open = store?.openRequest
  const openStatus = open ? REQUEST_STATUS[open.status] || { label: open.status, tone: 'gray' } : null

  return (
    <LimitModal
      title='Payout limit too low'
      subtitle={store?.storeName ? `${store.storeName} can't complete this sale yet.` : "Your store can't complete this sale yet."}
      onClose={onClose}
      layer='z-[1100]'
      footer={
        <>
          <button type='button' onClick={onClose} className={`${MODAL_BUTTON} border border-gray-300`}>
            {sent || open ? 'Close' : 'Not now'}
          </button>
          {!loading && !sent && !open && store?.canRequest && (
            <button type='button' onClick={() => setAsking(true)} className={`${MODAL_BUTTON} bg-primary text-white hover:opacity-90`}>
              Request more limit
            </button>
          )}
        </>
      }
    >
      <div className='flex flex-col gap-4'>
        <div className='grid grid-cols-3 gap-2 text-center'>
          <div className='rounded-lg bg-gray-50 px-1.5 py-3 sm:px-2'>
            <p className='text-xs text-gray-500'>This sale</p>
            <p className='break-words text-sm font-semibold text-gray-900 sm:text-base'>{formatInr(details.neededAmount)}</p>
          </div>
          <div className='rounded-lg bg-gray-50 px-1.5 py-3 sm:px-2'>
            <p className='text-xs text-gray-500'>Limit left</p>
            <p className='break-words text-sm font-semibold text-gray-900 sm:text-base'>{formatInr(details.availableAmount)}</p>
          </div>
          <div className='rounded-lg bg-rose-50 px-1.5 py-3 sm:px-2'>
            <p className='text-xs text-gray-500'>Short by</p>
            <p className='break-words text-sm font-bold text-primary sm:text-base'>{formatInr(details.shortfallAmount)}</p>
          </div>
        </div>

        {loading && (
          <div className='flex justify-center py-2'>
            <BeatLoader color='var(--primary-color)' size={10} />
          </div>
        )}

        {!loading && sent && (
          <p className='rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800'>
            Request sent. You will get a notification when it is approved, then you can sell this device.
          </p>
        )}

        {!loading && !sent && open && (
          <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm'>
            <span>
              {open.mine ? (
                <>
                  You already asked for <b>{formatInr(open.amount)}</b> more. You will get a notification when it is decided.
                </>
              ) : (
                'A request for more limit for this store is already waiting for approval.'
              )}
            </span>
            <Chip tone={openStatus.tone}>{openStatus.label}</Chip>
          </div>
        )}

        {!loading && !sent && !open && !store?.canRequest && (
          <p className='text-sm text-gray-600'>Please ask your Manager or Super Admin to raise the store&apos;s payout limit.</p>
        )}
      </div>
    </LimitModal>
  )
}

LimitBlockedModal.propTypes = {
  details: PropTypes.shape({
    storeId: PropTypes.string.isRequired,
    neededAmount: PropTypes.number,
    availableAmount: PropTypes.number,
    limitAmount: PropTypes.number,
    shortfallAmount: PropTypes.number,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
}

export default LimitBlockedModal
