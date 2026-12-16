import React from 'react'
import PropTypes from 'prop-types'
import SecureField from '../SecureField'
import DataCard, { CardField } from '../DataCard/DataCard'

const BADGE = 'inline-block rounded px-2 py-0.5 text-xs font-semibold'
const BADGE_BLUE = 'bg-blue-100 text-blue-800'
const BADGE_GRAY = 'bg-gray-100 text-gray-800'

// Phones and tablets: one card per lead.
const StoreWiseCards = ({ currentPage, tableData }) => (
  <div className='m-2 grid grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
    {tableData?.map((data, index) => (
      <DataCard
        key={index}
        title={data?.modelId?.name || '-'}
        subtitle={new Date(data?.updatedAt).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })}
        amount={data?.finalPrice ?? data?.price}
        badges={
          <>
            {data?.categoryInfo?.categoryName && (
              <span className={`${BADGE} ${BADGE_BLUE}`}>
                {data.categoryInfo.categoryName}
              </span>
            )}
            {data?.grade && (
              <span className={`${BADGE} ${BADGE_GRAY}`}>
                Grade {data.grade}
              </span>
            )}
          </>
        }
      >
        <CardField label='Sr. No.'>{index + currentPage * 10 + 1}</CardField>
        <CardField label='Technician'>{data?.userId?.firstName}</CardField>
        <CardField label='IMEI No.' wide>
          <SecureField value={data.documentId?.IMEI} type='imei' />
        </CardField>
        <CardField label='Location'>{data?.store?.storeName}</CardField>
        <CardField label='Company'>{data?.companyInfo?.name || 'N/A'}</CardField>
        <CardField label='Price'>{data?.actualPrice}</CardField>
        <CardField label='Negotiation Amt'>{data?.negotiatedAmount ?? 0}</CardField>
        <CardField label='Coupon Amt'>{data?.couponDiscount ?? 0}</CardField>
        <CardField label='Bonus Amt'>
          {data?.slabApplied ? data?.slabBonusAmount : 0}
        </CardField>
        <CardField label='Unique ID'>{data?.uniqueCode}</CardField>
        <CardField label='Grest Received'>
          {data?.grestReceived === 'yes' ? 'Yes' : 'No'}
        </CardField>
        <CardField label='Receiving Date'>
          {!!data.grestRecDate
            ? new Date(data?.grestRecDate).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              })
            : 'NA'}
        </CardField>
        <CardField label='Store Payment Status'>NA</CardField>
        <CardField label='Payment Date'>NA</CardField>
        <CardField label='Store Payment UTR' wide>NA</CardField>
      </DataCard>
    ))}
    {tableData?.length === 0 && (
      <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
        No Leads Found
      </p>
    )}
  </div>
)

StoreWiseCards.propTypes = {
  currentPage: PropTypes.number,
  tableData: PropTypes.array,
}

const StoreWiseTable = ({ currentPage, tableData }) => {
  const currentDomain = window.location.origin
  const WEBSITE_SHORT_NAME =
    currentDomain === import.meta.env.VITE_BUYBACK_URL
      ? import.meta.env.VITE_BUYBACK_SHORT_NAME
      : import.meta.env.VITE_WEBSITE_SHORT_NAME

  return (
    <div>
      <StoreWiseCards currentPage={currentPage} tableData={tableData} />

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden overflow-x-auto md:m-5 lg:block'>
        <table className='w-[220vh]  border border-primary'>
          <thead className='bg-primary text-white'>
            <tr className=''>
              <th className='p-2  text-sm  '>Sr. No.</th>
              <th className='p-2 text-sm  '>Purchase In Date</th>
              <th className='p-2 text-sm  '>Technicians</th>
              <th className='p-2 text-sm min-w-[100px]'>
                Category (Mobile, Tab, Laptop, Watch)
              </th>
              <th className='p-2 text-sm  '>IMEI No.</th>
              <th className='p-2 text-sm min-w-[200px] '>Product Details</th>
              <th className='p-2 text-sm  '>Location</th>
              <th className='p-2 text-sm  '>Company</th>
              <th className='p-2 text-sm  '>Grade</th>
              <th className='p-2 text-sm  '>Price</th>
              <th className='p-2 text-sm  '>Negotiation Amt</th>
              <th className='p-2 text-sm  '>Coupon Amt</th>
              <th className='p-2 text-sm  '>Bonus Amt</th>
              <th className='p-2 text-sm  '>Price Offered to Customer</th>
              <th className='p-2 text-sm  '>Unique ID</th>
              <th className='p-2 text-sm  '>{WEBSITE_SHORT_NAME} Received</th>
              <th className='p-2 text-sm  '>Receiving Date</th>
              <th className='p-2 text-sm  '>New Prices As Per New Range</th>
              <th className='p-2 text-sm  '>Store Payment Status</th>
              <th className='p-2 text-sm  '>Payment Date</th>
              <th className='p-2 text-sm  '>Store Payment UTR Number</th>
            </tr>
          </thead>
          <tbody>
            {tableData !== undefined &&
              tableData?.map((data, index) => (
                <tr
                  key={index}
                  className={index % 2 === 0 ? 'bg-gray-200' : ''}
                >
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {index + currentPage * 10 + 1}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {new Date(data?.updatedAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.userId?.firstName}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.categoryInfo?.categoryName}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    <SecureField value={data.documentId?.IMEI} type="imei" />
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.modelId?.name}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.store?.storeName}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.companyInfo?.name || 'N/A'}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.grade}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.actualPrice}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.negotiatedAmount ?? 0}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.couponDiscount ?? 0}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.slabApplied ? data.slabBonusAmount : 0}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.finalPrice ?? data.price}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data.uniqueCode}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {data?.grestReceived === 'yes' ? 'Yes' : 'No'}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    {!!data.grestRecDate
                      ? new Date(data?.grestRecDate).toLocaleDateString(
                          'en-IN',
                          {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          }
                        )
                      : 'NA'}
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    NA
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    NA
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    NA
                  </td>
                  <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                    NA
                  </td>
                </tr>
              ))}
            {tableData?.length === 0 && (
              <tr>
                <td
                  className='p-2 text-sm text-center md:p-3 md:text-base'
                  colSpan={14}
                >
                  No Leads Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default StoreWiseTable
