import React from 'react'
import DataCard, { CardField } from './DataCard/DataCard'

const GradePricingTable = ({ deviceCategory, tableData }) => {
  const gradeColumns = [
    { key: 'A_PLUS', display: 'A+', percentage: '(0.00%)' },
    { key: 'A', display: 'A', percentage: '(10.00%)' },
    { key: 'A_MINUS', display: 'A-', percentage: '(12.00%)' },
    { key: 'A_MINUS_LIMITED', display: 'A-Limited', percentage: '(15.00%)' },
    { key: 'B_PLUS', display: 'B+', percentage: '(18.00%)' },
    { key: 'B', display: 'B', percentage: '(20.00%)' },
    { key: 'B_MINUS', display: 'B-', percentage: '(25.00%)' },
    { key: 'B_MINUS_LIMITED', display: 'B-Limited', percentage: '(30.00%)' },
    { key: 'C_PLUS', display: 'C+', percentage: '(40.00%)' },
    { key: 'C', display: 'C', percentage: '(50.00%)' },
    { key: 'C_MINUS', display: 'C-', percentage: '(60.00%)' },
    { key: 'C_MINUS_LIMITED', display: 'C-Limited', percentage: '(65.00%)' },
    { key: 'D_PLUS', display: 'D+', percentage: '(70.00%)' },
    { key: 'D', display: 'D', percentage: '(75.00%)' },
    { key: 'D_MINUS', display: 'D-', percentage: '(80.00%)' },
    { key: 'E', display: 'E', percentage: '(90.00%)' },
  ]

  // Determine which grade columns have data - only show A+ column
  const availableGradeColumns = gradeColumns.filter((column) =>
    column.key === 'A_PLUS'
  )

  return (
    <>
      {/* Phones and tablets: cards */}
      <div className='m-2 grid flex-1 grid-cols-1 gap-3 md:m-5 md:grid-cols-2 lg:hidden'>
        {tableData.map((listItem, index) => (
          <DataCard
            key={index}
            title={listItem.model?.name || '-'}
            subtitle={
              listItem.model?.name
                ? listItem.model.name.split(' ')[0]
                : '-'
            }
            amount={listItem.grades?.A_PLUS || '-'}
          >
            <CardField label='Brand'>
              {listItem.model?.name
                ? listItem.model.name.split(' ')[0]
                : '-'}
            </CardField>
            <CardField label='Updated At'>
              {new Date(listItem.updatedAt).toLocaleDateString('en-GB')}
            </CardField>
            <CardField label='Storage'>{listItem.storage}</CardField>
            <CardField label='A+ Price'>
              {listItem.grades?.A_PLUS || '-'}
            </CardField>
          </DataCard>
        ))}
        {tableData.length === 0 && (
          <p className='col-span-full rounded-md border border-gray-300 p-8 text-center text-gray-500'>
            No records found.
          </p>
        )}
      </div>

      {/* Laptops and desktops: table */}
      <div className='m-2 hidden w-[90%] overflow-x-auto md:m-5 lg:block'>
        <table className='w-full min-w-[600px] border border-primary'>
          <thead className='bg-primary text-white'>
            <tr>
              <th className='p-2 text-sm md:p-3 md:text-base'>Model Details</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Brand</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Updated At</th>
              <th className='p-2 text-sm md:p-3 md:text-base'>Storage</th>
              {availableGradeColumns.map((column) => (
                <th
                  key={column.key}
                  className='p-2 text-sm md:p-3 md:text-base'
                >
                  <p>{column.display}</p>
                  <p>{column.percentage}</p>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((listItem, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-gray-200' : ''}>
                <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                  {listItem.model?.name}
                </td>
                <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                  {listItem.model.name.split(' ')[0]}
                </td>
                <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                  {new Date(listItem.updatedAt).toLocaleDateString('en-GB')}
                </td>
                <td className='p-2 text-sm text-center md:p-3 md:text-base'>
                  {listItem.storage}
                </td>
                {availableGradeColumns.map((column) => (
                  <td
                    key={column.key}
                    className='p-2 text-sm text-center md:p-3 md:text-base'
                  >
                    {listItem.grades?.[column.key] || '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

export default GradePricingTable
