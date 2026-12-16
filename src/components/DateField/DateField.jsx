import PropTypes from 'prop-types'
import { FiCalendar } from 'react-icons/fi'

export const DATE_HINT = 'dd-mm-yyyy'

// Opens the browser's date picker from a click anywhere in the field (not
// only on the browser's own small icon). Not every browser supports it, and
// it may refuse (e.g. inside a cross-origin frame); the field still works.
const openPicker = (event) => {
  try {
    event.currentTarget.showPicker?.()
  } catch {
    // The browser opens its picker itself (mobile Safari) or the user types.
  }
}

// Date input that looks the same in every browser: a "dd-mm-yyyy" hint while
// empty and a calendar icon. Mobile Safari draws an empty date input as a
// blank box with no hint and no icon (and ignores `placeholder`), so both are
// drawn over the field here. While the field is empty and not focused its own
// text is hidden, so browsers that print their own format (Chrome) do not show
// two hints; the browser's own icon is hidden for the same reason. Hint and
// icon ignore taps, so the native date picker still opens.
//
// className: the input's look (border, padding, height, ...).
// hintClassName: where the hint starts, to line up with the input's padding.
const DateField = ({
  value,
  className = '',
  wrapperClassName = '',
  hintClassName = 'left-3',
  onClick,
  ...rest
}) => (
  <div className={`relative min-w-0 ${wrapperClassName}`}>
    <input
      type='date'
      value={value}
      onClick={(event) => {
        openPicker(event)
        onClick?.(event)
      }}
      className={[
        'peer block w-full min-w-0 appearance-none bg-white pr-9 text-left cursor-pointer',
        '[&::-webkit-date-and-time-value]:text-left',
        '[&::-webkit-calendar-picker-indicator]:hidden',
        value ? '' : 'text-transparent focus:text-gray-900',
        className,
      ].join(' ')}
      {...rest}
    />
    {!value && (
      <span
        aria-hidden='true'
        className={`pointer-events-none absolute inset-y-0 flex items-center text-sm text-gray-400 peer-focus:hidden ${hintClassName}`}
      >
        {DATE_HINT}
      </span>
    )}
    <FiCalendar
      aria-hidden='true'
      size={16}
      className='pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500'
    />
  </div>
)

DateField.propTypes = {
  value: PropTypes.string.isRequired,
  className: PropTypes.string,
  wrapperClassName: PropTypes.string,
  hintClassName: PropTypes.string,
  onClick: PropTypes.func,
}

export default DateField
