import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import axios from 'axios'
import { BeatLoader } from 'react-spinners'
import DataCard, { CardField } from './DataCard/DataCard'

// Desktop table rows for one page of the log.
const LogTableRows = ({ currentRows, indexOfFirstRow }) =>
  currentRows.length > 0 ? (
    currentRows.map((log, index) => {
      const deviceRAM = log.deviceDetails?.ram || 'N/A'
      const deviceROM = log.deviceDetails?.rom || 'N/A'
      const deviceInfo = `RAM: ${deviceRAM}, ROM: ${deviceROM}`
      return (
        <tr
          key={`${log.timestamp}-${index}`}
          className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}
        >
          <td className='p-3 w-16 text-center'>
            {indexOfFirstRow + index + 1}
          </td>
          <td className='p-3 whitespace-nowrap'>
            {new Date(log.timestamp).toLocaleString('en-IN')}
          </td>
          <td className='p-3 max-w-xs truncate'>
            {log.deviceDetails?.name || '-'}
          </td>
          <td className='p-3 max-w-xs truncate'>
            {log.deviceDetails?.series || '-'}
          </td>
          <td className='p-3'>{log.deviceDetails?.categoryName || '-'}</td>
          <td className='p-3 whitespace-nowrap'>{deviceInfo}</td>
          <td className='p-3'>{log.quoteType}</td>
          <td className='p-3 text-right font-semibold'>
            ₹{log.quoteAmount.toLocaleString('en-IN')}
          </td>
        </tr>
      )
    })
  ) : (
    <tr>
      <td colSpan='8' className='text-center p-6 text-gray-500'>
        No activity logs found.
      </td>
    </tr>
  )

LogTableRows.propTypes = {
  currentRows: PropTypes.array.isRequired,
  indexOfFirstRow: PropTypes.number.isRequired,
}

// Phone and tablet cards for one page of the log.
const LogCards = ({ currentRows, indexOfFirstRow }) =>
  currentRows.length > 0 ? (
    currentRows.map((log, index) => {
      const deviceRAM = log.deviceDetails?.ram || 'N/A'
      const deviceROM = log.deviceDetails?.rom || 'N/A'
      return (
        <DataCard
          key={`${log.timestamp}-${index}`}
          title={log.deviceDetails?.name || '-'}
          subtitle={new Date(log.timestamp).toLocaleString('en-IN')}
          amount={`₹${log.quoteAmount.toLocaleString('en-IN')}`}
          badges={
            <span className='inline-block rounded px-2 py-0.5 text-xs font-semibold bg-gray-100 text-gray-800'>
              {log.quoteType || 'Quote'}
            </span>
          }
        >
          <CardField label='S.No.'>{indexOfFirstRow + index + 1}</CardField>
          <CardField label='Series'>
            {log.deviceDetails?.series || '-'}
          </CardField>
          <CardField label='Category'>
            {log.deviceDetails?.categoryName || '-'}
          </CardField>
          <CardField label='Device Details'>
            {`RAM: ${deviceRAM}, ROM: ${deviceROM}`}
          </CardField>
        </DataCard>
      )
    })
  ) : (
    <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
      No activity logs found.
    </p>
  )

LogCards.propTypes = LogTableRows.propTypes

// Previous / Next with the page number.
const LogPager = ({ currentPage, totalPages, onPageChange }) => {
  const prevDisabled = currentPage === 1
  const nextDisabled = currentPage === totalPages

  const getButtonClass = (disabled) =>
    disabled
      ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
      : 'bg-primary text-white cursor-pointer'

  const prevBtnClass = getButtonClass(prevDisabled)
  const nextBtnClass = getButtonClass(nextDisabled)

  return (
    <>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={prevDisabled}
        className={`mx-2 px-4 py-2 rounded-lg ${prevBtnClass}`}
      >
        Previous
      </button>
      <span className='mx-4 text-sm text-gray-700'>
        Page {currentPage} of {totalPages}
      </span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={nextDisabled}
        className={`mx-2 px-4 py-2 rounded-lg ${nextBtnClass}`}
      >
        Next
      </button>
    </>
  )
}

LogPager.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
}

const QuickActivityLogModal = ({ userId, userName, onClose }) => {
  const [logData, setLogData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 8

  useEffect(() => {
    if (userId) {
      const fetchLog = async () => {
        setLoading(true)
        setError(null)
        try {
          const token = sessionStorage.getItem('authToken')
          const response = await axios.get(
            `${
              import.meta.env.VITE_REACT_APP_ENDPOINT
            }/api/quoteTracking/activity-log/${userId}`,
            { headers: { Authorization: token } }
          )
          setLogData(response.data.logs)
        } catch (err) {
          const errorMessage =
            err.response?.data?.message ||
            'An unexpected error occurred. Please try again.'
          setError(errorMessage)
        } finally {
          setLoading(false)
        }
      }
      fetchLog()
    }
  }, [userId])

  const indexOfLastRow = currentPage * rowsPerPage
  const indexOfFirstRow = indexOfLastRow - rowsPerPage
  const currentRows = logData.slice(indexOfFirstRow, indexOfLastRow)
  const totalPages = Math.ceil(logData.length / rowsPerPage)

  if (!userId) {
    return null
  }

  let content = null

  if (loading) {
    content = (
      <div className='flex justify-center items-center h-full'>
        <BeatLoader color='var(--primary-color)' />
      </div>
    )
  } else if (error) {
    content = (
      <div className='flex justify-center items-center h-full text-red-600 bg-red-50 p-4 rounded-lg'>
        <p>Error: {error}</p>
      </div>
    )
  } else {
    content = (
      <div className='h-full overflow-y-auto'>
        {/* Phones and tablets: cards */}
        <div className='grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden'>
          <LogCards currentRows={currentRows} indexOfFirstRow={indexOfFirstRow} />
        </div>

        {/* Laptops and desktops: table */}
        <div className='hidden overflow-x-auto border border-primary rounded-lg lg:block'>
          <table className='w-full text-sm text-left'>
            <thead className='bg-primary text-white sticky top-0 z-10'>
              <tr>
                <th className='p-3 font-medium text-center'>S.No.</th>
                <th className='p-3 font-medium'>Timestamp</th>
                <th className='p-3 font-medium'>Device Name</th>
                <th className='p-3 font-medium'>Series</th>
                <th className='p-3 font-medium'>Category</th>
                <th className='p-3 font-medium'>Device Details</th>
                <th className='p-3 font-medium'>Quote</th>
                <th className='p-3 font-medium text-right'>Quote Amount</th>
              </tr>
            </thead>
            <tbody className='bg-white'>
              <LogTableRows currentRows={currentRows} indexOfFirstRow={indexOfFirstRow} />
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div className='fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-60 p-4'>
      <div
        style={{ boxShadow: 'rgba(0, 0, 0, 0.1) 0px 5px 12px' }}
        className='bg-white rounded-lg w-full max-w-7xl h-[90vh] flex flex-col'
      >
        <div className='flex justify-between items-center border-b p-4 sm:p-5'>
          <h2 className='text-xl sm:text-2xl font-bold text-gray-800'>
            Activity Log
          </h2>
          <button
            onClick={onClose}
            className='text-3xl font-light text-gray-500 hover:text-gray-900'
            aria-label='Close modal'
          >
            ×
          </button>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-4 p-4 sm:p-5 text-sm'>
          <div>
            <strong className='text-gray-600'>User ID:</strong>
            <p className='truncate'>{userName}</p>
          </div>
          <div>
            <strong className='text-gray-600'>Total Records Found:</strong>
            <p className='font-semibold'>{logData.length}</p>
          </div>
        </div>

        <div className='flex-grow min-h-0 overflow-hidden px-3 pb-3 sm:px-5 sm:pb-5'>
          {content}
        </div>

        {totalPages > 1 && !error && (
          <div className='flex justify-center items-center border-t p-4'>
            <LogPager currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        )}
      </div>
    </div>
  )
}

export default QuickActivityLogModal
