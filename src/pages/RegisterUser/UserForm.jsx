import React, { useState, useRef, useEffect } from 'react'
import { IoEye, IoEyeOffSharp } from 'react-icons/io5'
import { FaAngleDown } from 'react-icons/fa6'
import { USER_ROLES } from '../../constants/roleConstants'

const defaultRoles = [
  'Super Admin',
  'Sub Admin',
  'Company Admin',
  'Admin Manager',
  'Technician',
  'Sale User',
  'Manager',
  'Store Admin',
  'Accounts User',
  'Super_Admin_Unicorn',
  'Admin_Manager_Unicorn',
]

const configuredRoles = import.meta.env.VITE_REACT_APP_ROLES
  ? import.meta.env.VITE_REACT_APP_ROLES.split(',').map((item) => item.trim())
  : defaultRoles
const role = [
  ...new Set([
    ...configuredRoles,
    'Manager',
    'Store Admin',
    'Accounts User',
    'Sub Admin',
  ]),
]

// Roles only Super Admin may give (they reach more than one company).
const SUPER_ADMIN_ONLY_ROLES = [
  USER_ROLES.SUPER_ADMIN,
  USER_ROLES.SUB_ADMIN,
  USER_ROLES.ACCOUNTS_USER,
]

// Helper function to filter roles based on logged-in user
const getFilteredRoles = (isSuperAdmin, isCompanyAdmin, isAdminManager, isSubAdmin) => {
  if (isSuperAdmin) {
    return role.filter((r) => r !== USER_ROLES.TECHNICIAN)
  } else if (isSubAdmin) {
    // Every company role, inside the companies assigned to the Sub Admin.
    return role.filter(
      (r) =>
        !SUPER_ADMIN_ONLY_ROLES.includes(r) &&
        r !== USER_ROLES.SUPER_ADMIN_UNICORN &&
        r !== USER_ROLES.ADMIN_MANAGER_UNICORN
    )
  } else if (isCompanyAdmin) {
    // Accounts User sees every company, so only Super Admin can assign it.
    return role.filter(
      (r) =>
        r === USER_ROLES.ADMIN_MANAGER ||
        r === USER_ROLES.MANAGER ||
        r === USER_ROLES.STORE_ADMIN ||
        r === USER_ROLES.TECHNICIAN ||
        r === USER_ROLES.SALE_USER
    )
  } else if (isAdminManager) {
    return role.filter(
      (r) => r === USER_ROLES.TECHNICIAN || r === USER_ROLES.SALE_USER
    )
  }
  return []
}

const getSelectedStoresDisplay = (formData, stores) => {
  const selectedCount = (formData.assignedStores || []).length
  if (selectedCount === 0) {
    return 'Select Stores'
  }
  if (selectedCount === 1) {
    const store = stores.find((s) => s._id === formData.assignedStores[0])
    return store ? `${store.storeName} - ${store.region}` : 'Select Stores'
  }
  return `${selectedCount} stores selected`
}

const BasicFields = ({ formData, handleChange, showUserPassword, setShowUserPassword, setPasswordFocus, isValid, errMsg }) => (
  <>
    <label className='flex flex-col w-full sm:w-[70%] gap-2'>
      <span className='font-medium text-base sm:text-xl'>First name*</span>
      <input
        name='firstName'
        id='firstName'
        placeholder='Enter first name'
        value={formData.firstName}
        onChange={handleChange}
        className='border-2 px-2 py-2 rounded-lg outline-none'
        type='text'
        required
      />
    </label>
    <label className='flex flex-col w-full sm:w-[70%] gap-2'>
      <span className='font-medium text-base sm:text-xl'>Last name</span>
      <input
        name='lastName'
        id='lastName'
        placeholder='Enter last name'
        value={formData.lastName}
        onChange={handleChange}
        className='border-2 px-2 py-2 rounded-lg outline-none'
        type='text'
      />
    </label>
    <label className='flex flex-col w-full sm:w-[70%] gap-2'>
      <span className='font-medium text-base sm:text-xl'>Email*</span>
      <input
        name='email'
        id='email'
        minLength={6}
        placeholder='Enter your email address'
        value={formData.email || ''}
        onChange={handleChange}
        className='border-2 px-2 py-2 rounded-lg  outline-none '
        type='email'
        autoComplete='off'
        required
      />
    </label>
    <div>
      <label className='font-medium text-base sm:text-xl' htmlFor='password'>
        Password*
      </label>
      <div className='flex flex-col relative input w-full sm:w-[70%] gap-2'>
        <input
          name='password'
          id='password'
          minLength={8}
          maxLength={20}
          placeholder='Enter new password (min. 8 characters)'
          value={formData.password || ''}
          onChange={handleChange}
          onFocus={() => setPasswordFocus(true)}
          onBlur={() => setPasswordFocus(false)}
          className='border-2 px-2 py-2 rounded-lg  outline-none '
          type={showUserPassword ? 'text' : 'password'}
          autoComplete='off'
          required
        />
        <span
          onClick={() => setShowUserPassword(!showUserPassword)}
          className='absolute transform -translate-y-1/2 cursor-pointer right-2 top-6'
        >
          {!showUserPassword ? <IoEyeOffSharp /> : <IoEye />}
        </span>
      </div>
      {formData.password && (
        <p
          className={`${
            isValid ? 'text-primary' : 'text-red-600'
          } text-sm mt-1`}
        >
          {errMsg}
        </p>
      )}
    </div>
    <label className='flex flex-col w-full sm:w-[70%] gap-2 '>
      <span className='font-medium text-base sm:text-xl'>Mobile Number*</span>
      <input
        name='phoneNumber'
        id='phoneNumber'
        minLength={10}
        placeholder='Enter 10-digit mobile number'
        value={formData.phoneNumber}
        onChange={handleChange}
        className='border-2 px-2 py-2 rounded-lg  outline-none'
        maxLength={10}
        type='tel'
        required
      />
    </label>
  </>
)

// Sub Admin: Super Admin ticks one or more companies.
export const CompanyChecklist = ({ formData, companies, setFormData }) => {
  const picked = formData.assignedCompanies || []
  const toggle = (id) =>
    setFormData({
      ...formData,
      assignedCompanies: picked.includes(id)
        ? picked.filter((item) => item !== id)
        : [...picked, id],
    })
  return (
    <div className='flex flex-col w-full sm:w-[70%] gap-2'>
      <span className='font-medium text-base sm:text-xl'>Companies*</span>
      <span className='text-sm text-gray-600'>
        The Sub Admin sees and manages only the companies ticked here.
      </span>
      <div className='max-h-60 overflow-y-auto rounded-lg border-2 bg-white'>
        {companies.length === 0 ? (
          <div className='p-3 text-gray-500'>No companies found</div>
        ) : (
          companies.map((company) => (
            <label
              key={company._id}
              className='flex cursor-pointer items-center gap-2 p-2 hover:bg-gray-100'
            >
              <input
                type='checkbox'
                checked={picked.includes(company._id)}
                onChange={() => toggle(company._id)}
                className='h-4 w-4 cursor-pointer accent-primary'
              />
              <span className='text-base'>
                {company.name}
                {company.companyCode ? ` (${company.companyCode})` : ''}
              </span>
            </label>
          ))
        )}
      </div>
      <span className='text-sm text-gray-600'>
        {picked.length} {picked.length === 1 ? 'company' : 'companies'} selected
      </span>
    </div>
  )
}

const CompanyAndRoleFields = ({
  formData,
  handleChange,
  companies,
  isSuperAdmin,
  isSubAdmin,
  filteredRoles,
  setFormData,
}) => (
  <>
    {(isSuperAdmin || isSubAdmin) && formData.role !== USER_ROLES.SUB_ADMIN && (
      <label className='flex flex-col w-full sm:w-[70%] gap-2'>
        <span className='font-medium text-base sm:text-xl'>Company*</span>
        <select
          id='companyId'
          name='companyId'
          value={formData.companyId}
          className='outline-none text-base border-2 px-2 py-2 rounded-lg'
          onChange={handleChange}
          required
        >
          <option value=''>Select Company</option>
          {companies.map((company) => (
            <option key={company._id} value={company._id}>
              {company.name} ({company.companyCode})
            </option>
          ))}
        </select>
      </label>
    )}
    <label className='flex flex-col w-full sm:w-[70%] gap-2'>
      <span className='font-medium text-base sm:text-xl'>Role*</span>
      <select
        id='role'
        name='role'
        value={formData.role}
        className='outline-none text-base border-2 px-2 py-2 rounded-lg'
        onChange={handleChange}
        required
      >
        <option value=''>None</option>
        {filteredRoles.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </label>
    {isSuperAdmin && formData.role === USER_ROLES.SUB_ADMIN && (
      <CompanyChecklist formData={formData} companies={companies} setFormData={setFormData} />
    )}
  </>
)

const MultiStoreDropdown = ({ formData, stores, showStoreDropdown, setShowStoreDropdown, handleStoreToggle, dropdownRef }) => (
  <div className='flex flex-col w-full sm:w-[70%] gap-2' ref={dropdownRef}>
    <span className='font-medium text-base sm:text-xl'>Store Name*</span>
    <div className='relative'>
      <div
        onClick={() => setShowStoreDropdown(!showStoreDropdown)}
        className='outline-none text-base border-2 p-2 rounded-lg cursor-pointer flex justify-between items-center bg-white'
      >
        <span className='truncate'>
          {getSelectedStoresDisplay(formData, stores)}
        </span>
        <FaAngleDown
          className={`transition-transform ${showStoreDropdown ? 'rotate-180' : ''}`}
          size={17}
        />
      </div>
      {showStoreDropdown && (
        <div className='absolute z-10 w-full mt-1 bg-white border-2 rounded-lg shadow-lg max-h-60 overflow-y-auto'>
          {stores.length === 0 ? (
            <div className='p-3 text-gray-500'>
              {formData.companyId
                ? 'No stores available for this company'
                : 'Please select a company first'}
            </div>
          ) : (
            stores.map((store) => (
              <label
                key={store._id}
                className='p-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2'
              >
                <input
                  type='checkbox'
                  checked={(formData.assignedStores || []).includes(store._id)}
                  onChange={() => handleStoreToggle(store._id)}
                  className='w-4 h-4 cursor-pointer'
                />
                <span className='text-base'>
                  {store.storeName} - {store.region}
                </span>
              </label>
            ))
          )}
        </div>
      )}
    </div>
    {(formData.assignedStores || []).length === 0 && (
      <input
        type='text'
        className='opacity-0 absolute w-0 h-0'
        required
        value={(formData.assignedStores || []).length > 0 ? 'valid' : ''}
        onChange={() => {}}
        tabIndex={-1}
      />
    )}
  </div>
)

const SingleStoreSelect = ({ formData, stores, handleChange }) => (
  <label className='flex flex-col w-full sm:w-[70%] gap-2'>
    <span className='font-medium text-base sm:text-xl'>Store Name*</span>
    <select
      name='storeId'
      id='storeId'
      value={formData.storeId}
      className='outline-none text-base border-2 p-2 rounded-lg'
      onChange={handleChange}
      required
    >
      <option value=''>Select Store</option>
      {stores.length === 0 ? (
        <option value='' disabled>
          {formData.companyId
            ? 'No stores available for this company'
            : 'Please select a company first'}
        </option>
      ) : (
        stores.map((store) => (
          <option key={store._id} value={store._id}>
            {store.storeName} - {store.region}
          </option>
        ))
      )}
    </select>
  </label>
)

const shouldShowMultiStore = (userRole, formDataRole) =>
  userRole && (
    formDataRole === USER_ROLES.ADMIN_MANAGER ||
    formDataRole === USER_ROLES.MANAGER ||
    formDataRole === USER_ROLES.TECHNICIAN
  )

const shouldShowSingleStore = (userRole, formDataRole) =>
  userRole &&
  formDataRole &&
  formDataRole !== USER_ROLES.ADMIN_MANAGER &&
  formDataRole !== USER_ROLES.MANAGER &&
  formDataRole !== USER_ROLES.TECHNICIAN &&
  formDataRole !== USER_ROLES.SUPER_ADMIN &&
  formDataRole !== USER_ROLES.SUB_ADMIN &&
  formDataRole !== USER_ROLES.COMPANY_ADMIN &&
  formDataRole !== USER_ROLES.ACCOUNTS_USER

const StoreSelectionFields = ({
  formData,
  handleChange,
  stores,
  isSuperAdmin,
  isSubAdmin,
  isCompanyAdmin,
  isAdminManager,
  showStoreDropdown,
  setShowStoreDropdown,
  handleStoreToggle,
  dropdownRef,
}) => {
  const hasStorePermission = isSuperAdmin || isSubAdmin || isCompanyAdmin || isAdminManager

  if (!hasStorePermission) {
    return null
  }

  if (shouldShowMultiStore(hasStorePermission, formData.role)) {
    return (
      <MultiStoreDropdown
        formData={formData}
        stores={stores}
        showStoreDropdown={showStoreDropdown}
        setShowStoreDropdown={setShowStoreDropdown}
        handleStoreToggle={handleStoreToggle}
        dropdownRef={dropdownRef}
      />
    )
  }

  if (shouldShowSingleStore(hasStorePermission, formData.role)) {
    return <SingleStoreSelect formData={formData} stores={stores} handleChange={handleChange} />
  }

  return null
}

const UserForm = ({
  formData,
  submitHandler,
  handleChange,
  storeData,
  isSuperAdmin,
  isSubAdmin = false,
  isCompanyAdmin,
  isAdminManager,
  errMsg,
  isValid,
  setPasswordFocus = () => {},
  companies = [],
  stores = [],
  setFormData,
  submitting = false,
}) => {
  const [showUserPassword, setShowUserPassword] = useState(false)
  const [showStoreDropdown, setShowStoreDropdown] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowStoreDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleStoreToggle = (storeId) => {
    const currentStores = formData.assignedStores || []
    const updatedStores = currentStores.includes(storeId)
      ? currentStores.filter((id) => id !== storeId)
      : [...currentStores, storeId]
    setFormData({ ...formData, assignedStores: updatedStores })
  }

  const filteredRoles = getFilteredRoles(isSuperAdmin, isCompanyAdmin, isAdminManager, isSubAdmin)

  return (
    <form
      className='ml-4 sm:ml-6 md:ml-10 flex flex-col gap-4'
      onSubmit={submitHandler}
      autoComplete='off'
    >
      <BasicFields
        formData={formData}
        handleChange={handleChange}
        showUserPassword={showUserPassword}
        setShowUserPassword={setShowUserPassword}
        setPasswordFocus={setPasswordFocus}
        isValid={isValid}
        errMsg={errMsg}
      />
      <CompanyAndRoleFields
        formData={formData}
        handleChange={handleChange}
        companies={companies}
        isSuperAdmin={isSuperAdmin}
        isSubAdmin={isSubAdmin}
        filteredRoles={filteredRoles}
        setFormData={setFormData}
      />
      <StoreSelectionFields
        formData={formData}
        handleChange={handleChange}
        stores={stores}
        isSuperAdmin={isSuperAdmin}
        isSubAdmin={isSubAdmin}
        isCompanyAdmin={isCompanyAdmin}
        isAdminManager={isAdminManager}
        showStoreDropdown={showStoreDropdown}
        setShowStoreDropdown={setShowStoreDropdown}
        handleStoreToggle={handleStoreToggle}
        dropdownRef={dropdownRef}
      />
      <label className='flex flex-col w-full sm:w-[70%] gap-2'>
        <span className='font-medium text-base sm:text-xl'>City</span>
        <input
          name='city'
          id='city'
          placeholder='Enter your city name'
          value={formData.city}
          onChange={handleChange}
          className='border-2 px-2 py-2 rounded-lg  outline-none'
          type='text'
        />
      </label>
      <label className='flex flex-col w-full sm:w-[70%] gap-2'>
        <span className='font-medium text-base sm:text-xl'>Address</span>
        <input
          name='address'
          id='address'
          placeholder='Enter your full address'
          value={formData.address}
          onChange={handleChange}
          className='border-2 px-2 py-2 rounded-lg  outline-none'
          type='text'
        />
      </label>
      <div className='mt-8'>
        <button
          type='submit'
          disabled={submitting}
          aria-busy={submitting}
          className='font-medium text-sm text-white p-3 rounded bg-primary disabled:opacity-60 disabled:cursor-wait'
        >
          {submitting ? 'Submitting…' : 'Submit Form'}
        </button>
      </div>
    </form>
  )
}

export default UserForm
