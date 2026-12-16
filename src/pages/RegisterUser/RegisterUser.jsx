import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { BeatLoader } from 'react-spinners'
import AdminNavbar from '../../components/Admin_Navbar'
import BulkUploadModal from '../../components/BulkUploadModal'
import SideMenu from '../../components/SideMenu'
import StatusModal from './StatusModal'
import UserForm from './UserForm'

import { useStoreData } from './useStoreData'
import { usePasswordValidation } from './usePasswordValidation'
import { USER_ROLES } from '../../constants/roleConstants'

const initForm = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phoneNumber: '',
  role: '',
  assignedStores: [],
  storeId: '',
  city: '',
  address: '',
  companyId: '',
  assignedCompanies: [],
}

const applyCompanyForAdmin = (
  isCompanyAdmin,
  isAdminManager,
  LoggedInUser,
  setFormData
) => {
  if ((isCompanyAdmin || isAdminManager) && LoggedInUser?.companyId) {
    setFormData((prev) => ({
      ...prev,
      companyId: LoggedInUser.companyId,
    }))
  }
}

// Super Admin: every company. Sub Admin: the backend returns only the
// companies assigned to them.
const fetchCompaniesIfSuperAdmin = async (
  isSuperAdmin,
  token,
  setCompanies
) => {
  if (!isSuperAdmin) {
    return
  }
  const response = await axios.get(
    `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/company/findAll`,
    { headers: { Authorization: token }, params: { limit: 1000 } }
  )
  setCompanies(response.data.result || [])
}

const fetchStoresByCompanyId = async (companyId, token, setStores) => {
  if (!companyId) {
    setStores([])
    return
  }

  try {
    const response = await axios.get(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/store/findAll`,
      {
        headers: { Authorization: token },
        params: { companyId },
      }
    )
    setStores(response.data.result || [])
  } catch {
    setStores([])
  }
}

const buildRegisterUserPayload = (formData, LoggedInUser, isCompanyAdmin) => {
  const finalCompanyId = isCompanyAdmin
    ? LoggedInUser.companyId
    : formData.companyId

  const payload = { ...formData, companyId: finalCompanyId }

  // Sub Admin: no store; the first ticked company is their main company.
  if (formData.role === USER_ROLES.SUB_ADMIN) {
    delete payload.storeId
    delete payload.assignedStores
    payload.companyId = formData.assignedCompanies[0]
    return payload
  }
  delete payload.assignedCompanies

  if (
    formData.role === USER_ROLES.ADMIN_MANAGER ||
    formData.role === USER_ROLES.MANAGER ||
    formData.role === USER_ROLES.TECHNICIAN
  ) {
    delete payload.storeId
  } else if (
    formData.role === USER_ROLES.SUPER_ADMIN ||
    formData.role === USER_ROLES.COMPANY_ADMIN ||
    formData.role === USER_ROLES.ACCOUNTS_USER
  ) {
    delete payload.storeId
    delete payload.assignedStores
  } else {
    delete payload.assignedStores
  }

  return payload
}

const RegisterUser = () => {
  const token = sessionStorage.getItem('authToken')
  const LoggedInUser = JSON.parse(sessionStorage.getItem('profile'))

  const isSuperAdmin = LoggedInUser?.role === USER_ROLES.SUPER_ADMIN
  const isSubAdmin = LoggedInUser?.role === USER_ROLES.SUB_ADMIN
  const isCompanyAdmin = LoggedInUser?.role === USER_ROLES.COMPANY_ADMIN
  const isAdminManager = LoggedInUser?.role === USER_ROLES.ADMIN_MANAGER

  const navigate = useNavigate()

  const [sideMenu, setsideMenu] = useState(false)
  const [isGrest, setIsGrest] = useState(null)
  const [formData, setFormData] = useState(initForm)
  const [modal, setModal] = useState({ open: false, success: false, msg: '' })
  const [passwordValid, setPasswordValid] = useState(false)
  const [companies, setCompanies] = useState([])
  const [stores, setStores] = useState([])

  const { storeData, loading } = useStoreData(isSuperAdmin, setFormData)

  const [errMsg, setErrMsg] = useState('')
  // True while the new user is being saved: shows the loader and disables
  // Submit. The ref also blocks a second click before React re-renders.
  const [submitting, setSubmitting] = useState(false)
  const submittingRef = useRef(false)
  usePasswordValidation(formData.password, setPasswordValid, setErrMsg)

  useEffect(() => {
    applyCompanyForAdmin(
      isCompanyAdmin,
      isAdminManager,
      LoggedInUser,
      setFormData
    )
  }, [isCompanyAdmin, isAdminManager, LoggedInUser])

  useEffect(() => {
    fetchCompaniesIfSuperAdmin(isSuperAdmin || isSubAdmin, token, setCompanies).catch(
      console.error
    )
  }, [token, isSuperAdmin, isSubAdmin])

  useEffect(() => {
    fetchStoresByCompanyId(formData.companyId, token, setStores)
  }, [formData.companyId, token])

  useEffect(() => {
    setFormData((prev) => ({ ...prev, grestMember: isGrest === 'yes' }))
  }, [isGrest])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    if (name === 'role') {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value,
        assignedStores: [],
        storeId: '',
      })
    } else {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value,
      })
    }
  }

  const submitHandler = async (event) => {
    event.preventDefault()

    if (
      formData.role === USER_ROLES.SUB_ADMIN &&
      !(formData.assignedCompanies || []).length
    ) {
      setModal({
        open: true,
        success: false,
        msg: 'Please tick at least one company for the Sub Admin',
      })
      return
    }

    if (formData.role !== USER_ROLES.SUB_ADMIN && !formData.companyId) {
      setModal({
        open: true,
        success: false,
        msg: 'Please select a company',
      })
      return
    }

    if (submittingRef.current) {
      return
    }
    submittingRef.current = true
    setSubmitting(true)
    try {
      const payload = buildRegisterUserPayload(
        formData,
        LoggedInUser,
        isCompanyAdmin
      )

      await axios.post(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/userregistry/register`,
        payload,
        { headers: { Authorization: token } }
      )

      setModal({
        open: true,
        success: true,
        msg: 'Successfully added new user',
      })
      navigate('/registeruserdetails')
    } catch (error) {
      setModal({
        open: true,
        success: false,
        msg: error.response?.data?.msg || 'Failed to add new user',
      })
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <div className='min-h-screen pb-8 bg-[#F5F4F9]'>
      <div className='navbar'>
        <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
        <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />
      </div>

      <BulkUploadModal
        isOpen={modal.bulk}
        onClose={() => setModal((m) => ({ ...m, bulk: false }))}
      />

      {(loading || submitting) && (
        <div className='fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
          <BeatLoader color='var(--primary-color)' size={15} />
        </div>
      )}

      {modal.open && (
        <StatusModal
          success={modal.success}
          message={modal.msg}
          onClose={() => setModal({ open: false })}
        />
      )}

      <div
        style={{
          boxShadow:
            'rgba(0, 0, 0, 0.3) 0px 0px 10px, rgba(0, 0, 0, 0.1) 0px 5px 12px',
        }}
        className='items-center bg-white w-full max-w-[900px] flex py-6 sm:py-8 px-3 sm:px-4 md:px-0 mx-auto mt-4 justify-center flex-col'
      >
        <div className='flex flex-col w-full min-w-0'>
          <div className='mb-6 flex flex-col gap-2 border-b-2 pb-2 mr-4 ml-4 sm:mr-6 sm:ml-6 md:mr-10 md:ml-10'>
            <div className='flex items-center gap-4 sm:gap-6 justify-center flex-wrap text-center'>
              <p className='text-2xl sm:text-3xl md:text-4xl font-bold'>Register User</p>
              <button
                onClick={() => setModal((m) => ({ ...m, bulk: true }))}
                className='font-medium text-sm text-white px-4 py-2 rounded bg-primary'
              >
                Bulk Upload
              </button>
            </div>
            <p className='text-base sm:text-lg'>All fields marked with * are required</p>
          </div>

          <div className='flex flex-wrap gap-2 ml-4 sm:ml-6 md:ml-10 mb-10'>
            <button
              onClick={() => navigate('/registeruserdetails')}
              className='font-medium text-sm text-white p-3 rounded bg-primary'
            >
              View Details
            </button>
          </div>

          <UserForm
            formData={formData}
            submitHandler={submitHandler}
            submitting={submitting}
            handleChange={handleChange}
            storeData={storeData}
            isSuperAdmin={isSuperAdmin}
            isSubAdmin={isSubAdmin}
            isCompanyAdmin={isCompanyAdmin}
            isAdminManager={isAdminManager}
            errMsg={errMsg}
            isValid={passwordValid}
            setIsGrest={setIsGrest}
            companies={companies}
            stores={stores}
            setFormData={setFormData}
          />
        </div>
      </div>
    </div>
  )
}

export default RegisterUser
