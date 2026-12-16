import { useCallback, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { BeatLoader } from 'react-spinners'
import { MdOutlineAccountBalanceWallet } from 'react-icons/md'
import { Chip, RequestLimitModal } from './PayoutLimitParts'
import { REQUEST_STATUS, expiryText, formatInr, limitStatus } from './payoutLimitHelpers'

const Figure = ({ label, value }) => (
  <div className='flex flex-col gap-0.5 rounded-lg border border-gray-200 bg-white px-4 py-3'>
    <span className='text-xs text-gray-500'>{label}</span>
    <span className='text-sm font-semibold text-gray-900 sm:text-base'>{value}</span>
  </div>
)

Figure.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.node }

// The store's open request: full details when it is the user's own, only
// "one is waiting" when someone else at the store raised it.
const OpenRequestNote = ({ open }) => {
  const status = REQUEST_STATUS[open.status] || { label: open.status, tone: 'gray' }
  return (
    <div className='flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900'>
      <span>
        {open.mine ? (
          <>
            You asked for <b>{formatInr(open.amount)}</b> more on{' '}
            {new Date(open.createdAt).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })}.
            You will get a notification when it is decided.
          </>
        ) : (
          'A request for more limit for this store is already waiting for approval.'
        )}
      </span>
      <Chip tone={status.tone}>{status.label}</Chip>
    </div>
  )
}

OpenRequestNote.propTypes = { open: PropTypes.object.isRequired }

// Shown instead of the amounts when they do not apply to the store.
const StoreNotice = ({ storeName, children }) => (
  <div className='rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500'>
    <p>{children}</p>
    {storeName && <p className='mt-1 text-xs'>{storeName}</p>}
  </div>
)

StoreNotice.propTypes = { storeName: PropTypes.string, children: PropTypes.node }

const NO_LIMIT_TEXT = 'No payout limit is set for your store, so sales are not limited.'

// One store's limit, as a Sale User sees it.
const StoreLimitCard = ({ store, onRequest }) => {
  const status = limitStatus(store)
  const lowOrOut = store.enabled && (store.inactiveReason === 'USED_UP' || store.availableAmount <= 0)
  return (
    <div className='overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm'>
      <div className='flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6'>
        <div className='flex items-start gap-3'>
          <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-50 text-primary'>
            <MdOutlineAccountBalanceWallet size={26} />
          </span>
          <div className='min-w-0'>
            <p className='text-sm text-gray-500'>Limit left</p>
            <p className='text-3xl font-bold text-gray-900 sm:text-4xl'>{formatInr(store.availableAmount)}</p>
            <p className='mt-0.5 truncate text-sm text-gray-500'>
              {store.storeName}
              {store.companyName ? ` · ${store.companyName}` : ''}
            </p>
          </div>
        </div>
        <div className='flex flex-col items-start gap-1 sm:items-end'>
          <Chip tone={status.tone}>{status.label}</Chip>
          {status.reason && <span className='text-xs text-gray-500'>{status.reason}</span>}
        </div>
      </div>

      <div className='grid grid-cols-1 gap-3 border-t border-gray-100 bg-gray-50 p-4 sm:grid-cols-3 sm:px-6'>
        <Figure label='Total limit' value={formatInr(store.limitAmount)} />
        <Figure label='Total used' value={formatInr(store.totalUsedAmount)} />
        <Figure label='Expiry' value={expiryText(store)} />
      </div>

      <div className='flex flex-col gap-3 border-t border-gray-100 p-4 sm:px-6'>
        {lowOrOut && !store.openRequest && (
          <p className='text-sm text-red-700'>The limit is used up, so new sales are blocked. Ask for more to continue selling.</p>
        )}
        {store.openRequest && <OpenRequestNote open={store.openRequest} />}
        {store.canRequest && (
          <button
            type='button'
            onClick={() => onRequest(store)}
            className='w-full rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 sm:w-auto sm:self-start'
          >
            Request more limit
          </button>
        )}
      </div>
    </div>
  )
}

StoreLimitCard.propTypes = { store: PropTypes.object.isRequired, onRequest: PropTypes.func.isRequired }

const MyStoreLimit = ({ reloadKey, onRequestRaised }) => {
  const [stores, setStores] = useState([])
  const [payoutOffStores, setPayoutOffStores] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [requestFor, setRequestFor] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const token = sessionStorage.getItem('authToken')
      const response = await axios.get(`${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/limits`, {
        headers: { Authorization: token },
        params: { page: 1, limit: 10 },
      })
      const payoutOff = response.data?.data?.payoutOffStores || []
      const payoutOffIds = new Set(payoutOff.map((store) => store.storeId))
      setPayoutOffStores(payoutOff)
      setStores((response.data?.data?.items || []).filter((store) => !payoutOffIds.has(store.storeId)))
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load your store limit')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load, reloadKey])

  return (
    <div className='flex flex-col gap-4'>
      {loading && stores.length === 0 && payoutOffStores.length === 0 && (
        <div className='flex justify-center rounded-xl border border-gray-200 bg-white py-10'>
          <BeatLoader color='var(--primary-color)' size={12} />
        </div>
      )}
      {error && <p className='text-sm text-red-600'>{error}</p>}
      {!loading && !error && stores.length === 0 && payoutOffStores.length === 0 && (
        <StoreNotice>{NO_LIMIT_TEXT}</StoreNotice>
      )}
      {payoutOffStores.map((store) => (
        <StoreNotice key={store.storeId} storeName={store.storeName}>
          Customer payout is not enabled for your store.
        </StoreNotice>
      ))}
      {/* A limit that is turned off may still have a saved amount; it does
          not apply, so it is not shown. */}
      {stores.map((store) =>
        store.enabled ? (
          <StoreLimitCard key={store.storeId} store={store} onRequest={setRequestFor} />
        ) : (
          <StoreNotice key={store.storeId} storeName={store.storeName}>
            {NO_LIMIT_TEXT}
          </StoreNotice>
        ),
      )}
      {requestFor && (
        <RequestLimitModal
          store={requestFor}
          onClose={() => setRequestFor(null)}
          onSaved={() => {
            setRequestFor(null)
            load()
            onRequestRaised()
          }}
        />
      )}
    </div>
  )
}

MyStoreLimit.propTypes = {
  reloadKey: PropTypes.number.isRequired,
  onRequestRaised: PropTypes.func.isRequired,
}

export default MyStoreLimit
