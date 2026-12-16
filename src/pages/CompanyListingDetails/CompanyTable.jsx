import React from 'react'
import { FaDownload, FaUpload } from 'react-icons/fa6'
import styles from './CompanyListingDetails.module.css'
import DataCard, { CardField } from '../../components/DataCard/DataCard'

const CONFIG_PENDING = 'Config Pending'

const getStatusBadgeClass = (status) => {
  if (status === 'ON') {
    return 'bg-green-100 text-green-700'
  }
  if (status === CONFIG_PENDING) {
    return 'bg-yellow-100 text-yellow-700'
  }
  return 'bg-gray-100 text-gray-500'
}

const getStatusLabel = (status) => {
  if (status === 'ON') {
    return 'ON'
  }
  if (status === CONFIG_PENDING) {
    return CONFIG_PENDING
  }
  return 'OFF'
}

const AadharBadge = ({ required }) => {
  if (required) {
    return <span className='px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700'>ON</span>
  }
  return <span className='px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500'>OFF</span>
}

const PayoutEnabledBadge = ({ enabled }) => {
  if (enabled) {
    return <span className='px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700'>ON</span>
  }
  return <span className='px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-500'>OFF</span>
}

const STORE_PAYMENT_MODE_LABELS = {
  COMPANY_ACCOUNTS: 'Company Accounts',
  MANAGER_FUNDS: 'Manager Funds',
  PREPAID_DEFERRED: 'Pre-paid / Deferred',
}

const CompanyTableRow = ({
  data,
  index,
  selectedIds,
  onSelectId,
  editHandler,
  deleteConfHandler,
  openUploadPriceModal,
  openViewDocsModal,
}) => (
  <tr
    key={data._id || index}
    className={`${index % 2 === 0 ? 'bg-gray-200' : ''} ${selectedIds.includes(data._id) ? 'bg-blue-100' : ''}`}
  >
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <input
        type='checkbox'
        checked={selectedIds.includes(data._id)}
        onChange={() => onSelectId(data._id)}
        className='cursor-pointer'
      />
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <div className='flex flex-col gap-1'>
        <button
          className={`${styles.view_btn}`}
          onClick={() => {
            editHandler(data)
          }}
        >
          Edit
        </button>
        {deleteConfHandler && (
          <button
            className={`${styles.acpt_btn}`}
            onClick={() => {
              deleteConfHandler(data)
            }}
          >
            Delete
          </button>
        )}
        <button
          className='bg-blue-500 text-white px-2 py-1 text-xs rounded hover:bg-blue-600 flex items-center justify-center gap-1'
          onClick={() => {
            openUploadPriceModal(data)
          }}
        >
          <FaUpload size={12} /> Price Sheet
        </button>
      </div>
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.name}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.companyCode}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.address}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.contactNumber}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.gstNumber}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.panNumber}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.remarks}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusBadgeClass(data.dynamicPricingStatus)}`}>
        {getStatusLabel(data.dynamicPricingStatus)}
      </span>
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <AadharBadge required={data.aadharVerificationRequired !== false} />
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <PayoutEnabledBadge enabled={data.buybackPayoutSettings?.enabled === true} />
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.buybackPayoutSettings?.deviceCooldownDays ?? '-'}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.buybackPayoutSettings?.customerSellLimitCount ?? '-'}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.buybackPayoutSettings?.customerSellLimitWindowDays ?? '-'}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.storePaymentSettings?.mode
        ? STORE_PAYMENT_MODE_LABELS[data.storePaymentSettings.mode] || data.storePaymentSettings.mode
        : '-'}
    </td>
    <td
      className='p-2 text-sm text-center md:p-3 md:text-base'
      onClick={() => openViewDocsModal(data)}
      style={{ cursor: 'pointer' }}
    >
      View Docs
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {data.priceSheets && data.priceSheets.length > 0 ? (
        <div className='flex max-h-24 min-w-[220px] max-w-[280px] flex-col gap-1 overflow-y-auto pr-1'>
          {[...data.priceSheets]
            .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
            .slice(0, 2)
            .map((sheet, idx) => (
            <a
              key={idx}
              href={sheet.fileUrl}
              target='_blank'
              rel='noopener noreferrer'
              className='flex items-center gap-1 text-left text-sm text-blue-600 underline hover:text-blue-800'
              title={`${sheet.fileName} (${new Date(sheet.uploadedAt).toLocaleDateString()})`}
            >
              <FaDownload className='shrink-0' size={10} />
              <span className='block truncate'>
                {sheet.fileName} ({new Date(sheet.uploadedAt).toLocaleDateString()})
              </span>
            </a>
          ))}
        </div>
      ) : (
        <span className='text-gray-400 text-sm'>No files</span>
      )}
    </td>
  </tr>
)

// Phones and tablets: one card per company instead of the wide table.
const CompanyCard = ({
  data,
  selectedIds,
  onSelectId,
  editHandler,
  deleteConfHandler,
  openUploadPriceModal,
  openViewDocsModal,
}) => (
  <DataCard
    title={
      <span className='flex items-center gap-2'>
        <input
          type='checkbox'
          checked={selectedIds.includes(data._id)}
          onChange={() => onSelectId(data._id)}
          className='h-4 w-4 shrink-0 cursor-pointer'
        />
        <span className='break-words'>{data.name}</span>
      </span>
    }
    subtitle={data.companyCode}
    badges={
      <>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusBadgeClass(data.dynamicPricingStatus)}`}>
          Pricing: {getStatusLabel(data.dynamicPricingStatus)}
        </span>
        <AadharBadge required={data.aadharVerificationRequired !== false} />
        <PayoutEnabledBadge enabled={data.buybackPayoutSettings?.enabled === true} />
      </>
    }
    actions={
      <div className='flex flex-wrap gap-2 [&>button]:min-h-[36px] [&>button]:flex-1 [&>button]:whitespace-nowrap'>
        <button
          className={styles.view_btn}
          onClick={() => {
            editHandler(data)
          }}
        >
          Edit
        </button>
        {deleteConfHandler && (
          <button
            className={styles.acpt_btn}
            onClick={() => {
              deleteConfHandler(data)
            }}
          >
            Delete
          </button>
        )}
        <button
          className='bg-blue-500 text-white px-2 py-1 text-xs rounded hover:bg-blue-600 flex items-center justify-center gap-1'
          onClick={() => {
            openUploadPriceModal(data)
          }}
        >
          <FaUpload size={12} /> Price Sheet
        </button>
      </div>
    }
  >
    <CardField label='Company code'>{data.companyCode}</CardField>
    <CardField label='Contact'>{data.contactNumber}</CardField>
    <CardField label='Address' wide>{data.address}</CardField>
    <CardField label='GST'>{data.gstNumber}</CardField>
    <CardField label='PAN'>{data.panNumber}</CardField>
    <CardField label='Remarks' wide>{data.remarks}</CardField>
    <CardField label='Cooldown (days)'>{data.buybackPayoutSettings?.deviceCooldownDays ?? '-'}</CardField>
    <CardField label='Device limit'>{data.buybackPayoutSettings?.customerSellLimitCount ?? '-'}</CardField>
    <CardField label='Limit window (days)'>{data.buybackPayoutSettings?.customerSellLimitWindowDays ?? '-'}</CardField>
    <CardField label='Store payment mode' wide>
      {data.storePaymentSettings?.mode
        ? STORE_PAYMENT_MODE_LABELS[data.storePaymentSettings.mode] || data.storePaymentSettings.mode
        : '-'}
    </CardField>
    <CardField label='Documents' wide>
      <button
        type='button'
        onClick={() => openViewDocsModal(data)}
        className='text-primary underline'
      >
        View Docs
      </button>
    </CardField>
    <CardField label='Price sheets' wide>
      {data.priceSheets && data.priceSheets.length > 0 ? (
        <div className='flex flex-col gap-1'>
          {[...data.priceSheets]
            .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))
            .slice(0, 2)
            .map((sheet, idx) => (
              <a
                key={idx}
                href={sheet.fileUrl}
                target='_blank'
                rel='noopener noreferrer'
                className='flex items-center gap-1 text-left text-sm text-blue-600 underline hover:text-blue-800'
              >
                <FaDownload className='shrink-0' size={10} />
                <span className='break-words'>
                  {sheet.fileName} ({new Date(sheet.uploadedAt).toLocaleDateString()})
                </span>
              </a>
            ))}
        </div>
      ) : (
        <span className='text-gray-400 text-sm'>No files</span>
      )}
    </CardField>
  </DataCard>
)

const CompanyTable = ({
  tableData,
  editHandler,
  deleteConfHandler,
  openViewDocsModal,
  openUploadPriceModal,
  setCurrentPage,
  currentPage,
  maxPages,
  selectedIds,
  onSelectId,
  onSelectAll,
}) => {
  const allSelected = tableData && tableData.length > 0 && selectedIds.length === tableData.length
  const sortedData = tableData
    ? [...tableData].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : []

  return (
    <React.Fragment>
      {selectedIds.length > 0 && (
        <div className='flex items-center justify-between px-4 py-2  mt-3 mb-2 bg-blue-50 border border-blue-200 rounded-lg mx-2 md:mx-5'>
          <span className='text-sm font-medium text-blue-800'>
            {selectedIds.length} {selectedIds.length === 1 ? 'company' : 'companies'} selected
          </span>
        </div>
      )}

      {/* Phones and tablets: cards */}
      <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
        {sortedData.map((data, index) => (
          <CompanyCard
            key={data._id || index}
            data={data}
            selectedIds={selectedIds}
            onSelectId={onSelectId}
            editHandler={editHandler}
            deleteConfHandler={deleteConfHandler}
            openUploadPriceModal={openUploadPriceModal}
            openViewDocsModal={openViewDocsModal}
          />
        ))}
      </div>

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden overflow-x-auto md:m-5 lg:block'>
        <table className='w-full border border-primary'>
          <thead className='bg-primary text-white'>
            <tr>
              <th className='p-2 text-sm md:p-3 md:text-base w-10'>
                <input
                  type='checkbox'
                  checked={allSelected}
                  onChange={() => onSelectAll(allSelected ? [] : (tableData || []).map(d => d._id))}
                  className='cursor-pointer'
                />
              </th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Action</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Company Name</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Company Code</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Address</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>
                Contact Number
              </th>
              <th className='p-2 text-sm md:p-3 md:text-base'>GST Number</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>PAN Number</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Remarks</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Dynamic Pricing</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Aadhaar Verify</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Payout Enabled</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Cooldown (days)</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Device Limit</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Limit Window (days)</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Store Payment Mode</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Documents</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Price Sheets</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((data, index) => (
              <CompanyTableRow
                key={data._id || index}
                data={data}
                index={index}
                selectedIds={selectedIds}
                onSelectId={onSelectId}
                editHandler={editHandler}
                deleteConfHandler={deleteConfHandler}
                openUploadPriceModal={openUploadPriceModal}
                openViewDocsModal={openViewDocsModal}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className='flex justify-center mt-0 mb-4'>
        <button
          className={`mx-2 px-4 py-2 rounded-lg ${
            currentPage === 0
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
              : 'bg-primary text-white cursor-pointer'
          }`}
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 0}
        >
          Previous
        </button>
        <button
          className={`mx-2 px-4 py-2 rounded-lg ${
            currentPage === maxPages - 1
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
              : 'bg-primary text-white cursor-pointer'
          }`}
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage === maxPages - 1}
        >
          Next
        </button>
      </div>
    </React.Fragment>
  )
}

export default CompanyTable
