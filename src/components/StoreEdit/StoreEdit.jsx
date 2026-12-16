import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import { BeatLoader } from 'react-spinners'
import axios from 'axios'
import { IoClose } from 'react-icons/io5'
import { ConfirmChangesModal } from '../ChangeAudit/ChangeAudit'
import PayoutLimitSettings from '../PayoutLimit/PayoutLimitSettings'
import { describeLimitChanges, draftError, draftToBody, toDraft } from '../PayoutLimit/payoutLimitHelpers'
import {
  apiErrorMessage,
  describeChanges,
  todayInIndia,
} from '../ChangeAudit/changeAuditHelpers'

// Only Super Admin / Sub Admin may move a store to another company.
const COMPANY_MOVERS = ['Super Admin', 'Sub Admin']

const FORM_FIELDS = [
  {
    label: 'Store Name',
    name: 'storeName',
    type: 'text',
    disabled: false,
  },
  {
    label: 'Unique Id',
    name: 'uniqueId',
    type: 'text',
    disabled: true,
  },
  { label: 'Email', name: 'email', type: 'email', disabled: false },
  {
    label: 'Contact Number',
    name: 'contactNumber',
    type: 'number',
    disabled: false,
  },
  {
    label: 'Region',
    name: 'region',
    type: 'text',
    disabled: false,
  },
  {
    label: 'Adddress',
    name: 'address',
    type: 'text',
    disabled: false,
  },
]

const validateFormData = (formData, setResponse, setIsTableLoaded) => {
  if (formData.email.length <= 5) {
    setResponse('Email size is too small, must be more than 5')
    setIsTableLoaded(false)
    return false
  }

  if (formData.contactNumber.length <= 5) {
    setResponse('Phone number is invalid, size must be more than 5')
    setIsTableLoaded(false)
    return false
  }

  return true
}

const CompanyDropdown = ({ companies, formData, setFormData, disabled }) => (
  <div className='flex flex-col gap-2 w-full md:w-[70%]'>
    <label className='font-medium text-base md:text-xl'>Company*</label>
    <select
      name='companyId'
      disabled={disabled}
      title={disabled ? 'Only Super Admin or Sub Admin can move a store to another company' : undefined}
      value={formData?.companyId?._id || ''}
      onChange={(e) => {
        const selectedCompany = companies.find((c) => c._id === e.target.value)
        setFormData({
          ...formData,
          companyId: {
            _id: selectedCompany._id,
            name: selectedCompany.companyName,
            companyCode: selectedCompany.companyCode,
          },
        })
      }}
      required
      className={`border-2 px-3 py-2 rounded-lg outline-none ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
    >
      <option value=''>Select a company</option>
      {companies.map((company) => (
        <option key={company._id} value={company._id}>
          {company.name}
        </option>
      ))}
    </select>
  </div>
)

const FormField = ({ label, name, type, disabled, value, onChange }) => (
  <div className='flex flex-col gap-2 w-full md:w-[70%]'>
    <label className='font-medium text-base md:text-xl'>{label}*</label>
    <input
      id={name}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      required
      disabled={disabled}
      className={`border-2 px-3 py-2 rounded-lg outline-none ${
        disabled ? 'bg-gray-100 cursor-not-allowed' : ''
      }`}
    />
  </div>
)

const PayoutSettingsSection = ({ settings, onChange }) => {
  const update = (key, value) => onChange({ ...settings, [key]: value })
  return (
    <div className='w-full md:w-[70%] mt-4 border-t pt-5 space-y-4'>
      <h3 className='font-semibold text-xl'>Customer Payout</h3>
      <label className='flex items-center gap-3'>
        <input
          id='edit-store-payout-enabled'
          type='checkbox'
          className='h-5 w-5 cursor-pointer accent-[var(--primary-color)]'
          checked={Boolean(settings.enabled)}
          onChange={(event) => update('enabled', event.target.checked)}
        />
        Enable payout configuration
      </label>
      <div className='flex flex-col gap-2'>
        <label className='font-medium'>Payment mode</label>
        <select
          className='border-2 px-3 py-2 rounded-lg'
          value={settings.mode}
          onChange={(event) => update('mode', event.target.value)}
        >
          <option value='MANUAL'>Manual payment</option>
          <option value='HSBC_UPI'>HSBC UPI payout</option>
          <option value='HSBC_IMPS'>HSBC IMPS (bank transfer)</option>
          <option value='HSBC_NEFT'>HSBC NEFT (bank transfer)</option>
        </select>
      </div>
      <label className='flex items-center gap-3'>
        <input
          id='edit-store-payout-approval-enabled'
          type='checkbox'
          className='h-5 w-5 cursor-pointer accent-[var(--primary-color)]'
          checked={Boolean(settings.approvalEnabled)}
          onChange={(event) => update('approvalEnabled', event.target.checked)}
        />
        Require approval above configured amount
      </label>
      <div className='flex flex-col gap-2'>
        <label className='font-medium'>Store payout ceiling (₹)</label>
        <input
          className='border-2 px-3 py-2 rounded-lg'
          type='number'
          min='0'
          step='0.01'
          value={settings.payoutCeiling}
          onChange={(event) => update('payoutCeiling', event.target.value)}
        />
        <p className='text-sm text-gray-500'>
          Use 0 for no ceiling. Payouts above a configured ceiling are
          blocked before the customer link is created.
        </p>
      </div>
      <div className='flex flex-col gap-2'>
        <label className='font-medium'>Approval amount (₹)</label>
        <input
          className='border-2 px-3 py-2 rounded-lg'
          type='number'
          min='0'
          step='0.01'
          value={settings.approvalThreshold}
          onChange={(event) => update('approvalThreshold', event.target.value)}
        />
        <p className='text-sm text-gray-500'>
          Use 0 to require approval for every HSBC payout.
        </p>
      </div>
      <div className='flex flex-col gap-2'>
        <label className='font-medium'>
          Customer link expiry (minutes)
        </label>
        <input
          className='border-2 px-3 py-2 rounded-lg'
          type='number'
          min='5'
          max='1440'
          value={settings.customerLinkExpiryMinutes}
          onChange={(event) => update('customerLinkExpiryMinutes', event.target.value)}
        />
      </div>
    </div>
  )
}

// Form values as first shown: the store, with default payout settings.
const initialStoreForm = (storeData) => ({
  ...storeData,
  payoutSettings: {
    enabled: false,
    mode: 'MANUAL',
    approvalEnabled: false,
    approvalThreshold: 0,
    payoutCeiling: 0,
    customerLinkExpiryMinutes: 30,
    ...storeData?.payoutSettings,
  },
})

// The store update sent to the server (numbers as numbers).
const storeUpdateData = (formData) => ({
  id: formData._id,
  storeName: formData.storeName,
  uniqueId: formData.uniqueId,
  email: formData.email,
  contactNumber: formData.contactNumber,
  region: formData.region,
  address: formData.address,
  companyId: formData?.companyId?._id,
  payoutSettings: {
    ...formData.payoutSettings,
    approvalThreshold: Number(
      formData.payoutSettings.approvalThreshold || 0
    ),
    payoutCeiling: Number(
      formData.payoutSettings.payoutCeiling || 0
    ),
    customerLinkExpiryMinutes: Number(
      formData.payoutSettings.customerLinkExpiryMinutes || 30
    ),
  },
})

// Fields shown in the "confirm changes" list.
const storeChangeFields = (companyName) => [
  ['companyId', 'Company', companyName],
  ['storeName', 'Store name'],
  ['email', 'Email'],
  ['contactNumber', 'Contact number'],
  ['region', 'Region'],
  ['address', 'Address'],
]

// The payout limit failed to save (the store details may have saved).
const limitSaveError = (storeChanged, error) => {
  const prefix = storeChanged ? 'Store details saved, but the payout limit was not: ' : ''
  return `${prefix}${apiErrorMessage(error, 'Failed to save the payout limit')}`
}

// Full-screen spinner while saving.
const LoadingOverlay = () => (
  <div className='fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
    <BeatLoader color='var(--primary-color)' loading size={15} />
  </div>
)

const StoreEditHeader = ({ onClose }) => (
  <>
    {/* Close Icon */}
    <IoClose
      size={30}
      className='absolute top-4 right-4 text-primary transition hover:rotate-[360deg] duration-500 cursor-pointer'
      onClick={onClose}
    />
  </>
)

StoreEditHeader.propTypes = { onClose: PropTypes.func.isRequired }

const StoreEditHeading = () => (
  <div className='mb-6 border-b-2 pb-2'>
    <p className='text-3xl md:text-4xl font-bold'>
      Update Store Details
    </p>
    <p className='text-base md:text-lg'>
      All fields marked with * are required
    </p>
  </div>
)

const SubmitRow = ({ response }) => (
  <div className='mt-8 flex flex-row flex-wrap items-center gap-4'>
    <button
      type='submit'
      className='font-medium text-sm text-white px-4 py-2 rounded bg-primary'
    >
      Update Details
    </button>
    <p className='text-primary'>{response}</p>
  </div>
)

SubmitRow.propTypes = { response: PropTypes.string }

const StoreEdit = ({ storeData, setEditBoxOpen, setEditSuccess }) => {
  const [isTableLoaded, setIsTableLoaded] = useState(false)
  const [formData, setFormData] = useState(initialStoreForm(storeData))
  const [response, setResponse] = useState('')
  const [companies, setCompanies] = useState([])
  const [pending, setPending] = useState(null)
  // Payout settings as first shown (defaults filled in), to spot a real change.
  const [initialPayout] = useState(() => JSON.stringify(formData.payoutSettings))
  // HSBC payout limit (separate settings; Super Admin edits them).
  const [limitView, setLimitView] = useState(null)
  const [limitDraft, setLimitDraft] = useState(null)
  const onLimitLoaded = (view) => {
    setLimitView(view)
    setLimitDraft(toDraft(view))
  }
  const profile = JSON.parse(sessionStorage.getItem('profile') || '{}')
  const canMoveCompany = COMPANY_MOVERS.includes(profile?.role)

  useEffect(() => {
    const fetchCompanies = async () => {
      const token = sessionStorage.getItem('authToken')
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/company/findAll`,
          { headers: { Authorization: token } }
        )
        setCompanies(res.data.result || [])
      } catch (error) {
        console.log('Error fetching companies:', error)
      }
    }
    fetchCompanies()
  }, [])

  const closeHandler = () => {
    setEditBoxOpen(false)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const newValue = type === 'checkbox' ? checked : value

    setFormData({
      ...formData,
      [name]: newValue,
    })
  }

  const companyName = (id) =>
    companies.find((company) => company._id === id)?.name || id

  // Step 1: check the form, then show what will change. Store configuration
  // needs no reason: the change log records who changed what and when.
  const submitHandler = (event) => {
    event.preventDefault()
    if (!validateFormData(formData, setResponse, setIsTableLoaded)) {
      return
    }
    const data = storeUpdateData(formData)

    const before = { ...storeData, companyId: storeData?.companyId?._id }
    const changes = describeChanges(before, data, storeChangeFields(companyName))
    if (initialPayout !== JSON.stringify(formData.payoutSettings)) {
      changes.push({ field: 'payoutSettings', label: 'Customer payout settings', from: 'previous', to: 'updated' })
    }
    const storeChangeCount = changes.length
    if (limitView?.canSet && limitDraft) {
      const limitChanges = describeLimitChanges(toDraft(limitView), limitDraft)
      if (limitChanges.length) {
        const limitProblem = draftError(limitDraft)
        if (limitProblem) {
          setResponse(limitProblem)
          return
        }
        changes.push(...limitChanges)
      }
    }
    if (!changes.length) {
      setResponse('No changes to save')
      return
    }
    setResponse('')
    setPending({ data, changes, storeChanged: storeChangeCount > 0 })
  }

  const pendingIsMove = Boolean(pending?.changes.some((change) => change.field === 'companyId'))

  // Step 2: confirmed, save.
  const saveConfirmed = async () => {
    const { data, changes, storeChanged } = pending
    const limitChanged = changes.some((change) => change.field.startsWith('payoutLimit.'))
    setPending(null)
    setIsTableLoaded(true)
    const token = sessionStorage.getItem('authToken')
    const meta = { effectiveDate: todayInIndia() }
    let message = ''
    try {
      if (storeChanged) {
        const response1 = await axios.put(
          `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/store/edit`,
          { ...data, ...meta, confirmed: true },
          { headers: { Authorization: token, 'Content-Type': 'application/json' } }
        )
        message = response1.data.message || response1.data.msg
      }
    } catch (error) {
      setIsTableLoaded(false)
      setResponse(apiErrorMessage(error, 'Failed to update data'))
      return
    }
    if (limitChanged) {
      try {
        // Only the limit is sent, so the store's payout settings stay as they are.
        const limitResponse = await axios.put(
          `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/stores/${storeData._id}`,
          { payoutLimit: draftToBody(limitDraft), ...meta },
          { headers: { Authorization: token, 'Content-Type': 'application/json' } }
        )
        const savedLimit = limitResponse.data?.data?.payoutLimit
        if (savedLimit) {
          onLimitLoaded(savedLimit)
        }
        message = [message, 'Payout limit saved'].filter(Boolean).join('. ')
      } catch (error) {
        setIsTableLoaded(false)
        setResponse(limitSaveError(storeChanged, error))
        return
      }
    }
    setIsTableLoaded(false)
    setResponse(message)
    setEditSuccess(true)
  }

  return (
    <div className='min-h-screen pb-8 bg-[#F5F4F9]'>
      <ConfirmChangesModal
        open={Boolean(pending)}
        title={pendingIsMove ? 'Confirm moving this store' : 'Confirm store changes'}
        changes={pending ? pending.changes : []}
        warning={
          pendingIsMove
            ? 'The store moves to the new company. This is allowed only for a store with no users or leads.'
            : undefined
        }
        onConfirm={saveConfirmed}
        onCancel={() => setPending(null)}
      />
      {isTableLoaded && <LoadingOverlay />}

      <div
        style={{
          boxShadow:
            'rgba(0, 0, 0, 0.3) 0px 0px 10px, rgba(0, 0, 0, 0.1) 0px 5px 12px',
        }}
        className='bg-white w-full max-w-[900px] mx-auto mt-4 py-8 flex flex-col items-center px-4 md:px-10 relative'
      >
        <StoreEditHeader onClose={closeHandler} />

        <div className='flex flex-col w-full'>
          <StoreEditHeading />

          {/* Form */}
          <form className='flex flex-col gap-4' onSubmit={submitHandler}>
            <CompanyDropdown
              companies={companies}
              formData={formData}
              setFormData={setFormData}
              disabled={!canMoveCompany}
            />

            {FORM_FIELDS.map(({ label, name, type, disabled }) => (
              <FormField
                key={name}
                label={label}
                name={name}
                type={type}
                disabled={disabled}
                value={formData[name]}
                onChange={handleChange}
              />
            ))}

            <PayoutSettingsSection
              settings={formData.payoutSettings}
              onChange={(next) =>
                setFormData((currentFormData) => ({
                  ...currentFormData,
                  payoutSettings: next,
                }))
              }
            />

            <PayoutLimitSettings
              storeId={storeData?._id}
              draft={limitDraft}
              onDraftChange={setLimitDraft}
              onLoaded={onLimitLoaded}
            />

            <SubmitRow response={response} />
          </form>
        </div>
      </div>
    </div>
  )
}

export default StoreEdit
