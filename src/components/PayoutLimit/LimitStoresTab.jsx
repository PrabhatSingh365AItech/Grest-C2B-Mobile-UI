import { useCallback, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { BeatLoader } from 'react-spinners'
import DataCard, { CardField } from '../DataCard/DataCard'
import ListPagination from '../ListPagination/ListPagination'
import { PAGE_SIZE, useDebouncedValue } from '../ListPagination/listPaging'
import { Chip, LoadingOverlay, RequestLimitModal } from './PayoutLimitParts'
import LimitFilterBar, { EMPTY_FILTERS } from './LimitFilterBar'
import LimitModal, { MODAL_BUTTON } from './LimitModal'
import { HISTORY_LABELS, expiryText, formatInr, limitStatus } from './payoutLimitHelpers'
import { getLimitList } from './requestListHelpers'

// Same table look as Customer Payouts.
const TH_CLASS = 'px-4 py-2 text-sm font-medium md:px-6 md:py-3 md:text-base whitespace-nowrap text-center'
const TD_CLASS = 'px-4 py-2 text-sm text-center md:px-6 md:py-3 md:text-base whitespace-nowrap'
// History popup: tighter cells so the whole row fits without sideways scrolling.
const HISTORY_TH = 'px-3 py-2 text-sm font-medium text-center'
const HISTORY_TD = 'px-3 py-2 text-sm text-center'
const rowBackground = (index) => (index % 2 === 0 ? 'bg-gray-200' : 'bg-white')

const STATUS_FILTERS = [
  ['', 'All stores'],
  ['active', 'Active'],
  ['inactive', 'Not active'],
]

const TABLE_HEADERS = ['Store', 'Company', 'Status', 'Total used', 'Limit left', 'Expiry', 'Last updated', 'Approvals', 'Actions']
const HISTORY_HEADERS = ['Date', 'Change', 'Amount', 'Limit left after', 'By', 'Details']
const APPROVAL_HEADERS = ['Approved on', 'Amount approved', 'Amount asked', 'Approved by', 'Raised by', 'Reason']

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

// The list inside the History and Approvals popups: cards on phones, a
// table from tablets up, then 10-per-page paging.
const PopupList = ({ headers, rows, loading, error, emptyText, renderCells, renderCard, page, total, onPageChange }) => (
  <div className='flex flex-col gap-3'>
    {loading && (
      <div className='flex justify-center py-6'>
        <BeatLoader color='var(--primary-color)' size={12} />
      </div>
    )}
    {error && <p className='text-sm text-red-600'>{error}</p>}
    {!loading && !error && rows.length === 0 && (
      <p className='rounded-md border border-gray-300 p-8 text-center text-sm text-gray-500'>{emptyText}</p>
    )}
    {!loading && !error && rows.length > 0 && (
      <>
        <ul className='flex flex-col gap-2 md:hidden'>
          {rows.map((row) => (
            <li key={row._id} className='rounded-lg border border-gray-200 bg-white p-3 text-sm shadow-sm'>
              {renderCard(row)}
            </li>
          ))}
        </ul>
        <div className='hidden overflow-x-auto rounded-md border border-gray-300 md:block'>
          <table className='w-full'>
            <thead className='bg-primary text-white'>
              <tr>
                {headers.map((header) => (
                  <th key={header} className={HISTORY_TH}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row._id} className={rowBackground(index)}>
                  {renderCells(row)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )}
    <ListPagination page={page} pageSize={PAGE_SIZE} total={total} disabled={loading} onPageChange={onPageChange} />
  </div>
)

PopupList.propTypes = {
  headers: PropTypes.arrayOf(PropTypes.string).isRequired,
  rows: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string.isRequired,
  emptyText: PropTypes.string.isRequired,
  renderCells: PropTypes.func.isRequired,
  renderCard: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
}

// One "label: value" line inside a popup card.
const CardLine = ({ label, children }) => (
  <p className='flex justify-between gap-3'>
    <span className='shrink-0 text-gray-500'>{label}</span>
    <span className='min-w-0 break-words text-right text-gray-900'>{children}</span>
  </p>
)

CardLine.propTypes = { label: PropTypes.string.isRequired, children: PropTypes.node }

const storeSubtitle = (store, extra = '') => {
  const company = store.companyName ? ' · ' + store.companyName : ''
  return `${store.storeName}${company}${extra}`
}

// " · 3 approvals" after the store name; nothing when there are none.
const approvalCountText = (total) => {
  if (total > 0) {
    const plural = total === 1 ? '' : 's'
    return ` · ${total} approval${plural}`
  }
  return ''
}

// Rows of a popup list, 10 per page, reloaded when the page or the request
// changes. Loading starts on.
const usePopupRows = (url, params, failText) => {
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const paramsKey = JSON.stringify(params)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    const token = sessionStorage.getItem('authToken')
    axios
      .get(url, {
        headers: { Authorization: token },
        params: { ...JSON.parse(paramsKey), page, limit: PAGE_SIZE },
      })
      .then((response) => {
        if (active) {
          setRows(response.data?.data?.items || [])
          setTotal(response.data?.data?.total || 0)
        }
      })
      .catch((requestError) => active && setError(requestError.response?.data?.message || failText))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [url, paramsKey, page, failText])

  return { rows, total, page, setPage, error, loading }
}

const CloseFooter = ({ onClose }) => (
  <button type='button' onClick={onClose} className={`${MODAL_BUTTON} border border-gray-300`}>
    Close
  </button>
)

CloseFooter.propTypes = { onClose: PropTypes.func.isRequired }

const StatusCell = ({ store }) => {
  const status = limitStatus(store)
  return (
    <div className='flex flex-col items-center gap-0.5'>
      <Chip tone={status.tone}>{status.label}</Chip>
      {status.reason && <span className='text-xs text-gray-500'>{status.reason}</span>}
    </div>
  )
}

StatusCell.propTypes = { store: PropTypes.object.isRequired }

const StoreActions = ({ store, onRequest, onHistory }) => (
  <div className='flex flex-wrap justify-center gap-2'>
    <button type='button' onClick={() => onHistory(store)} className='rounded-md border border-primary px-3 py-1 text-sm text-primary'>
      History
    </button>
    {store.canRequest && (
      <button type='button' onClick={() => onRequest(store)} className='rounded-md bg-primary px-3 py-1 text-sm text-white'>
        Request more
      </button>
    )}
  </div>
)

StoreActions.propTypes = {
  store: PropTypes.object.isRequired,
  onRequest: PropTypes.func.isRequired,
  onHistory: PropTypes.func.isRequired,
}

const HistoryModal = ({ store, onClose }) => {
  const { rows, total, page, setPage, error, loading } = usePopupRows(
    `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/stores/${store.storeId}/limit-history`,
    {},
    'Could not load the history'
  )

  return (
    <LimitModal
      title='Payout limit history'
      subtitle={storeSubtitle(store)}
      onClose={onClose}
      size='xl'
      footer={<CloseFooter onClose={onClose} />}
    >
      <PopupList
        headers={HISTORY_HEADERS}
        rows={rows}
        loading={loading}
        error={error}
        emptyText='No history yet.'
        page={page}
        total={total}
        onPageChange={setPage}
        renderCells={(row) => (
          <>
            <td className={`${HISTORY_TD} whitespace-nowrap`}>{formatDateTime(row.createdAt)}</td>
            <td className={HISTORY_TD}>{HISTORY_LABELS[row.type] || row.type}</td>
            <td className={`${HISTORY_TD} whitespace-nowrap`}>{formatInr(row.amount)}</td>
            <td className={`${HISTORY_TD} whitespace-nowrap`}>{row.after ? formatInr(row.after.availableAmount) : '-'}</td>
            <td className={HISTORY_TD}>{row.actorId?.name || '-'}</td>
            <td className={`${HISTORY_TD} min-w-[220px] text-left`}>
              {row.leadId?.uniqueCode && <p className='font-medium'>Lead {row.leadId.uniqueCode}</p>}
              {row.note && <p className='text-xs text-gray-600'>{row.note}</p>}
            </td>
          </>
        )}
        renderCard={(row) => (
          <div className='flex flex-col gap-1'>
            <div className='flex items-start justify-between gap-2'>
              <span className='font-semibold text-gray-900'>{HISTORY_LABELS[row.type] || row.type}</span>
              <span className='font-semibold text-gray-900'>{formatInr(row.amount)}</span>
            </div>
            <span className='text-xs text-gray-500'>{formatDateTime(row.createdAt)}</span>
            <CardLine label='Limit left after'>{row.after ? formatInr(row.after.availableAmount) : '-'}</CardLine>
            <CardLine label='By'>{row.actorId?.name || '-'}</CardLine>
            {row.leadId?.uniqueCode && <CardLine label='Lead'>{row.leadId.uniqueCode}</CardLine>}
            {row.note && <p className='text-xs text-gray-600'>{row.note}</p>}
          </div>
        )}
      />
    </LimitModal>
  )
}

HistoryModal.propTypes = {
  store: PropTypes.shape({ storeId: PropTypes.string, storeName: PropTypes.string, companyName: PropTypes.string }).isRequired,
  onClose: PropTypes.func.isRequired,
}

// Every approved request for more limit at one store: how much, who
// approved it and when. 10 per page.
const ApprovalsModal = ({ store, onClose }) => {
  const { rows, total, page, setPage, error, loading } = usePopupRows(
    `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/limit-requests`,
    { storeId: store.storeId, status: 'APPROVED' },
    'Could not load the approvals'
  )

  return (
    <LimitModal
      title='Approved limit'
      subtitle={storeSubtitle(store, approvalCountText(total))}
      onClose={onClose}
      size='xl'
      footer={<CloseFooter onClose={onClose} />}
    >
      <PopupList
        headers={APPROVAL_HEADERS}
        rows={rows}
        loading={loading}
        error={error}
        emptyText='No approved requests for this store yet.'
        page={page}
        total={total}
        onPageChange={setPage}
        renderCells={(row) => (
          <>
            <td className={`${HISTORY_TD} whitespace-nowrap`}>{row.decidedAt ? formatDateTime(row.decidedAt) : '-'}</td>
            <td className={`${HISTORY_TD} whitespace-nowrap font-semibold text-emerald-700`}>+{formatInr(row.approvedAmount)}</td>
            <td className={`${HISTORY_TD} whitespace-nowrap`}>{formatInr(row.amount)}</td>
            <td className={HISTORY_TD}>
              {row.decidedByName || '-'}
              {row.decidedByRole && <span className='block text-xs text-gray-500'>{row.decidedByRole}</span>}
            </td>
            <td className={HISTORY_TD}>
              {row.requestedByName || '-'}
              {row.requestedByRole && <span className='block text-xs text-gray-500'>{row.requestedByRole}</span>}
            </td>
            <td className={`${HISTORY_TD} min-w-[200px] text-left`}>{row.reason}</td>
          </>
        )}
        renderCard={(row) => (
          <div className='flex flex-col gap-1'>
            <div className='flex items-start justify-between gap-2'>
              <span className='font-semibold text-emerald-700'>+{formatInr(row.approvedAmount)}</span>
              <span className='text-xs text-gray-500'>{row.decidedAt ? formatDateTime(row.decidedAt) : '-'}</span>
            </div>
            <CardLine label='Asked'>{formatInr(row.amount)}</CardLine>
            <CardLine label='Approved by'>
              {row.decidedByName || '-'}
              {row.decidedByRole ? ` (${row.decidedByRole})` : ''}
            </CardLine>
            <CardLine label='Raised by'>
              {row.requestedByName || '-'}
              {row.requestedByRole ? ` (${row.requestedByRole})` : ''}
            </CardLine>
            {row.reason && <p className='text-xs text-gray-600'>{row.reason}</p>}
          </div>
        )}
      />
    </LimitModal>
  )
}

ApprovalsModal.propTypes = {
  store: PropTypes.shape({ storeId: PropTypes.string, storeName: PropTypes.string, companyName: PropTypes.string }).isRequired,
  onClose: PropTypes.func.isRequired,
}

const LimitStoresTab = ({ onRequestRaised }) => {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [status, setStatus] = useState('')
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [requestFor, setRequestFor] = useState(null)
  const [historyFor, setHistoryFor] = useState(null)
  const [approvalsFor, setApprovalsFor] = useState(null)
  const searchText = useDebouncedValue(filters.search)
  const { companyId, from, to } = filters

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getLimitList('limits', {
        page,
        limit: PAGE_SIZE,
        search: searchText.trim() || undefined,
        status: status || undefined,
        companyId: companyId || undefined,
        from: from || undefined,
        to: to || undefined,
      })
      setItems(result.items || [])
      setTotal(result.total || 0)
      setCompanies(result.companies || [])
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load payout limits')
    } finally {
      setLoading(false)
    }
  }, [page, searchText, status, companyId, from, to])

  useEffect(() => {
    load()
  }, [load])

  const emptyText = `No stores found${status || searchText || companyId || from || to ? ' for these filters' : ''}.`

  return (
    <div className='flex flex-col gap-2'>
      <LoadingOverlay loading={loading} />
      <div className='px-2 md:px-5'>
        <LimitFilterBar
          filters={filters}
          onChange={(next) => {
            setPage(1)
            setFilters(next)
          }}
          companies={companies}
          dateLabel='Updated'
        >
          <label className='flex flex-col gap-1 text-xs font-medium text-gray-600 lg:w-40'>
            Status
            <select
              value={status}
              onChange={(event) => {
                setPage(1)
                setStatus(event.target.value)
              }}
              className='border border-gray-300 px-3 py-2 rounded-md text-sm bg-white w-full'
            >
              {STATUS_FILTERS.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </LimitFilterBar>
      </div>
      {error && <p className='px-2 text-sm text-red-600 md:px-5'>{error}</p>}

      {/* Phones and tablets: cards */}
      <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
        {items.map((store) => {
          const statusInfo = limitStatus(store)
          return (
            <DataCard
              key={store.storeId}
              title={store.storeName}
              subtitle={store.companyName}
              amount={formatInr(store.availableAmount)}
              badges={
                <>
                  <Chip tone={statusInfo.tone}>{statusInfo.label}</Chip>
                  {statusInfo.reason && <span className='text-xs text-gray-500'>{statusInfo.reason}</span>}
                </>
              }
              actions={<StoreActions store={store} onRequest={setRequestFor} onHistory={setHistoryFor} />}
            >
              <CardField label='Total used'>{formatInr(store.totalUsedAmount)}</CardField>
              <CardField label='Limit left'>{formatInr(store.availableAmount)}</CardField>
              <CardField label='Expiry'>{expiryText(store)}</CardField>
              <CardField label='Last updated'>{store.updatedAt ? formatDateTime(store.updatedAt) : '-'}</CardField>
              <CardField label='Approvals'>
                <button type='button' onClick={() => setApprovalsFor(store)} className='text-sm font-medium text-emerald-700 underline'>
                  View approvals
                </button>
              </CardField>
            </DataCard>
          )
        })}
        {!loading && !error && items.length === 0 && (
          <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>{emptyText}</p>
        )}
      </div>

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden md:m-5 lg:block'>
        <div className='overflow-x-auto border border-gray-300 rounded-md'>
          <table className='w-full'>
            <thead className='bg-primary text-white'>
              <tr className='align-top'>
                {TABLE_HEADERS.map((header) => (
                  <th key={header} className={TH_CLASS}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((store, index) => (
                <tr key={store.storeId} className={rowBackground(index)}>
                  <td className={TD_CLASS}>{store.storeName}</td>
                  <td className={TD_CLASS}>{store.companyName || '-'}</td>
                  <td className={TD_CLASS}>
                    <StatusCell store={store} />
                  </td>
                  <td className={TD_CLASS}>{formatInr(store.totalUsedAmount)}</td>
                  <td className={TD_CLASS}>
                    <span className='font-semibold'>{formatInr(store.availableAmount)}</span>
                  </td>
                  <td className={TD_CLASS}>{expiryText(store)}</td>
                  <td className={`${TD_CLASS} whitespace-nowrap`}>{store.updatedAt ? formatDateTime(store.updatedAt) : '-'}</td>
                  <td className={TD_CLASS}>
                    <button
                      type='button'
                      onClick={() => setApprovalsFor(store)}
                      className='rounded-md border border-emerald-600 px-3 py-1 text-sm text-emerald-700 whitespace-nowrap'
                    >
                      View approvals
                    </button>
                  </td>
                  <td className={TD_CLASS}>
                    <StoreActions store={store} onRequest={setRequestFor} onHistory={setHistoryFor} />
                  </td>
                </tr>
              ))}
              {!loading && !error && items.length === 0 && (
                <tr>
                  <td colSpan={TABLE_HEADERS.length} className='p-8 text-center text-gray-500'>
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ListPagination page={page} pageSize={PAGE_SIZE} total={total} disabled={loading} onPageChange={setPage} />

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
      {historyFor && <HistoryModal store={historyFor} onClose={() => setHistoryFor(null)} />}
      {approvalsFor && <ApprovalsModal store={approvalsFor} onClose={() => setApprovalsFor(null)} />}
    </div>
  )
}

LimitStoresTab.propTypes = {
  onRequestRaised: PropTypes.func.isRequired,
}

export default LimitStoresTab
