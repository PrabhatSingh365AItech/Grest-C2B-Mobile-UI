import styles from './RegisterUserDetails.module.css'
import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { BeatLoader } from 'react-spinners'
import {
  IoIosCheckmarkCircle,
  IoIosCloseCircle,
  IoMdAdd,
  IoMdSearch,
} from 'react-icons/io'
import { IoRefresh } from 'react-icons/io5'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { FaDownload } from 'react-icons/fa6'
import AdminNavbar from '../../components/Admin_Navbar'
import SideMenu from '../../components/SideMenu'
import RegisterUserEdit from '../../components/RegisterUserEdit/RegisterUserEdit'
import DataCard, { CardField } from '../../components/DataCard/DataCard'
import { useNavigate } from 'react-router-dom'

const succTextColor = 'text-green-500'
const failTextColor = 'text-primary'
const ROLE_BADGE =
  'inline-block px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-800'
// The shared search box is 250px wide; on narrow phones it shrinks to fit.
const SEARCH_BOX_STYLE = { width: '100%', marginLeft: 0 }

const downloadExcel = (dataDown) => {
  const fileType =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8'
  const fileExtension = '.xlsx'

  const formattedData = dataDown.map((item) => {
    return {
      'User Id': item._id,
      'Date Created': new Date(item.createdAt).toLocaleDateString('en-GB'),
      'User Name': `${item?.firstName} ${item?.lastName}`,
      'User Email': item.email,
      'Phone Number': item.phoneNumber,
      [`${import.meta.env.VITE_WEBSITE_TITLE} Member`]: item.grestMember,
      'Company Name': companyText(item, 'name'),
      'Company Code': companyText(item, 'companyCode'),
      Role: item.role,
      'Assigned Stores Count': item.assignedStoreNames?.length || 0,
      'Assigned Stores': item.assignedStoreNames?.join(', ') || 'N/A',
      'Store Name':
        item.stores?.storeName || (item.role === 'Sub Admin' ? SUB_ADMIN_STORES_LABEL : undefined),
      Region: item.stores?.region || item.city,
      Address: item.address,
    }
  })

  const ws = XLSX.utils.json_to_sheet(formattedData)
  const wb = { Sheets: { data: ws }, SheetNames: ['data'] }
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })

  const dataFile = new Blob([excelBuffer], { type: fileType })
  saveAs(dataFile, 'Users_Data' + fileExtension)
}

const useUserData = (token) => {
  const [data, setData] = useState([])
  const [companies, setCompanies] = useState([])
  const [isTableLoaded, setIsTableLoaded] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [storeValue, setStoreValue] = useState('')
  const [roleValue, setRoleValue] = useState('')
  const [companyFilter, setCompanyFilter] = useState('')

  const getData = () => {
    setIsTableLoaded(true)
    const config = {
      method: 'get',
      url: `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/userregistry/all`,
      headers: { Authorization: token },
    }
    axios
      .request(config)
      .then((response) => {
        setData(response.data.data)
        setIsTableLoaded(false)
      })
      .catch(() => {
        setIsTableLoaded(false)
      })
  }

  const getDataBySearch = () => {
    setIsTableLoaded(true)
    let url = `${
      import.meta.env.VITE_REACT_APP_ENDPOINT
    }/api/userregistry/search?uid=${searchValue}&storeName=${storeValue}&role=${roleValue}`

    if (companyFilter) {
      url += `&companyId=${companyFilter}`
    }

    const config = {
      method: 'get',
      url: url,
      headers: { Authorization: token },
    }
    axios
      .request(config)
      .then((response) => {
        setData(response.data.data)
        setIsTableLoaded(false)
      })
      .catch(() => {
        setIsTableLoaded(false)
      })
  }

  const getCompanies = () => {
    const config = {
      method: 'get',
      url: `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/company/findAll`,
      headers: { Authorization: token },
      // The API returns only 10 companies unless a limit is sent.
      params: { limit: 1000 },
    }
    axios
      .request(config)
      .then((response) => {
        setCompanies(response.data.result || [])
      })
      .catch((error) => {
        console.log('Failed to load companies:', error)
      })
  }

  const handleSearchClick = () => {
    getDataBySearch()
  }

  const handleSearchClear = () => {
    setSearchValue('')
    setStoreValue('')
    setRoleValue('')
    setCompanyFilter('')
    getData()
  }

  useEffect(() => {
    getData()
    getCompanies()
  }, [])

  useEffect(() => {
    if (companyFilter !== '') {
      getDataBySearch()
    } else if (
      companyFilter === '' &&
      searchValue === '' &&
      storeValue === '' &&
      roleValue === ''
    ) {
      getData()
    }
  }, [companyFilter])

  return {
    data,
    companies,
    isTableLoaded,
    searchValue,
    setSearchValue,
    storeValue,
    setStoreValue,
    roleValue,
    setRoleValue,
    companyFilter,
    setCompanyFilter,
    getData,
    getDataBySearch,
    handleSearchClick,
    handleSearchClear,
  }
}

const useUserOperations = (token, getDataBySearch) => {
  const [userEditData, setUserEditData] = useState()
  const [editBoxOpen, setEditBoxOpen] = useState(false)
  const [editSuccess, setEditSuccess] = useState(false)
  const [selectedUser, setSelectedUser] = useState()
  const [selectedEmail, setSelectedEmail] = useState()
  const [errMsg, setErrMsg] = useState('')
  const [sucBox, setSucBox] = useState(false)
  const [failBox, setFailBox] = useState(false)
  const [confBox, setConfBox] = useState(false)

  const editHandler = (userData) => {
    setUserEditData(userData)
    setEditBoxOpen(true)
  }

  const deleteConfHandler = (userID, userEmail) => {
    setSelectedUser(userID)
    setSelectedEmail(userEmail)
    setConfBox(true)
  }

  const deleteHandler = (userID) => {
    setConfBox(false)
    const config = {
      method: 'delete',
      maxBodyLength: Infinity,
      url: `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/userregistry/delete`,
      headers: {
        Authorization: token,
        'Content-Type': 'application/json',
      },
      data: { userID },
    }
    axios
      .request(config)
      .then(() => {
        getDataBySearch()
        setErrMsg(`Succesfully deleted user with email - ${selectedEmail}`)
        setSucBox(true)
      })
      .catch(() => {
        setErrMsg('Failed to deleted user with email - ' + selectedEmail)
        setFailBox(true)
      })
  }

  useEffect(() => {
    if (editBoxOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'visible'
    }
  }, [editBoxOpen])

  return {
    userEditData,
    editBoxOpen,
    setEditBoxOpen,
    editSuccess,
    setEditSuccess,
    selectedUser,
    errMsg,
    setErrMsg,
    sucBox,
    setSucBox,
    failBox,
    setFailBox,
    confBox,
    setConfBox,
    editHandler,
    deleteConfHandler,
    deleteHandler,
  }
}

const RegisterUserDetails = () => {
  const token = sessionStorage.getItem('authToken')
  const [sideMenu, setsideMenu] = useState(false)

  const userData = useUserData(token)
  const userOps = useUserOperations(token, userData.getDataBySearch)

  useEffect(() => {
    if (userOps.editSuccess) {
      userData.getData()
      userOps.setErrMsg('Succesfully updated user details')
      userOps.setSucBox(true)
      userOps.setEditSuccess(false)
      userOps.setEditBoxOpen(false)
    }
  }, [userOps.editSuccess])

  return (
    <div>
      {userOps.editBoxOpen && (
        <div className={`${styles.edit_page}`}>
          <RegisterUserEdit
            userData={userOps.userEditData}
            setEditBoxOpen={userOps.setEditBoxOpen}
            setEditSuccess={userOps.setEditSuccess}
          />
        </div>
      )}
      <div className='flex items-center border-b-2 w-full h-16 py-4 bg-white HEADER '>
        <div className='navbar'>
          <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
          <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />
        </div>
      </div>
      {userOps.sucBox && (
        <div className='fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
          <div className={`${styles.err_mod_box} ${succTextColor}`}>
            <IoIosCheckmarkCircle className={succTextColor} size={90} />
            <h6 className={succTextColor}>Success!</h6>
            <p className='text-slate-500'>{userOps.errMsg}</p>
            <button
              onClick={() => userOps.setSucBox(false)}
              className={'text-white bg-green-500'}
            >
              Okay
            </button>
          </div>
        </div>
      )}
      {userOps.failBox && <FailBox errMsg={userOps.errMsg} setFailBox={userOps.setFailBox} />}
      {userOps.confBox && (
        <ConfBox
          selectedEmail={userOps.selectedEmail}
          deleteHandler={userOps.deleteHandler}
          selectedUser={userOps.selectedUser}
          setConfBox={userOps.setConfBox}
        />
      )}
      {userData.isTableLoaded && (
        <div className='fixed top-0 left-0 z-[49] flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
          <BeatLoader
            color='var(--primary-color)'
            loading={userData.isTableLoaded}
            size={15}
          />
        </div>
      )}
      <TableFilters
        setSearchValue={userData.setSearchValue}
        searchValue={userData.searchValue}
        handleSearchClick={userData.handleSearchClick}
        handleSearchClear={userData.handleSearchClear}
        storeValue={userData.storeValue}
        setRoleValue={userData.setRoleValue}
        roleValue={userData.roleValue}
        setStoreValue={userData.setStoreValue}
        companyFilter={userData.companyFilter}
        setCompanyFilter={userData.setCompanyFilter}
        companies={userData.companies}
        data={userData.data}
      />
      <RegisterUserTable
        data={userData.data}
        editHandler={userOps.editHandler}
        deleteConfHandler={userOps.deleteConfHandler}
      />
    </div>
  )
}

export default RegisterUserDetails

const FailBox = ({ errMsg, setFailBox }) => {
  return (
    <div className='fixed top-0 left-0 z-50 justify-center flex items-center w-full h-full bg-black bg-opacity-50'>
      <div className={`${styles.err_mod_box} ${failTextColor}`}>
        <IoIosCloseCircle size={90} className={failTextColor} />
        <h6 className={failTextColor}>Error!</h6>
        <p className='text-slate-500'>{errMsg}</p>
        <button
          onClick={() => {
            setFailBox(false)
          }}
          className={'bg-primary text-white'}
        >
          Okay
        </button>
      </div>
    </div>
  )
}
const ConfBox = ({
  selectedEmail,
  deleteHandler,
  selectedUser,
  setConfBox,
}) => {
  return (
    <div className='fixed z-50 top-0 left-0 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
      <div className={`${styles.err_mod_box} ${failTextColor}`}>
        <h6 className={failTextColor}>Confirmation!</h6>
        <p className='text-slate-500'>
          {`Do you want to delete user with email - ${selectedEmail} ?`}
        </p>
        <div className='flex flex-row gap-2'>
          <button
            onClick={() => deleteHandler(selectedUser)}
            className={'bg-primary text-white'}
          >
            Okay
          </button>
          <button
            onClick={() => setConfBox(false)}
            className='bg-white text-primary'
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

const TableFilters = ({
  setSearchValue,
  searchValue,
  handleSearchClick,
  handleSearchClear,
  setRoleValue,
  roleValue,
  storeValue,
  setStoreValue,
  companyFilter,
  setCompanyFilter,
  companies,
  data,
}) => {
  const LoggedInUser = JSON.parse(sessionStorage.getItem('profile'))
  // Sub Admin: same filters, limited by the backend to the assigned companies.
  const isSuperAdmin = ['Super Admin', 'Sub Admin'].includes(LoggedInUser?.role)
  const navigate = useNavigate()

  return (
    <div className='m-2 flex flex-col gap-2 items-center w-full'>
      <div className='flex flex-wrap gap-2 items-center justify-center outline-none mt-5 w-full px-2'>
        <button
          className={`${styles.bulkdown_button}`}
          onClick={() => {
            navigate('/registeruser')
          }}
        >
          <IoMdAdd /> Add User
        </button>
        <div className='w-full sm:w-[250px]'>
          <div className={`${styles.search_bar_wrap}`} style={SEARCH_BOX_STYLE}>
            <input
              onChange={(e) => setSearchValue(e.target.value)}
              className='text-sm min-w-0'
              type='text'
              placeholder='Search Name/Email/Number/UserId'
              value={searchValue}
            />
            <IoMdSearch onClick={handleSearchClick} size={25} />
          </div>
        </div>
        <div className='w-full sm:w-[250px]'>
          <div className={`${styles.search_bar_wrap}`} style={SEARCH_BOX_STYLE}>
            <input
              onChange={(e) => setRoleValue(e.target.value)}
              className='text-sm min-w-0'
              type='text'
              placeholder='Search role'
              value={roleValue}
            />
            <IoMdSearch onClick={handleSearchClick} size={25} />
          </div>
        </div>
        {isSuperAdmin && (
          <div className='w-full sm:w-[250px]'>
            <div className={`${styles.search_bar_wrap}`} style={SEARCH_BOX_STYLE}>
              <input
                onChange={(e) => setStoreValue(e.target.value)}
                className='text-sm min-w-0'
                type='text'
                placeholder='Search Store'
                value={storeValue}
              />
              <IoMdSearch onClick={handleSearchClick} size={25} />
            </div>
          </div>
        )}
        <div className={styles.icons_box}>
          <IoRefresh onClick={handleSearchClear} className='' size={25} />
        </div>
        <button
          className={`${styles.bulkdown_button}`}
          onClick={() => downloadExcel(data)}
        >
          <FaDownload /> Bulk Download
        </button>
      </div>

      {/* Company Filter */}
      {isSuperAdmin && (
        <div className='flex flex-wrap gap-2 items-center justify-center w-full px-2'>
          <label className='text-sm font-medium whitespace-nowrap'>
            Filter by Company:
          </label>
          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className='text-sm bg-transparent border border-gray-300 rounded px-3 py-2 w-full sm:w-64'
          >
            <option value=''>All Companies</option>
            {companies.map((company) => (
              <option key={company._id} value={company._id}>
                {company.name} ({company.companyCode})
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}

// Companies to show for a user: a Sub Admin's assigned companies (all of
// them), otherwise the user's own company.
// A Sub Admin is linked to companies, not stores, and can work with every
// store of those companies; say so instead of "N/A".
const SUB_ADMIN_STORES_LABEL = 'All stores of assigned companies'
const noStoreLabel = (val) => (val?.role === 'Sub Admin' ? SUB_ADMIN_STORES_LABEL : 'N/A')

const userCompanies = (val) => {
  if (val?.role === 'Sub Admin' && val?.assignedCompaniesData?.length > 0) {
    return val.assignedCompaniesData
  }
  return val?.companyData ? [val.companyData] : []
}

// One field ('name' or 'companyCode') of every company, without blanks.
const companyValues = (val, field) =>
  userCompanies(val)
    .map((company) => company?.[field])
    .filter(Boolean)

// For the Excel export: "Alpha Co, Beta Co".
const companyText = (val, field) => companyValues(val, field).join(', ') || 'N/A'

// For the table and cards: one line per company.
const CompanyList = ({ val, field }) => {
  const values = companyValues(val, field)
  if (values.length === 0) {
    return 'N/A'
  }
  if (values.length === 1) {
    return values[0]
  }
  return (
    <ul className='space-y-1'>
      {values.map((value, index) => (
        <li key={`${value}-${index}`}>{value}</li>
      ))}
    </ul>
  )
}

const getStores = (val) => {
  if (val?.assignedStoresData?.length > 0) {
    return val.assignedStoresData
  }
  if (val?.stores) {
    return [val.stores]
  }
  return []
}

// Active unless turned off (older users have no status).
const StatusBadge = ({ val }) =>
  val?.status === false ? (
    <span className='inline-block whitespace-nowrap rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700'>
      Inactive
    </span>
  ) : (
    <span className='inline-block whitespace-nowrap rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700'>
      Active
    </span>
  )

const UserRow = ({ val, index, store, stores, sIdx, editHandler, deleteConfHandler }) => {
  const rowBg = index % 2 === 0 ? 'bg-gray-200' : ''
  return (
    <tr key={`${index}-${sIdx}`} className={rowBg}>
      {sIdx === 0 && (
        <>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'>
            <div className='flex flex-row gap-1 justify-center'>
              <button className={`${styles.view_btn}`} onClick={() => editHandler(val)}>Edit</button>
              <button className={`${styles.acpt_btn}`} onClick={() => deleteConfHandler(val?._id, val?.email)}>Delete</button>
            </div>
          </td>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'>{`${val?.firstName} ${val?.lastName || ''}`}</td>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'>{val?.email}</td>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'>{val?.phoneNumber}</td>
          <td rowSpan={stores.length} className='p-2 min-w-[200px] text-sm text-center md:p-3 md:text-base align-middle'><CompanyList val={val} field='name' /></td>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'><CompanyList val={val} field='companyCode' /></td>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'>{val?.role}</td>
          <td rowSpan={stores.length} className='p-2 text-sm text-center md:p-3 md:text-base align-middle'><StatusBadge val={val} /></td>
        </>
      )}
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{store.storeName || 'N/A'}</td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{store.region || 'N/A'}</td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{store.address || 'N/A'}</td>
    </tr>
  )
}

const NoStoreRow = ({ val, index, editHandler, deleteConfHandler }) => {
  const rowBg = index % 2 === 0 ? 'bg-gray-200' : ''
  return (
    <tr key={index} className={rowBg}>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>
        <div className='flex flex-row gap-1 justify-center'>
          <button className={`${styles.view_btn}`} onClick={() => editHandler(val)}>Edit</button>
          <button className={`${styles.acpt_btn}`} onClick={() => deleteConfHandler(val?._id, val?.email)}>Delete</button>
        </div>
      </td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{`${val?.firstName} ${val?.lastName || ''}`}</td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{val?.email}</td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{val?.phoneNumber}</td>
      <td className='p-2 min-w-[200px] text-sm text-center md:p-3 md:text-base'><CompanyList val={val} field='name' /></td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'><CompanyList val={val} field='companyCode' /></td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{val?.role}</td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'><StatusBadge val={val} /></td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{noStoreLabel(val)}</td>
      {/* No store (e.g. Sub Admin): the user's own city and address. */}
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{val?.city || 'N/A'}</td>
      <td className='p-2 text-sm text-center md:p-3 md:text-base'>{val?.address || 'N/A'}</td>
    </tr>
  )
}

// Phones and tablets: one card per user instead of the wide table.
const RegisterUserCard = ({ val, stores, editHandler, deleteConfHandler }) => {
  const fullName = `${val?.firstName || ''} ${val?.lastName || ''}`.trim()
  return (
    <DataCard
      title={fullName || 'Unnamed user'}
      subtitle={val?.email}
      badges={
        <>
          <span className={ROLE_BADGE}>{val?.role || '-'}</span>
          <StatusBadge val={val} />
        </>
      }
      actions={
        <div className='flex flex-wrap gap-2 [&>button]:min-h-[36px] [&>button]:flex-1 [&>button]:whitespace-nowrap'>
          <button
            className={`${styles.view_btn}`}
            onClick={() => editHandler(val)}
          >
            Edit
          </button>
          <button
            className={`${styles.acpt_btn}`}
            onClick={() => deleteConfHandler(val?._id, val?.email)}
          >
            Delete
          </button>
        </div>
      }
    >
      <CardField label='Phone'>{val?.phoneNumber}</CardField>
      <CardField label='Company'><CompanyList val={val} field='name' /></CardField>
      <CardField label='Company code'>
        <CompanyList val={val} field='companyCode' />
      </CardField>
      <CardField label='Store' wide>
        {stores.length === 0 ? (
          // No store (e.g. Sub Admin): the user's own city and address.
          <>
            {noStoreLabel(val)}
            {(val?.city || val?.address) && (
              <span className='block text-xs text-gray-500'>
                {[val?.city, val?.address].filter(Boolean).join(' — ')}
              </span>
            )}
          </>
        ) : (
          <ul className='space-y-1'>
            {stores.map((store, sIdx) => (
              <li key={`${store?._id || sIdx}`}>
                <span className='font-medium'>{store?.storeName || 'N/A'}</span>
                {store?.region ? ` — ${store.region}` : ''}
                {store?.address && (
                  <span className='block text-xs text-gray-500'>
                    {store.address}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardField>
    </DataCard>
  )
}

const RegisterUserTable = ({ data, editHandler, deleteConfHandler }) => {
  return (
    <>
      {/* Phones and tablets: cards */}
      <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
        {data.map((val, index) => (
          <RegisterUserCard
            key={val?._id || index}
            val={val}
            stores={getStores(val)}
            editHandler={editHandler}
            deleteConfHandler={deleteConfHandler}
          />
        ))}
        {data.length === 0 && (
          <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
            No users found.
          </p>
        )}
      </div>

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden overflow-x-auto md:m-5 lg:block'>
        <table className='w-full border border-primary'>
          <thead className='bg-primary text-white'>
            <tr>
              <th className='p-2 text-sm md:p-3 md:text-base'>Action</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Name</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Email</th>
              <th className='p-2 min-w-[140px] text-sm md:p-3 md:text-base'>
                Phone Number
              </th>
              <th className='p-2 min-w-[140px] text-sm md:p-3 md:text-base'>
                Company Name
              </th>
              <th className='p-2 min-w-[140px] text-sm md:p-3 md:text-base'>
                Company Code
              </th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Role</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Status</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Store Name</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Region</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Address</th>
            </tr>
          </thead>

          <tbody>
            {data.map((val, index) => {
              const stores = getStores(val)
              if (stores.length === 0) {
                return <NoStoreRow val={val} index={index} editHandler={editHandler} deleteConfHandler={deleteConfHandler} />
              }
              return stores.map((store, sIdx) => (
                <UserRow
                  key={`${index}-${sIdx}`}
                  val={val}
                  index={index}
                  store={store}
                  stores={stores}
                  sIdx={sIdx}
                  editHandler={editHandler}
                  deleteConfHandler={deleteConfHandler}
                />
              ))
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
