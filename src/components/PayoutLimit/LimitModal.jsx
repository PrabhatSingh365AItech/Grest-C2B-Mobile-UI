import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import { IoClose } from 'react-icons/io5'

const SIZES = { md: 'sm:max-w-md', lg: 'sm:max-w-lg', xl: 'sm:max-w-6xl' }

// Footer buttons: full width and stacked on phones, side by side from tablets.
export const MODAL_BUTTON = 'w-full rounded-lg px-5 py-2.5 text-sm font-medium sm:w-auto disabled:opacity-60'

// The popup frame of every Payout Limit popup.
// Phones: a sheet from the bottom, full width. Tablets and up: a centred
// dialog. The title and the buttons stay in place; only the middle scrolls.
// Closes with the ✕ button or Esc.
const LimitModal = ({ title, subtitle, headerExtra, onClose, footer, children, size = 'md', onSubmit, layer = 'z-[400]' }) => {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        closeRef.current()
      }
    }
    document.addEventListener('keydown', onKey)
    // The page behind does not scroll while the popup is open.
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [])

  const Panel = onSubmit ? 'form' : 'div'

  return (
    <div className={`fixed inset-0 ${layer} flex items-end justify-center bg-black bg-opacity-50 sm:items-center sm:p-4`}>
      <Panel
        onSubmit={onSubmit}
        role='dialog'
        aria-modal='true'
        aria-label={title}
        className={`flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:max-h-[88vh] sm:rounded-xl ${SIZES[size]}`}
      >
        <div className='flex flex-none items-start justify-between gap-3 border-b border-gray-200 px-4 pb-3 pt-4 sm:px-6'>
          <div className='min-w-0'>
            <p className='text-base font-semibold text-gray-900 sm:text-lg'>{title}</p>
            {subtitle && <p className='break-words text-sm text-gray-600'>{subtitle}</p>}
          </div>
          <div className='flex shrink-0 items-center gap-2'>
            {headerExtra}
            <button
              type='button'
              onClick={onClose}
              aria-label='Close'
              className='rounded-full p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900'
            >
              <IoClose size={20} />
            </button>
          </div>
        </div>
        <div className='min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6'>{children}</div>
        {footer && (
          <div
            className={
              'flex flex-none flex-col-reverse gap-2 border-t border-gray-200 px-4 ' +
              'pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:flex-row sm:justify-end sm:gap-3 sm:px-6 sm:pb-3'
            }
          >
            {footer}
          </div>
        )}
      </Panel>
    </div>
  )
}

LimitModal.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.node,
  headerExtra: PropTypes.node,
  onClose: PropTypes.func.isRequired,
  footer: PropTypes.node,
  children: PropTypes.node,
  size: PropTypes.oneOf(['md', 'lg', 'xl']),
  onSubmit: PropTypes.func,
  layer: PropTypes.string,
}

export default LimitModal
