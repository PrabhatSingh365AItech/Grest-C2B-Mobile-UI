import PropTypes from 'prop-types'
import { REASON_MAX_LENGTH, todayInIndia } from './changeAuditHelpers'

// Reason (required) and effective date (today, fixed) for an edit form.
export const ChangeReasonFields = ({ reason, onReasonChange, className = '' }) => (
  <div className={`flex flex-col gap-3 border border-amber-200 bg-amber-50 rounded-lg p-4 ${className}`}>
    <label className='flex flex-col gap-1.5'>
      <span className='font-medium text-sm text-gray-800'>
        Reason for change<span className='text-red-500 ml-0.5'>*</span>
      </span>
      <textarea
        name='reason'
        value={reason}
        onChange={(event) => onReasonChange(event.target.value)}
        maxLength={REASON_MAX_LENGTH}
        rows={2}
        required
        placeholder='Why is this being changed? This is saved in the change history.'
        className='border border-gray-300 bg-white px-3 py-2 rounded-lg outline-none text-sm resize-none focus:border-[var(--primary-color)]'
      />
      <span className='text-xs text-gray-500 self-end'>
        {(reason || '').length}/{REASON_MAX_LENGTH}
      </span>
    </label>
    <label className='flex flex-col gap-1.5'>
      <span className='font-medium text-sm text-gray-800'>Effective date</span>
      <input
        type='date'
        value={todayInIndia()}
        readOnly
        disabled
        className='border border-gray-300 bg-gray-100 px-3 py-2 rounded-lg text-sm w-[180px] cursor-not-allowed'
      />
      <span className='text-xs text-gray-500'>Changes take effect today when saved.</span>
    </label>
  </div>
)

ChangeReasonFields.propTypes = {
  reason: PropTypes.string.isRequired,
  onReasonChange: PropTypes.func.isRequired,
  className: PropTypes.string,
}

// Shows what will change and asks for confirmation before saving.
export const ConfirmChangesModal = ({ open, title, changes, reason, warning, onConfirm, onCancel }) => {
  if (!open) {
    return null
  }
  return (
    <div className='fixed inset-0 z-[400] flex items-center justify-center bg-black bg-opacity-50 p-4'>
      <div
        role='dialog'
        aria-modal='true'
        className='bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col'
      >
        <div className='px-6 pt-5 pb-3 border-b border-gray-100'>
          <p className='text-lg font-semibold text-gray-900'>{title}</p>
          <p className='text-xs text-gray-500 mt-1'>Effective {todayInIndia()} · logged in the change history</p>
        </div>
        <div className='px-6 py-4 overflow-y-auto flex flex-col gap-3'>
          {warning && (
            <p className='text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3'>{warning}</p>
          )}
          <table className='w-full text-sm'>
            <thead>
              <tr className='text-left text-gray-500'>
                <th className='py-1 pr-2 font-medium'>Field</th>
                <th className='py-1 pr-2 font-medium'>From</th>
                <th className='py-1 font-medium'>To</th>
              </tr>
            </thead>
            <tbody>
              {changes.map((change) => (
                <tr key={change.field} className='border-t border-gray-100 align-top'>
                  <td className='py-1.5 pr-2 text-gray-700'>{change.label}</td>
                  <td className='py-1.5 pr-2 text-gray-500 break-words'>{change.from}</td>
                  <td className='py-1.5 text-gray-900 font-medium break-words'>{change.to}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {reason && (
            <p className='text-sm text-gray-700'>
              <span className='font-medium'>Reason:</span> {reason}
            </p>
          )}
        </div>
        <div className='px-6 py-4 border-t border-gray-100 flex justify-end gap-3'>
          <button
            type='button'
            onClick={onCancel}
            className='border border-gray-300 text-gray-700 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-50'
          >
            Cancel
          </button>
          <button
            type='button'
            onClick={onConfirm}
            className='bg-[var(--primary-color)] text-white px-5 py-2 rounded-lg text-sm font-medium hover:opacity-90'
          >
            Confirm and save
          </button>
        </div>
      </div>
    </div>
  )
}

ConfirmChangesModal.propTypes = {
  open: PropTypes.bool.isRequired,
  title: PropTypes.string.isRequired,
  changes: PropTypes.arrayOf(
    PropTypes.shape({
      field: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      from: PropTypes.string.isRequired,
      to: PropTypes.string.isRequired,
    }),
  ).isRequired,
  // Left out for edits that need no reason (store configuration).
  reason: PropTypes.string,
  warning: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
}
