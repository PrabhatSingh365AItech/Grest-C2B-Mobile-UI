import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { LimitSummary } from './PayoutLimitParts'
import { NEW_STORE_LIMIT_VIEW, draftError, formatInr } from './payoutLimitHelpers'
import { USER_ROLES } from '../../constants/roleConstants'
import { todayInIndia } from '../ChangeAudit/changeAuditHelpers'

const Help = ({ children }) => <span className='text-xs text-gray-500'>{children}</span>
Help.propTypes = { children: PropTypes.node }

// "Payout limit" block of the store form. Separate from the payout
// settings above it: Super Admin edits it; others see the balance only.
// isNew: the Add Store form. Only Super Admin sees it there; the limit is
// saved right after the store is created.
const PayoutLimitSettings = ({ storeId, draft, onDraftChange, onLoaded, isNew = false }) => {
  const [view, setView] = useState(null)
  const [loadError, setLoadError] = useState('')
  const profile = JSON.parse(sessionStorage.getItem('profile') || '{}')
  const isSuperAdmin = profile?.role === USER_ROLES.SUPER_ADMIN

  useEffect(() => {
    if (isNew && isSuperAdmin) {
      setView(NEW_STORE_LIMIT_VIEW)
      onLoaded(NEW_STORE_LIMIT_VIEW)
    }
    // onLoaded is a setter from the parent; run once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew, isSuperAdmin])

  useEffect(() => {
    let active = true
    if (isNew || !storeId) {
      return undefined
    }
    const token = sessionStorage.getItem('authToken')
    // The store's payout config carries its payout limit.
    axios
      .get(`${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/stores/${storeId}`, {
        headers: { Authorization: token },
      })
      .then((response) => {
        const loaded = response.data?.data?.payoutLimit
        if (active && loaded) {
          setView(loaded)
          onLoaded(loaded)
        }
      })
      .catch((requestError) => {
        if (active) {
          setLoadError(requestError.response?.data?.message || 'Could not load the payout limit')
        }
      })
    return () => {
      active = false
    }
    // onLoaded is a setter from the parent; load once per store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, isNew])

  const set = (key, value) => onDraftChange({ ...draft, [key]: value })
  const error = view?.canSet && draft ? draftError(draft) : ''

  if (isNew && !isSuperAdmin) {
    return null
  }

  return (
    <div className='w-full md:w-[70%] mt-4 border-t pt-5 space-y-4'>
      <h3 className='font-semibold text-xl'>Payout limit</h3>

      {loadError && <p className='text-sm text-red-600'>{loadError}</p>}
      {view && !isNew && <LimitSummary view={view} />}
      {isNew && (
        <p className='!mt-1 text-xs text-gray-500'>Optional. Leave it off to add the store without a limit; you can set it later from Store Listing → Edit.</p>
      )}

      {view && !view.canSet && (
        <p className='text-xs text-gray-500'>Only Super Admin can change the payout limit. To ask for more, use &quot;Payout Limits&quot; in the menu.</p>
      )}

      {view?.canSet && draft && (
        <div className='flex flex-col gap-4 border border-gray-200 rounded-lg p-4'>
          <label className='flex items-start gap-3'>
            <input
              type='checkbox'
              checked={draft.enabled}
              onChange={(event) => set('enabled', event.target.checked)}
              className='h-5 w-5 mt-0.5 cursor-pointer accent-[var(--primary-color)]'
            />
            <span className='font-medium'>Turn on the payout limit for this store</span>
          </label>

          <label className='flex flex-col gap-1.5'>
            <span className='font-medium'>Limit amount (₹)</span>
            <input
              type='number'
              min='0'
              step='1'
              value={draft.limitAmount}
              onChange={(event) => set('limitAmount', event.target.value)}
              placeholder='e.g. 100000'
              className='border-2 px-3 py-2 rounded-lg'
            />
            <Help>
              {isNew
                ? 'Total the store may pay out.'
                : `Total the store may pay out. Limit left now: ${formatInr(view.availableAmount)}. Raise it to give the store more.`}
            </Help>
          </label>

          <div className='flex flex-col gap-1.5'>
            <span className='font-medium'>Valid until</span>
            <label className='flex items-center gap-2 text-sm'>
              <input
                type='checkbox'
                checked={draft.neverExpires}
                onChange={(event) => set('neverExpires', event.target.checked)}
                className='h-4 w-4 accent-[var(--primary-color)]'
              />
              Never expires
            </label>
            {!draft.neverExpires && (
              <input
                type='date'
                min={todayInIndia()}
                value={draft.validUntil}
                onChange={(event) => set('validUntil', event.target.value)}
                className='border-2 px-3 py-2 rounded-lg w-[200px]'
              />
            )}
            <Help>The limit works until the end of this day (India time). After that, sales are blocked; the balance is kept.</Help>
          </div>

          <div className='flex flex-col gap-2'>
            <span className='font-medium'>Alerts (bell notifications)</span>
            <label className='flex items-center gap-2 text-sm'>
              <input type='checkbox' checked={draft.at80} onChange={(event) => set('at80', event.target.checked)} className='h-4 w-4 accent-[var(--primary-color)]' />
              When 80% is used
            </label>
            <label className='flex items-center gap-2 text-sm'>
              <input type='checkbox' checked={draft.at90} onChange={(event) => set('at90', event.target.checked)} className='h-4 w-4 accent-[var(--primary-color)]' />
              When 90% is used
            </label>
            <label className='flex items-center gap-2 text-sm'>
              Remind
              <input
                type='number'
                min='0'
                max='60'
                value={draft.nearExpiryDays}
                onChange={(event) => set('nearExpiryDays', event.target.value)}
                className='border-2 px-2 py-1 rounded-lg w-[70px]'
              />
              days before it expires (0 = no reminder)
            </label>
            <Help>&quot;Used up&quot;, &quot;sale blocked&quot; and request alerts are always sent.</Help>
          </div>

          {error && <p className='text-sm text-red-600'>{error}</p>}
          {!isNew && <Help>Saved with the store&apos;s &quot;Update Details&quot; button.</Help>}
        </div>
      )}
    </div>
  )
}

PayoutLimitSettings.propTypes = {
  isNew: PropTypes.bool,
  storeId: PropTypes.string,
  draft: PropTypes.object,
  onDraftChange: PropTypes.func.isRequired,
  onLoaded: PropTypes.func.isRequired,
}

export default PayoutLimitSettings
