import PropTypes from 'prop-types'

export const EMPTY_FILTERS = { search: '', companyId: '', from: '', to: '' }

const FIELD = 'border border-gray-300 px-3 py-2 rounded-md text-sm bg-white w-full'
const LABEL = 'flex flex-col gap-1 text-xs font-medium text-gray-600'

// Store, company and date filters, shared by the Stores and Requests tabs.
// Extra filters of a tab (e.g. status) come in as children.
const LimitFilterBar = ({ filters, onChange, companies, dateLabel, children }) => {
  const set = (key) => (event) => onChange({ ...filters, [key]: event.target.value })
  const hasFilters = Boolean(filters.search || filters.companyId || filters.from || filters.to)

  return (
    <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end'>
      <label className={`${LABEL} lg:w-56`}>
        Store
        <input value={filters.search} onChange={set('search')} placeholder='Search store name' className={FIELD} />
      </label>
      <label className={`${LABEL} lg:w-56`}>
        Company
        <select value={filters.companyId} onChange={set('companyId')} className={FIELD}>
          <option value=''>All companies</option>
          {companies.map((company) => (
            <option key={company._id} value={company._id}>
              {company.name}
            </option>
          ))}
        </select>
      </label>
      {children}
      <label className={`${LABEL} lg:w-40`}>
        {dateLabel} from
        <input type='date' value={filters.from} max={filters.to || undefined} onChange={set('from')} className={FIELD} />
      </label>
      <label className={`${LABEL} lg:w-40`}>
        {dateLabel} to
        <input type='date' value={filters.to} min={filters.from || undefined} onChange={set('to')} className={FIELD} />
      </label>
      {hasFilters && (
        <button
          type='button'
          onClick={() => onChange(EMPTY_FILTERS)}
          className='h-[38px] rounded-md border border-gray-300 bg-white px-4 text-sm text-gray-700 hover:border-primary hover:text-primary sm:col-span-2 lg:col-span-1'
        >
          Clear filters
        </button>
      )}
    </div>
  )
}

LimitFilterBar.propTypes = {
  filters: PropTypes.shape({
    search: PropTypes.string,
    companyId: PropTypes.string,
    from: PropTypes.string,
    to: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  companies: PropTypes.arrayOf(PropTypes.shape({ _id: PropTypes.string, name: PropTypes.string })).isRequired,
  dateLabel: PropTypes.string.isRequired,
  children: PropTypes.node,
}

export default LimitFilterBar
