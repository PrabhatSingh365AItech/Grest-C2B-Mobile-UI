import React, { useEffect, useState } from 'react'
import { FaFilePdf } from 'react-icons/fa'
import ReactDOMServer from 'react-dom/server'
import html2pdf from 'html2pdf.js'
import CustomerImageDetails from '../CustomerImageDetails'
import CustomerFormDetails from '../CustomerFormDetails'
import PurchaseReceipt from '../PurchaseReceipt'
import { fetchSignatureAsBase64 } from '../../utils/fetchSignatureAsBase64'
import SecureField from '../SecureField'
import DataCard, { CardField } from '../DataCard/DataCard'

const getUserName = (val) => {
  if (val?.userId?.firstName) {
    return `${val?.userId?.firstName} ${
      val.userId.lastName ? val?.userId?.lastName : ''
    }`
  } else {
    return val?.userId?.name
  }
}

const getStorage = (val) => {
  if (val?.modelId?.type === 'CTG1') {
    return `${
      val?.storage && val?.ram ? `${val?.ram}/${val?.storage}` : val?.storage
    }`
  } else {
    return '-'
  }
}

const generatePDF = (printElement) => {
  html2pdf()
    .set({
      margin: 10,
      filename: 'purchase_receipt.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] },
    })
    .from(printElement)
    .save()
}

const TableHeader = () => (
  <thead className='bg-primary text-white'>
    <tr className='align-top'>
      <th className='p-2 text-sm md:p-3 md:text-base'>Date</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Company Name</th>
      <th className='p-2 min-w-[140px] text-sm md:p-3 md:text-base'>
        Purchase Grade
      </th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Username</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Category</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Product Name</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Variant</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Price</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Negotiation Amt</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Coupon Amt</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Bonus Amt</th>
      <th className='p-2 text-sm md:p-3 md:text-base min-w-[160px]'>
        Final Price Offered to Customer
      </th>
      <th className='p-2 text-sm md:p-3 md:text-base'>IMEI No.</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Unique Id</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Reason</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Customer Name</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Customer Mobile</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Customer Email</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>More Details</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Images</th>
      <th className='p-2 text-sm md:p-3 md:text-base'>Reciept</th>
    </tr>
  </thead>
)

const TableRow = ({
  val,
  index,
  userRole,
  onDetailsClick,
  onImageClick,
  onPDFClick,
}) => (
  <tr className={index % 2 === 0 ? 'bg-gray-200' : ''}>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {new Date(val?.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })}
    </td>
    <td className='p-2 min-w-[150px] text-sm text-center md:p-3 md:text-base'>
      {val?.companyInfo?.name || 'N/A'}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <span className='p-2 text-sm text-center md:p-3 md:text-base'>
        {val?.gradeId?.grade || val.grade || 'N/A'}
      </span>
    </td>
    <td className='p-2 min-w-[140px] text-sm text-center md:p-3 md:text-base'>
      {getUserName(val)}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {val?.categoryInfo?.categoryName}
    </td>
    <td className='p-2 min-w-[200px] text-sm text-center md:p-3 md:text-base'>
      {val?.modelId?.name}
    </td>
    <td className='p-2 min-w-[150px] text-sm text-center md:p-3 md:text-base'>
      {getStorage(val)}
    </td>
    <td className='p-2 min-w-[150px] text-sm text-center md:p-3 md:text-base'>
      {val?.actualPrice}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {val?.negotiatedAmount ?? 0}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {val?.couponDiscount ?? 0}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {val?.slabApplied ? val?.slabBonusAmount : 0}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {val?.finalPrice}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {userRole === 'Company Admin' ? (
        val?.documentId?.IMEI
      ) : (
        <SecureField value={val?.documentId?.IMEI} type='imei' />
      )}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      {val?.uniqueCode}
    </td>
    <td className='p-2 text-sm min-w-[140px] text-center md:p-3 md:text-base'>
      {val?.reason || 'N/A'}
    </td>
    <td className='p-2 text-sm min-w-[150px] text-center md:p-3 md:text-base'>
      {val?.name}
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base min-w-[160px]'>
      <SecureField value={val?.phoneNumber} type='phone' />
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <SecureField value={val?.emailId} type='email' />
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <p onClick={() => onDetailsClick(val)} className='cursor-pointer '>
        Details
      </p>
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <p onClick={() => onImageClick(index)} className='cursor-pointer'>
        Click to open
      </p>
    </td>
    <td className='p-2 text-sm text-center md:p-3 md:text-base'>
      <FaFilePdf
        size={32}
        color='red'
        onClick={() => onPDFClick(index)}
        className='cursor-pointer'
      />
    </td>
  </tr>
)

const LeadCard = ({
  val,
  index,
  userRole,
  onDetailsClick,
  onImageClick,
  onPDFClick,
}) => {
  const date = new Date(val?.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  return (
    <DataCard
      title={val?.modelId?.name || 'Device'}
      subtitle={`${val?.companyInfo?.name || 'N/A'} • ${date}`}
      amount={
        val?.finalPrice !== undefined && val?.finalPrice !== null
          ? `₹${val.finalPrice}`
          : '-'
      }
      badges={
        <>
          <span className='inline-block rounded px-2 py-0.5 text-xs font-semibold bg-gray-100 text-gray-800'>
            {val?.gradeId?.grade || val?.grade || 'N/A'}
          </span>
          <span className='inline-block rounded px-2 py-0.5 text-xs font-semibold bg-gray-100 text-gray-800'>
            {val?.categoryInfo?.categoryName || '-'}
          </span>
        </>
      }
    >
      <CardField label='Date'>{date}</CardField>
      <CardField label='Username'>{getUserName(val)}</CardField>
      <CardField label='Variant'>{getStorage(val)}</CardField>
      <CardField label='Price'>{val?.actualPrice}</CardField>
      <CardField label='Negotiation Amt'>
        {val?.negotiatedAmount ?? 0}
      </CardField>
      <CardField label='Coupon Amt'>{val?.couponDiscount ?? 0}</CardField>
      <CardField label='Bonus Amt'>
        {val?.slabApplied ? val?.slabBonusAmount : 0}
      </CardField>
      <CardField label='Unique Id'>{val?.uniqueCode}</CardField>
      <CardField label='IMEI No.'>
        {userRole === 'Company Admin' ? (
          val?.documentId?.IMEI
        ) : (
          <SecureField value={val?.documentId?.IMEI} type='imei' />
        )}
      </CardField>
      <CardField label='Reason'>{val?.reason || 'N/A'}</CardField>
      <CardField label='Customer Name'>{val?.name}</CardField>
      <CardField label='Customer Mobile'>
        <SecureField value={val?.phoneNumber} type='phone' />
      </CardField>
      <CardField label='Customer Email'>
        <SecureField value={val?.emailId} type='email' />
      </CardField>
      <div className='col-span-2 flex flex-wrap items-center gap-4 border-t border-gray-200 pt-3'>
        <p
          onClick={() => onDetailsClick(val)}
          className='cursor-pointer text-sm font-semibold text-primary'
        >
          Details
        </p>
        <p
          onClick={() => onImageClick(index)}
          className='cursor-pointer text-sm font-semibold text-primary'
        >
          Click to open images
        </p>
        <FaFilePdf
          size={26}
          color='red'
          onClick={() => onPDFClick(index)}
          className='cursor-pointer'
        />
      </div>
    </DataCard>
  )
}

const LeadsCompletedTable = ({ data }) => {
  const [showModal, setShowModal] = useState(false)
  const [showImageModal, setShowImageModal] = useState(false)
  const [QNAData, setQNAData] = useState([])
  const [dataIndex, setDataIndex] = useState(null)

  const [userRole, setUserRole] = useState(null)

  // Get user role from sessionStorage/localStorage
  useEffect(() => {
    const LoggedInUser =
      JSON.parse(sessionStorage.getItem('profile')) ||
      JSON.parse(localStorage.getItem('profile'))
    setUserRole(LoggedInUser?.role)
  }, [])

  const handleDetailsClick = (value) => {
    console.log('cvalue', value)
    setQNAData(value.QNA)
    setShowModal(true)
  }

  const handleImageModal = (index) => {
    setDataIndex(index)
    setShowImageModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setShowImageModal(false)
  }

  const handleGeneratePdf = async (index) => {
    console.log('store is', data[index]?.store?.storeName)
    console.log(data[index])
    const dateString = data[index]?.updatedAt
    const formattedDate = new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

    const maskInfo = data[index]?.companyInfo?.maskInfo

    const signatureUrl = data[index]?.documentId?.signature
    const signatureBase64 = signatureUrl
      ? await fetchSignatureAsBase64(signatureUrl)
      : null

    const printElement = ReactDOMServer.renderToString(
      <PurchaseReceipt
        phoneNumber={data[index]?.phoneNumber}
        aadharNumber={data[index]?.aadharNumber}
        uniqueCode={data[index]?.uniqueCode}
        emailId={data[index]?.emailId}
        name={data[index]?.name}
        price={data[index]?.price}
        imeiNumber={data[index]?.documentId?.IMEI}
        phoneName={data[index]?.modelId?.name}
        type={data[index]?.modelId?.type}
        storeName={data[index]?.store?.storeName}
        region={data[index]?.store?.region}
        address={data[index]?.store?.address}
        storage={data[index]?.storage}
        RAM={data[index]?.ram}
        formattedDate={formattedDate}
        signatureUrl={signatureBase64 || signatureUrl}
        maskInfo={maskInfo}
      />,
    )

    generatePDF(printElement)
  }

  return (
    <div>
      {/* Phones and tablets: cards */}
      <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
        {data.length > 0 ? (
          data.map((val, index) => (
            <LeadCard
              key={index}
              val={val}
              index={index}
              userRole={userRole}
              onDetailsClick={handleDetailsClick}
              onImageClick={handleImageModal}
              onPDFClick={handleGeneratePdf}
            />
          ))
        ) : (
          <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
            No records found.
          </p>
        )}
      </div>

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden overflow-x-auto md:m-5 lg:block'>
        <table className='w-full border border-primary'>
          <TableHeader />
          <tbody>
            {data.map((val, index) => (
              <TableRow
                key={index}
                val={val}
                index={index}
                userRole={userRole}
                onDetailsClick={handleDetailsClick}
                onImageClick={handleImageModal}
                onPDFClick={handleGeneratePdf}
              />
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className='z-50 fixed flex items-center justify-center inset-0 bg-black bg-opacity-50 p-4'>
          <div className='rounded w-full max-w-md p-4 bg-white relative mx-auto shadow-lg modal-container max-h-[90vh] overflow-y-auto'>
            <div className='modal-content '>
              <CustomerFormDetails
                QNAData={QNAData}
                closeModal={handleCloseModal}
              />
            </div>
          </div>
        </div>
      )}
      {showImageModal && (
        <div className='inset-0 z-50 fixed flex justify-center items-center bg-black bg-opacity-50 p-4'>
          <div className='bg-white rounded p-4 w-full max-w-md mx-auto relative shadow-lg modal-container max-h-[90vh] overflow-y-auto'>
            <div className='modal-content '>
              <CustomerImageDetails
                imageData={data[dataIndex]}
                closeModal={handleCloseModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LeadsCompletedTable
