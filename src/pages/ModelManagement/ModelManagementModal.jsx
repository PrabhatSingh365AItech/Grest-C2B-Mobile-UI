import PropTypes from 'prop-types'
import { useEffect } from 'react'
import { SHADOW } from './constants'

const ModelManagementModal = ({ title, onClose, children, wide = false }) => {
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className='fixed inset-0 z-[110] flex items-center justify-center bg-black bg-opacity-50 p-4'
      onClick={onClose}
    >
      <div
        role='dialog'
        aria-modal='true'
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className={`w-full ${wide ? 'max-w-4xl' : 'max-w-lg'} max-h-[90vh] overflow-y-auto rounded-[0.55rem] bg-white ${SHADOW}`}
      >
        <div className='flex items-center justify-between gap-3 border-b bg-[#F5F4F9] px-5 py-3'>
          <h2 className='text-lg md:text-xl font-bold text-gray-800'>{title}</h2>
          <button
            type='button'
            onClick={onClose}
            className='rounded-[0.55rem] bg-primary px-3 py-1 text-sm font-semibold text-white hover:opacity-90'
          >
            Close
          </button>
        </div>
        <div className='p-5 md:p-6'>{children}</div>
      </div>
    </div>
  )
}

ModelManagementModal.propTypes = {
  title: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  wide: PropTypes.bool,
}

export default ModelManagementModal
