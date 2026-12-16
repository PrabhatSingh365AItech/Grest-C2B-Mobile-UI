import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import CompanyTabs from '../components/CompanyTabs/CompanyTabs'
import { FOCUS_TAB, optionsForTab } from '../components/CompanyTabs/companyTabHelpers'
import axios from 'axios'
import toast from 'react-hot-toast'
import { BeatLoader } from 'react-spinners'
import AdminNavbar from '../components/Admin_Navbar'
import SideMenu from '../components/SideMenu'
import { generateExcelFile } from '../utils/excelHelper'
import { FaDownload } from 'react-icons/fa'
import { IoMdSearch } from 'react-icons/io'
import { IoRefresh } from 'react-icons/io5'
import styles from './CompanyListingDetails/CompanyListingDetails.module.css'
import ListPagination from '../components/ListPagination/ListPagination'
import { PAGE_SIZE, useDebouncedValue } from '../components/ListPagination/listPaging'
import PayoutFilters from '../components/PayoutFilters/PayoutFilters'
import { EMPTY_PAYOUT_FILTERS, payoutFilterParams } from '../components/PayoutFilters/filterHelpers'
import {
  SEARCH_BOX_STYLE,
  TH_CLASS,
  TABLE_HEADERS,
  toExportRow,
  getActedRowId,
  reconcileActedRow,
} from '../components/PayoutManagement/payoutHelpers'
import {
  PayoutRow,
  PayoutDetailsModal,
  PayoutCard,
  SendToLogisticsModal,
  RejectPayoutModal,
} from '../components/PayoutManagement/PayoutParts'

// One page of the list. Only the newest request may update the table.
const loadPayoutPage = async ({
  latestRequest,
  token,
  params,
  page,
  limit,
  setLoading,
  setPage,
  setItems,
  setTotal,
  setError,
}) => {
  const requestId = latestRequest.current + 1
  latestRequest.current = requestId
  const isStale = () => requestId !== latestRequest.current
  setLoading(true)
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/buyback-payouts`,
      { headers: { Authorization: token }, params }
    )
    if (isStale()) {
      return
    }
    const data = response.data.data
    const count = data.total || 0
    const lastPage = Math.max(Math.ceil(count / limit), 1)
    // The last row of the last page left the list (e.g. after an action).
    if (page > lastPage) {
      setPage(lastPage)
      return
    }
    setItems(data.items)
    setTotal(count)
    setError('')
  } catch (requestError) {
    if (!isStale()) {
      setError(requestError.response?.data?.message || 'Unable to load payouts')
    }
  } finally {
    if (!isStale()) {
      setLoading(false)
    }
  }
}

// Excel export: every payout matching the search and filters, 100 per
// request, at most 50 requests.
const EXPORT_PAGE_SIZE = 100
const EXPORT_MAX_PAGES = 50

const fetchExportRows = async (token, listParams) => {
  const rows = []
  for (let pageNumber = 1; pageNumber <= EXPORT_MAX_PAGES; pageNumber += 1) {
    // Pages are fetched one after another on purpose (the next depends on the total).
    // eslint-disable-next-line no-await-in-loop
    const response = await axios.get(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/buyback-payouts`,
      {
        headers: { Authorization: token },
        params: listParams(pageNumber, EXPORT_PAGE_SIZE),
      }
    )
    const { items: batch = [], total: count = 0 } = response.data.data
    rows.push(...batch.map(toExportRow))
    if (batch.length === 0 || rows.length >= count) {
      break
    }
  }
  return rows
}

// Dropdown choices (companies, stores, users) the user may filter by.
const fetchFilterOptions = (token) =>
  axios
    .get(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/buyback-payouts/filter-options`,
      { headers: { Authorization: token } }
    )
    .then((response) => response.data?.data || {})

// Row actions and the reject / send-to-logistics popups. Built on every
// render from the screen's current state.
const payoutActions = ({
  busyId,
  setBusyId,
  setError,
  load,
  token,
  setItems,
  rejectingItem,
  setRejectingItem,
  rejectionRemarks,
  setRejectionRemarks,
  logisticsItem,
  setLogisticsItem,
}) => {
  // Resolves true when done, false when it failed, and nothing when another
  // action is still running.
  const action = async (id, path, body = {}) => {
    if (busyId) {
      return undefined
    }
    setBusyId(id)
    setError('')
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/buyback-payouts/${id}/${path}`,
        body,
        { headers: { Authorization: token } }
      )
      await load()
      // Reconcile the acted-on row from the authoritative response, so the
      // action buttons (e.g. Make Payment) update even if the list reload is
      // served stale/cached.
      const updated = response.data?.data
      const updatedId = getActedRowId(updated)
      if (updatedId) {
        setItems((prev) => reconcileActedRow(updated, updatedId, prev))
      }
      toast.success(response.data?.message || 'Payout updated')
      return true
    } catch (requestError) {
      const message =
        requestError.response?.data?.message || 'Unable to update payout'
      setError(message)
      toast.error(message)
      return false
    } finally {
      setBusyId('')
    }
  }

  const openRejectModal = (item) => {
    setRejectingItem(item)
    setRejectionRemarks('')
  }

  const closeRejectModal = () => {
    if (!busyId) {
      setRejectingItem(null)
      setRejectionRemarks('')
    }
  }

  const rejectPayout = async () => {
    const remarks = rejectionRemarks.trim()
    if (!remarks) {
      toast.error('Rejection remark is required')
      return
    }
    const updated = await action(rejectingItem._id, 'approval', {
      approved: false,
      remarks,
    })
    if (updated) {
      setRejectingItem(null)
      setRejectionRemarks('')
    }
  }

  const openLogisticsModal = (item) => setLogisticsItem(item)

  const closeLogisticsModal = () => {
    if (!busyId) {
      setLogisticsItem(null)
    }
  }

  const sendToLogistics = async () => {
    const sent = await action(logisticsItem._id, 'send-to-logistics')
    if (sent) {
      setLogisticsItem(null)
    }
  }

  return {
    action,
    openRejectModal,
    closeRejectModal,
    rejectPayout,
    openLogisticsModal,
    closeLogisticsModal,
    sendToLogistics,
  }
}

const LoadingOverlay = () => (
  <div className='fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50'>
    <BeatLoader color='var(--primary-color)' size={15} />
  </div>
)

const PageHeading = () => (
  <div className='pt-1 pb-2 px-2 md:pt-2 md:px-5'>
    <h1 className='text-2xl font-semibold sm:text-3xl'>Customer Payouts</h1>
    <p className='text-gray-600'>
      Approve, initiate and reconcile HSBC payouts (UPI, IMPS &amp; NEFT).
    </p>
  </div>
)

// Search box, refresh and Excel export.
const PayoutToolbar = ({ search, onSearchChange, onRefresh, onExport, canExport }) => (
  <div className='flex flex-wrap gap-2 items-center justify-start mt-2 px-2 md:px-5'>
    <div className={styles.search_bar_wrap} style={SEARCH_BOX_STYLE}>
      <input
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className='text-sm min-w-0'
        placeholder='Search lead, store, order no, status...'
      />
      <IoMdSearch size={25} />
    </div>
    <button
      type='button'
      onClick={onRefresh}
      title='Refresh'
      className={`${styles.icons_box} cursor-pointer border-0 hover:opacity-80`}
    >
      <IoRefresh size={25} />
    </button>
    <button
      type='button'
      onClick={onExport}
      disabled={!canExport}
      className={`${styles.bulkdown_button} disabled:opacity-50`}
    >
      <FaDownload /> Export
    </button>
  </div>
)

PayoutToolbar.propTypes = {
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
  onExport: PropTypes.func.isRequired,
  canExport: PropTypes.bool.isRequired,
}

// Phones and tablets: cards.
const PayoutCards = ({ items, loading, rowProps }) => (
  <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
    {items.map((item) => (
      <PayoutCard key={item._id} item={item} {...rowProps} />
    ))}
    {!loading && items.length === 0 && (
      <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
        No payouts found.
      </p>
    )}
  </div>
)

PayoutCards.propTypes = {
  items: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  rowProps: PropTypes.object.isRequired,
}

// Laptops and desktops: table.
const PayoutTable = ({ items, loading, rowProps }) => (
  <div className='m-2 hidden md:m-5 lg:block'>
    <div className='overflow-x-auto border border-gray-300 rounded-md'>
      <table className='w-full'>
        <thead className='bg-primary text-white'>
          <tr className='align-top'>
            {TABLE_HEADERS.map((header) => (
              <th
                key={header}
                className={TH_CLASS}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <PayoutRow key={item._id} item={item} index={index} {...rowProps} />
          ))}
          {!loading && items.length === 0 && (
            <tr>
              <td colSpan={TABLE_HEADERS.length} className='p-8 text-center text-gray-500'>
                No payouts found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
)

PayoutTable.propTypes = PayoutCards.propTypes

const PayoutManagement = () => {
  const [sideMenu, setSideMenu] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const limit = PAGE_SIZE
  const [total, setTotal] = useState(0)
  const debouncedSearch = useDebouncedValue(search.trim())
  const [filters, setFilters] = useState(EMPTY_PAYOUT_FILTERS)
  const [filterOptions, setFilterOptions] = useState({})
  // The list waits for the options, so the first load already uses the tab.
  const [optionsReady, setOptionsReady] = useState(false)
  // Company tab (focus company / other companies) for multi-company users.
  const [companyTab, setCompanyTab] = useState(FOCUS_TAB)
  const focusCompany = filterOptions.focusCompany
  const showCompanyTabs = Boolean(filterOptions.canFilterCompany && focusCompany?.id)
  const tabOptions = useMemo(
    () => (showCompanyTabs ? optionsForTab(filterOptions, companyTab, focusCompany.id) : filterOptions),
    [filterOptions, showCompanyTabs, companyTab, focusCompany]
  )
  const changeCompanyTab = (tab) => {
    setCompanyTab(tab)
    setFilters((current) => ({ ...current, companyId: '', storeId: '' }))
  }
  // Only the newest list request may update the table.
  const latestRequest = useRef(0)
  const [rejectingItem, setRejectingItem] = useState(null)
  const [rejectionRemarks, setRejectionRemarks] = useState('')
  const [viewingId, setViewingId] = useState('')
  const [logisticsItem, setLogisticsItem] = useState(null)
  const viewingItem = useMemo(
    () => items.find((item) => String(item._id) === viewingId) || null,
    [items, viewingId]
  )
  const token = sessionStorage.getItem('authToken')

  // Search, filters and paging run on the server, over every payout the
  // user may see.
  const filterParams = useMemo(() => payoutFilterParams(filters), [filters])
  const listParams = useCallback(
    (pageNumber, pageSize) => ({
      page: pageNumber,
      limit: pageSize,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
      ...filterParams,
      ...(showCompanyTabs ? { tab: companyTab } : {}),
    }),
    [debouncedSearch, filterParams, showCompanyTabs, companyTab]
  )

  // Dropdown choices (companies, stores, users) the user may filter by.
  useEffect(() => {
    let active = true
    fetchFilterOptions(token)
      .then((options) => {
        if (active) {
          setFilterOptions(options)
        }
      })
      .catch(() => {
        // The status, approval, link and date filters still work without it.
      })
      .finally(() => {
        if (active) {
          setOptionsReady(true)
        }
      })
    return () => {
      active = false
    }
  }, [token])

  const load = useCallback(
    () =>
      loadPayoutPage({
        latestRequest,
        token,
        params: listParams(page, limit),
        page,
        limit,
        setLoading,
        setPage,
        setItems,
        setTotal,
        setError,
      }),
    [token, listParams, page, limit]
  )

  // A new search or filter starts again from the first page.
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, filterParams, companyTab])

  useEffect(() => {
    if (optionsReady) {
      load()
    }
  }, [load, optionsReady])

  const {
    action,
    openRejectModal,
    closeRejectModal,
    rejectPayout,
    openLogisticsModal,
    closeLogisticsModal,
    sendToLogistics,
  } = payoutActions({
    busyId,
    setBusyId,
    setError,
    load,
    token,
    setItems,
    rejectingItem,
    setRejectingItem,
    rejectionRemarks,
    setRejectionRemarks,
    logisticsItem,
    setLogisticsItem,
  })

  // Export every payout matching the search and filters, not only the page on screen.
  const exportPayouts = async () => {
    setLoading(true)
    try {
      const rows = await fetchExportRows(token, listParams)
      generateExcelFile(rows, 'HSBC_Payouts_UAT')
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || 'Unable to export payouts')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    await load()
    toast.success('Payouts refreshed')
  }

  // Shared by the cards and the table rows.
  const rowProps = {
    busyId,
    onAction: action,
    onReject: openRejectModal,
    onView: (row) => setViewingId(String(row._id)),
    onSendToLogistics: openLogisticsModal,
  }

  return (
    <div>
      {loading && <LoadingOverlay />}

      <AdminNavbar setsideMenu={setSideMenu} sideMenu={sideMenu} />
      <SideMenu setsideMenu={setSideMenu} sideMenu={sideMenu} />

      <PageHeading />

      {showCompanyTabs && (
        <CompanyTabs focusName={focusCompany.name} value={companyTab} onChange={changeCompanyTab} />
      )}

      {/* TOP FILTER BAR */}
      <PayoutToolbar
        search={search}
        onSearchChange={setSearch}
        onRefresh={handleRefresh}
        onExport={exportPayouts}
        canExport={total !== 0}
      />

      <PayoutFilters
        filters={filters}
        options={tabOptions}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_PAYOUT_FILTERS)}
      />

      {error && <p className='m-4 text-red-600'>{error}</p>}

      {/* Phones and tablets: cards */}
      <PayoutCards items={items} loading={loading} rowProps={rowProps} />

      {/* Laptops and desktops: table */}
      <PayoutTable items={items} loading={loading} rowProps={rowProps} />
      <ListPagination
        page={page}
        pageSize={limit}
        total={total}
        disabled={loading}
        onPageChange={setPage}
      />
      <RejectPayoutModal
        item={rejectingItem}
        remarks={rejectionRemarks}
        setRemarks={setRejectionRemarks}
        busy={Boolean(busyId)}
        onClose={closeRejectModal}
        onSubmit={rejectPayout}
      />
      <SendToLogisticsModal
        item={logisticsItem}
        busy={Boolean(busyId)}
        onClose={closeLogisticsModal}
        onSubmit={sendToLogistics}
      />
      <PayoutDetailsModal item={viewingItem} onClose={() => setViewingId('')} />
    </div>
  )
}

export default PayoutManagement
