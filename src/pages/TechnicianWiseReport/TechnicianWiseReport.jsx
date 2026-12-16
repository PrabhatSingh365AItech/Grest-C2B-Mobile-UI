import React, { useCallback, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import AdminNavbar from '../../components/Admin_Navbar'
import SideMenu from '../../components/SideMenu'
import TechnicianWiseTable from '../../components/TechnicianWiseTable/TechnicianWiseTable'
import styles from './TechnicianWiseReport.module.css'
import { IoRefresh } from 'react-icons/io5'
import { IoMdSearch } from 'react-icons/io'
import { FaDownload } from 'react-icons/fa'
import axios from 'axios'
import * as XLSX from 'xlsx'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { BeatLoader } from 'react-spinners'
import DataCard, { CardField } from '../../components/DataCard/DataCard'

// "2026-01-31" -> "31-01-2026"; "N/A" when there is no date.
function reverseDate(itemDate) {
  if (!itemDate) {
    return 'N/A'
  }
  const dateArr = itemDate.split('-')
  return dateArr.reverse().join('-')
}

// Excel file of the technician report.
const downloadExcelTechnicianWiseReport = (apiData) => {
  const fileType =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
  const fileExtension = '.xlsx'
  const formattedData = apiData.map((item) => {
    return {
      Date: reverseDate(item?.date),
      Location: item.store?.storeName,
      Technician: item.user?.name,
      'No. of Devices Picked': item.totalDevice,
    }
  })

  const wsTechnicianWiseReport = XLSX.utils.json_to_sheet(formattedData)
  const wbTechnicianWiseReport = {
    Sheets: { data: wsTechnicianWiseReport },
    SheetNames: ['data'],
  }
  const excelBufferTechnicianWiseReport = XLSX.write(wbTechnicianWiseReport, {
    bookType: 'xlsx',
    type: 'array',
  })

  const dataFileTechnicianWiseReport = new Blob(
    [excelBufferTechnicianWiseReport],
    {
      type: fileType,
    }
  )
  saveAs(dataFileTechnicianWiseReport, 'Techninician_Report' + fileExtension)
}

// Phones and tablets: one card per technician and day.
const TechnicianCards = ({ tableData, loading }) => (
  <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
    {tableData?.map((item, index) => (
      <DataCard
        key={index}
        title={
          `${item.user?.firstName || ''} ${item.user?.lastName || ''}`.trim() ||
          'Technician'
        }
        subtitle={reverseDate(item?.date)}
        badges={
          <span className='inline-block px-2 py-0.5 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-300'>
            Devices: {item.totalDevice}
          </span>
        }
      >
        <CardField label='Date'>{reverseDate(item?.date)}</CardField>
        <CardField label='Location'>{item.store?.storeName}</CardField>
        <CardField label='Technician'>
          {`${item.user?.firstName || ''} ${item.user?.lastName || ''}`.trim()}
        </CardField>
        <CardField label='Devices picked'>{item.totalDevice}</CardField>
      </DataCard>
    ))}
    {!loading && tableData?.length === 0 && (
      <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
        No data found.
      </p>
    )}
  </div>
)

TechnicianCards.propTypes = {
  tableData: PropTypes.array,
  loading: PropTypes.bool.isRequired,
}

const TechnicianWiseReport = () => {
  const [sideMenu, setsideMenu] = useState(false)
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState([])
  const [toDate, setToDate] = useState(null)
  const [fromDate, setFromDate] = useState(null)
  const [searchValue, setSearchValue] = useState('')
  const [fromDateDup, setFromDateDup] = useState(null)
  const [toDateDup, setToDateDup] = useState(null)
  const LoggedInUser = JSON.parse(sessionStorage.getItem('profile'))
  // Sub Admin: same filters, limited by the backend to the assigned companies.
  const isSuperAdmin = ['Super Admin', 'Sub Admin'].includes(LoggedInUser?.role)

  const getTableData = () => {
    setLoading(true)
    const userToken = sessionStorage.getItem('authToken')
    const queryParams = new URLSearchParams()
    if (isSuperAdmin && searchValue !== null) {
      queryParams.append('search', searchValue)
    }
    if (toDate !== null) {
      queryParams.append('todate', toDateDup)
    }
    if (fromDate !== null) {
      queryParams.append('fromdate', fromDateDup)
    }
    axios
      .get(
        `${
          import.meta.env.VITE_REACT_APP_ENDPOINT
        }/api/pickupDevices/technicianReport?&${queryParams.toString()}`,
        {
          headers: {
            authorization: `${userToken}`,
          },
        }
      )
      .then((res) => {
        setTableData(res.data)
        setLoading(false)
      })
      .catch((err) => {
        console.log(err)
        setLoading(false)
      })
  }

  useEffect(() => {
    getTableData()
  }, [toDateDup, fromDateDup])


  const fetchTechnicianDownloadData = () => {
    const userToken = sessionStorage.getItem('authToken')
    axios
      .get(
        `${
          import.meta.env.VITE_REACT_APP_ENDPOINT
        }/api/pickupDevices/technicianReport`,
        {
          headers: {
            authorization: `${userToken}`,
          },
        }
      )
      .then((res) => {
        downloadExcelTechnicianWiseReport(res.data)
      })
      .catch((err) => {
        console.log(err)
      })
  }

  const handleSearchClick = () => {
    getTableData()
  }

  const handleFromDateChange = (date) => {
    if (date !== null) {
      setFromDate(date)
      const formatDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      )
        .toISOString()
        .split('T')[0]
      setFromDateDup(formatDate)
    }
  }
  const handleToDateChange = (date) => {
    if (date !== null) {
      setToDate(date)
      const formatDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      )
        .toISOString()
        .split('T')[0]
      setToDateDup(formatDate)
    }
  }
  const handleSearchClear = useCallback(() => {
    setSearchValue('')
    setToDate('')
    setToDateDup('')
    setFromDate('')
    setFromDateDup('')
    getTableData()
  }, [])

  return (
    <div>
      {loading && (
        <div className='fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
          <BeatLoader
            color='var(--primary-color)'
            loading={loading}
            size={15}
          />
        </div>
      )}
      <div className='navbar'>
        <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
        <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />
      </div>
      <div className='flex flex-wrap gap-2 items-center justify-center outline-none mt-5 w-full px-2 md:px-0'>
        <div className='w-full sm:w-[250px] md:w-[350px]'>
          <div className={styles.search_bar_wrap} style={{ width: '100%', marginLeft: 0 }}>
            <input
              onChange={(e) => setSearchValue(e.target.value)}
              className='text-sm min-w-0'
              type='text'
              placeholder='Search...'
              value={searchValue}
            />
            <IoMdSearch
              onClick={handleSearchClick}
              className='cursor-pointer'
              size={25}
            />
          </div>
        </div>
        <div className={`${styles.icons_box} cursor-pointer`}>
          <IoRefresh onClick={handleSearchClear} className='' size={25} />
        </div>
        <button
          className={`${styles.bulkdown_button}`}
          onClick={fetchTechnicianDownloadData}
        >
          <FaDownload /> Bulk Download
        </button>
        <div className='w-full sm:w-auto'>
          <DatePicker
            selected={fromDate}
            onChange={handleFromDateChange}
            dateFormat='yyyy-MM-dd'
            className='mt-1 p-[6px] w-full sm:w-[250px] border rounded-md'
            placeholderText='Select from date'
          />
        </div>
        <div className='w-full sm:w-auto'>
          <DatePicker
            selected={toDate}
            onChange={handleToDateChange}
            dateFormat='yyyy-MM-dd'
            className='mt-1 p-[6px] w-full sm:w-[250px] border rounded-md'
            placeholderText='Select to date'
          />
        </div>
      </div>

      {/* Phones and tablets: cards */}
      <TechnicianCards tableData={tableData} loading={loading} />

      {/* Laptops and desktops: table */}
      <div className='hidden overflow-x-auto lg:block'>
        <div className='flex justify-center min-w-[50%]'>
          <TechnicianWiseTable tableData={tableData} />
        </div>
      </div>
    </div>
  )
}

export default TechnicianWiseReport
