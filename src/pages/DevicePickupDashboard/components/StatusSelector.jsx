import React from 'react'

const PickupAvail = 'Available For Pickup'

const StatusSelector = ({
  selectedStatus,
  handleStatusUpdate,
  confHandler,
  disabled = false,
  userRole,
}) => (
  <div className='mx-2 flex flex-col gap-2 sm:flex-row'>
    <select
      className='w-full border-2 outline-none border-primary bg-primary text-white text-[12px] px-4 py-2 rounded sm:w-1/2 disabled:opacity-50 disabled:cursor-not-allowed'
      value={selectedStatus}
      onChange={handleStatusUpdate}
      disabled={disabled}
    >
      <option value=''>Status</option>
      <option value={PickupAvail}>Available For Pickup</option>
      {userRole !== 'Sale User' && (
        <>
          <option value='QC Done'>QC Done</option>
          <option value='Pending in QC'>Pending in QC</option>
        </>
      )}
      <option value='On Hold'>On Hold</option>
      <option value='Cancelled'>Cancelled</option>
    </select>
    {['Super Admin', 'Sub Admin', 'Company Admin', 'Manager', 'Store Admin', 'Admin'].includes(
      userRole
    ) && (
      <button
        onClick={confHandler}
        disabled={disabled}
        className='w-full border-2 border-primary bg-primary text-white text-[12px] px-4 py-2 rounded sm:w-1/2 disabled:opacity-50 disabled:cursor-not-allowed'
      >
        Request For Payment
      </button>
    )}
  </div>
)

export default StatusSelector
