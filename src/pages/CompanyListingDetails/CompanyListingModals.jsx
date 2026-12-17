import React, { useRef, useState } from 'react'
import axios from 'axios'
import AdminNavbar from '../../components/Admin_Navbar'
import SideMenu from '../../components/SideMenu'
import PriceSheetUploadModal from '../../components/PriceSheetUploadModal'
import EditCompany from '../../components/EditCompany/EditCompany'
import { BeatLoader } from 'react-spinners'
import toast from 'react-hot-toast'
import { AiOutlineFile } from 'react-icons/ai'
import { generateExcelFile } from '../../utils/excelHelper'
import { PRICE_SHEET_HEADERS } from '../../utils/priceSheetSample'
import { USER_ROLES } from '../../constants/roleConstants'
import styles from './CompanyListingDetails.module.css'
import StatusModal from './StatusModal'

const getTextColorClass = (isSuccess) =>
  isSuccess ? 'text-green-500' : 'text-primary'

const handlePriceSheetUpload = (
  file,
  category,
  {
    token,
    selectedCompanyForPricing,
    setUploadPriceModalOpen,
    setIsFileUploading,
    setUploadProgress,
    fetchTableData,
  },
) => {
  setIsFileUploading(true)
  const formData = new FormData()
  formData.append('file', file)
  formData.append('companyId', selectedCompanyForPricing._id)
  formData.append('category', category)

  axios
    .post(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/grades/company/upload`,
      formData,
      {
        headers: { Authorization: token },
        onUploadProgress: (e) =>
          setUploadProgress(Math.round((e.loaded * 100) / e.total)),
      },
    )
    .then(() => {
      toast.success(`Price sheet uploaded successfully`)
      setUploadPriceModalOpen(false)
    })
    .catch((err) => {
      const isTimeout =
        err.code === 'ECONNABORTED' ||
        err.code === 'ETIMEDOUT' ||
        !err.response
      if (isTimeout) {
        toast.success(
          'Price sheet uploaded successfully. It may reflect within a few seconds.',
          { duration: 5000 },
        )
        setUploadPriceModalOpen(false)
      } else {
        toast.error(err.response?.data?.message || 'Upload failed')
      }
    })
    .finally(() => {
      setIsFileUploading(false)
      setUploadProgress(0)
      fetchTableData()
    })
}

const deleteHandler = (
  companyId,
  {
    token,
    searchValue,
    getDataBySearch,
    fetchTableData,
    setErrMsg,
    setSucBox,
    setFailBox,
    setIsTableLoading,
    setConfBox,
  },
) => {
  setIsTableLoading(true)
  setConfBox(false)
  axios
    .delete(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/company/deleteById?id=${companyId}`,
      { headers: { Authorization: token } },
    )
    .then((res) => {
      searchValue ? getDataBySearch() : fetchTableData()
      setErrMsg(`Successfully deleted company`)
      setSucBox(true)
    })
    .catch(() => {
      setErrMsg('Failed to delete company')
      setFailBox(true)
    })
    .finally(() => setIsTableLoading(false))
}

const CompanyListingModals = ({
  editBoxOpen,
  setEditBoxOpen,
  companyEditData,
  setEditSuccess,
  isTableLoading,
  setIsTableLoading,
  sucBox,
  errMsg,
  failBox,
  setSucBox,
  setFailBox,
  confBox,
  selectedCompany,
  setConfBox,
  viewDocsModalOpen,
  companyDocsData,
  setViewDocsModalOpen,
  searchValue,
  fetchTableData,
  getDataBySearch,
  setErrMsg,
  uploadPriceModalOpen,
  setUploadPriceModalOpen,
  selectedCompanyForPricing,
  categories,
}) => {
  const token = sessionStorage.getItem('authToken')
  const [sideMenu, setsideMenu] = useState(false)
  const [isFileUploading, setIsFileUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isSampleDownloading, setIsSampleDownloading] = useState(false)
  const sampleDownloadInFlightRef = useRef(false)
  // The filled price sheet is for Super Admin only; others get the blank one.
  const isSuperAdmin =
    JSON.parse(sessionStorage.getItem('profile') || 'null')?.role ===
    USER_ROLES.SUPER_ADMIN

  const handleSampleDownload = async (category) => {
    if (
      !selectedCompanyForPricing?._id ||
      !category ||
      sampleDownloadInFlightRef.current
    ) {
      return
    }

    sampleDownloadInFlightRef.current = true
    setIsSampleDownloading(true)
    const toastId = toast.loading('Downloading price sheet...')
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/grades/company/${selectedCompanyForPricing._id}/price-sheet`,
        {
          headers: {
            Authorization: token,
          },
          params: { category, _t: Date.now() },
        },
      )
      const rows = Array.isArray(response.data?.data) ? response.data.data : []
      const safeFileNamePart = (value) =>
        String(value || '')
          .replace(/[<>:"/\\|?*]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      const matchedCategory = categories?.find(
        (cat) => cat?.categoryCode === category,
      )
      const companyLabel = safeFileNamePart(selectedCompanyForPricing?.name)
      const categoryLabel = safeFileNamePart(
        matchedCategory?.categoryName || category,
      )
      const fileName = `${companyLabel || 'Company'} - ${
        categoryLabel || 'Category'
      } - Price Sheet - ${new Date().toISOString().split('T')[0]}`

      generateExcelFile(rows, fileName, PRICE_SHEET_HEADERS)

      if (rows.length === 0) {
        toast('No models found for this category. Blank template downloaded.', {
          id: toastId,
        })
      } else {
        toast.success('Price sheet downloaded successfully', { id: toastId })
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to download price sheet',
        { id: toastId },
      )
    } finally {
      sampleDownloadInFlightRef.current = false
      setIsSampleDownloading(false)
    }
  }

  const priceSheetUploadDeps = {
    token,
    selectedCompanyForPricing,
    setUploadPriceModalOpen,
    setIsFileUploading,
    setUploadProgress,
    fetchTableData,
  }

  const deleteDeps = {
    token,
    searchValue,
    getDataBySearch,
    fetchTableData,
    setErrMsg,
    setSucBox,
    setFailBox,
    setIsTableLoading,
    setConfBox,
  }

  const handleCloseUploadModal = () => {
    setUploadPriceModalOpen(false)
  }

  return (
    <React.Fragment>
      {editBoxOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50'>
          <div className='bg-white rounded-xl shadow-2xl max-w-[900px] w-[95%] max-h-[90vh] overflow-y-auto'>
            <EditCompany
              companyData={companyEditData}
              setEditBoxOpen={setEditBoxOpen}
              setEditSuccess={setEditSuccess}
            />
          </div>
        </div>
      )}
      {isTableLoading && (
        <div className='fixed top-0 left-0 z-49 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
          <BeatLoader
            color='var(--primary-color)'
            loading={isTableLoading}
            size={15}
          />
        </div>
      )}
      <div className='navbar'>
        <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
        <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />
      </div>
      <StatusModal
        open={sucBox}
        type='success'
        title='Success!'
        message={errMsg}
        onClose={() => setSucBox(false)}
      />

      <StatusModal
        open={failBox}
        type='error'
        title='Error!'
        message={errMsg}
        onClose={() => setFailBox(false)}
      />

      {confBox && (
        <div className='fixed top-0 left-0 z-50 flex items-center justify-center w-full h-full bg-black bg-opacity-50'>
          <div className={`${styles.err_mod_box} ${getTextColorClass(sucBox)}`}>
            <h6 className={`${getTextColorClass(sucBox)}`}>Confirmation!</h6>
            <p className='text-slate-500'>
              {`Do you want to delete company ${selectedCompany.name} ?`}
            </p>
            <div className='flex flex-row gap-2'>
              <button
                onClick={() => deleteHandler(selectedCompany?._id, deleteDeps)}
                className={'bg-primary text-white'}
              >
                Okay
              </button>
              <button
                onClick={() => {
                  setConfBox(false)
                  setIsTableLoading(false)
                }}
                className='bg-white text-primary'
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {viewDocsModalOpen && (
        <div className='fixed mx-2 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-full flex items-center justify-center z-50'>
          <div className='absolute top-0 left-0 w-full h-full bg-gray-800 opacity-50'></div>
          <div className='bg-white border border-gray-300 p-6 w-96 max-w-[90%] mx-auto rounded-md z-10'>
            <p className='mb-4 text-lg font-semibold'>Documents</p>
            <div className=' flex gap-4 m-2'>
              {companyDocsData?.attachedDocuments?.map((document, index) => (
                <div key={index} className=''>
                  <a
                    href={document.fileUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <p className='text-xs font-medium'> Document {index + 1}</p>
                    <div className='flex flex-col items-center'>
                      <AiOutlineFile size={60} />
                    </div>
                  </a>
                </div>
              ))}
            </div>
            <button
              onClick={() => setViewDocsModalOpen(false)}
              className='border border-primary text-primary px-4 py-2 rounded'
            >
              Close
            </button>
          </div>
        </div>
      )}
      <PriceSheetUploadModal
        isOpen={uploadPriceModalOpen}
        onClose={handleCloseUploadModal}
        onSubmit={(file, category) =>
          handlePriceSheetUpload(file, category, priceSheetUploadDeps)
        }
        onDownloadSample={isSuperAdmin ? handleSampleDownload : undefined}
        isSampleDownloading={isSampleDownloading}
        categories={categories}
        title='Company Price Sheet Upload'
        description={`Upload price sheet for ${selectedCompanyForPricing?.name}. Download the sample template to ensure your data is in the correct format.`}
        isUploading={isFileUploading}
        uploadProgress={uploadProgress}
      />
    </React.Fragment>
  )
}

export default CompanyListingModals
