import { useState } from 'react'
import PropTypes from 'prop-types'
import { FaAngleDown } from 'react-icons/fa6'
import { FiX } from 'react-icons/fi'
import DateField from '../DateField/DateField'

// Shared, responsive filter controls (Customer Payouts, Store Payments).
// Same look as the product's other filters (Warehouse & Logistics, search
// bar, status dropdown): white box with the soft product shadow, 0.55rem
// corners, 36px fields with no border until focused (then pink), small grey
// labels and a pink-outline "Clear all filters" button. Every filter is
// always visible; on phones the fields fold behind the "Filters" header.

const SHADOW =
  'shadow-[1px_1px_2px_0px_rgba(0,0,0,0.158),-1px_-1px_2px_0px_rgba(0,0,0,0.034)]'

const FIELD = `h-9 w-full bg-white rounded-[0.55rem] px-3 text-sm outline-none border border-transparent focus:border-primary ${SHADOW}`

const LABEL_CLASS = 'mb-1 block text-xs font-semibold text-gray-600'

const CLEAR_BUTTON = [
  'h-9 rounded-[0.55rem] border border-primary px-4 text-primary text-sm font-medium whitespace-nowrap',
  'hover:bg-primary hover:text-white transition-colors',
  'disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent disabled:cursor-not-allowed',
].join(' ')

export const SelectFilter = ({ label, value, onChange, options, allLabel }) => (
  <label className='block min-w-0'>
    <span className={LABEL_CLASS}>{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${FIELD} cursor-pointer ${value ? 'border-primary text-primary font-medium' : ''}`}
    >
      <option value=''>{allLabel}</option>
      {options.map(([optionValue, optionLabel]) => (
        <option key={optionValue} value={optionValue}>
          {optionLabel}
        </option>
      ))}
    </select>
  </label>
)

SelectFilter.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.string)).isRequired,
  allLabel: PropTypes.string.isRequired,
}

// Date field with a dd-mm-yyyy hint and calendar icon in every browser
// (mobile Safari shows neither on a plain date input).
const DateInput = ({ value, ...rest }) => (
  <DateField
    value={value}
    wrapperClassName='flex-1'
    hintClassName='left-[13px]'
    className={`${FIELD} ${value ? 'border-primary' : ''}`}
    {...rest}
  />
)

DateInput.propTypes = {
  value: PropTypes.string.isRequired,
}

// Takes two grid columns on tablets and up, so both dates fit side by side.
export const DateRangeFilter = ({ label, from, to, onFrom, onTo }) => (
  <div className='min-w-0 sm:col-span-2'>
    <span className={LABEL_CLASS}>{label}</span>
    <div className='flex items-center gap-2'>
      <DateInput
        aria-label={`${label} from`}
        value={from}
        max={to || undefined}
        onChange={(event) => onFrom(event.target.value)}
      />
      <span className='shrink-0 text-xs text-gray-500'>to</span>
      <DateInput
        aria-label={`${label} to`}
        value={to}
        min={from || undefined}
        onChange={(event) => onTo(event.target.value)}
      />
    </div>
  </div>
)

DateRangeFilter.propTypes = {
  label: PropTypes.string.isRequired,
  from: PropTypes.string.isRequired,
  to: PropTypes.string.isRequired,
  onFrom: PropTypes.func.isRequired,
  onTo: PropTypes.func.isRequired,
}

// Active filter: solid pink like the product's status dropdown and date box.
const FilterChip = ({ label, onRemove }) => (
  <span
    className={`inline-flex max-w-full items-center gap-1.5 rounded-[0.55rem] bg-primary py-1 pl-3 pr-1.5 text-xs font-medium text-white ${SHADOW}`}
  >
    <span className='truncate'>{label}</span>
    <button
      type='button'
      onClick={onRemove}
      aria-label={`Remove ${label}`}
      className='grid h-5 w-5 shrink-0 place-items-center rounded hover:bg-white hover:text-primary'
    >
      <FiX size={12} />
    </button>
  </span>
)

FilterChip.propTypes = {
  label: PropTypes.string.isRequired,
  onRemove: PropTypes.func.isRequired,
}

export const FilterPanel = ({ count, onClear, notes = [], chips = [], children }) => {
  const [open, setOpen] = useState(false)
  return (
    <section className={`mx-2 mt-4 rounded-lg bg-white p-3 md:mx-5 md:p-4 ${SHADOW}`}>
      {/* Phones: one pink bar that opens the fields, like the status dropdown. */}
      <button
        type='button'
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={`flex w-full items-center justify-between gap-2 rounded-[0.55rem] bg-primary px-4 py-2 text-sm font-medium text-white md:hidden ${SHADOW}`}
      >
        <span>
          Filters
          {count > 0 && (
            <span className='ml-2 rounded-full bg-white/25 px-2 py-0.5 text-xs'>{count}</span>
          )}
        </span>
        <FaAngleDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <div className={`${open ? 'mt-3 block' : 'hidden'} md:mt-0 md:block`}>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>{children}</div>

        {notes.map((note) => (
          <p key={note} className='mt-2 text-xs text-amber-700'>
            {note}
          </p>
        ))}

        <div className='mt-3 flex flex-wrap items-center gap-2'>
          {chips.map((chip) => (
            <FilterChip key={chip.key} label={chip.label} onRemove={chip.onRemove} />
          ))}
          <button
            type='button'
            onClick={onClear}
            disabled={count === 0}
            className={`${CLEAR_BUTTON} ml-auto`}
          >
            Clear all filters{count > 0 ? ` (${count})` : ''}
          </button>
        </div>
      </div>
    </section>
  )
}

FilterPanel.propTypes = {
  count: PropTypes.number.isRequired,
  onClear: PropTypes.func.isRequired,
  notes: PropTypes.arrayOf(PropTypes.string),
  chips: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      onRemove: PropTypes.func.isRequired,
    })
  ),
  children: PropTypes.node.isRequired,
}
