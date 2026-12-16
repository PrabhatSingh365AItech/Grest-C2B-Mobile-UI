import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdminNavbar from '../components/Admin_Navbar'
import SideMenu from '../components/SideMenu'
import LimitStoresTab from '../components/PayoutLimit/LimitStoresTab'
import LimitRequestsTab from '../components/PayoutLimit/LimitRequestsTab'
import MyStoreLimit from '../components/PayoutLimit/MyStoreLimit'
import MyRequests from '../components/PayoutLimit/MyRequests'
import SellerHeader from '../components/SellerHeader/SellerHeader'
import { isSaleUser } from '../components/SellerHeader/isSaleUser'

// Same tab look as Customer Payouts / Store Payments.
const TAB = 'whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors sm:text-base'

// Store payout limits: stores with their limit left and expiry, and requests
// for more limit.
const PayoutLimits = () => {
  const [sideMenu, setSideMenu] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const [reloadKey, setReloadKey] = useState(0)
  const tab = searchParams.get('tab') === 'requests' ? 'requests' : 'stores'
  const bump = () => setReloadKey((key) => key + 1)

  // Sale User: their own store's limit, a "Request more limit" button and
  // their requests, under the seller header.
  if (isSaleUser()) {
    return (
      <div className='min-h-screen bg-[#F5F4F9]'>
        <SellerHeader />
        <main className='mx-auto flex w-full max-w-6xl flex-col gap-6 px-3 py-4 sm:px-6 md:py-8'>
          <div>
            <h1 className='text-2xl font-semibold sm:text-3xl'>Payout Limit</h1>
            <p className='text-sm text-gray-600 sm:text-base'>How much your store can still pay to customers, and your requests for more.</p>
          </div>
          <MyStoreLimit reloadKey={reloadKey} onRequestRaised={bump} />
          <MyRequests reloadKey={reloadKey} onChanged={bump} />
        </main>
      </div>
    )
  }

  const tabs = [
    { key: 'stores', label: 'Stores' },
    { key: 'requests', label: 'Requests' },
  ]

  return (
    <div>
      <AdminNavbar setsideMenu={setSideMenu} sideMenu={sideMenu} />
      <SideMenu setsideMenu={setSideMenu} sideMenu={sideMenu} />

      <div className='pt-1 pb-2 px-2 md:pt-2 md:px-5'>
        <h1 className='text-2xl font-semibold sm:text-3xl'>Payout Limits</h1>
        <p className='text-gray-600'>Each store&apos;s payout limit, what is left and when it expires.</p>
      </div>

      <div role='tablist' aria-label='Payout limits' className='mx-2 mt-2 mb-3 flex overflow-x-auto border-b border-gray-300 md:mx-5'>
        {tabs.map((item) => {
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type='button'
              role='tab'
              aria-selected={active}
              onClick={() => setSearchParams(item.key === 'stores' ? {} : { tab: item.key })}
              className={`${TAB} ${active ? 'border-primary text-primary' : 'border-transparent text-gray-600 hover:text-gray-900'}`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {tab === 'stores' ? (
        <LimitStoresTab onRequestRaised={bump} />
      ) : (
        <div className='px-2 md:px-5'>
          <LimitRequestsTab reloadKey={reloadKey} onChanged={bump} />
        </div>
      )}
    </div>
  )
}

export default PayoutLimits
