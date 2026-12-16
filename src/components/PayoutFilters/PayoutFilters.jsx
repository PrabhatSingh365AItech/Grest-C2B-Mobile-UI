import PropTypes from 'prop-types'
import {
  DateRangeFilter,
  FilterPanel,
  SelectFilter,
} from '../FilterFields/FilterFields'
import {
  APPROVAL_OPTIONS,
  LINK_OPTIONS,
  STATUS_OPTIONS,
  invalidDateRanges,
  payoutFilterChips,
} from './filterHelpers'
import { LOGISTICS_FILTER_OPTIONS } from '../LogisticsStatus/logisticsStatusHelpers'

const toPairs = (rows = []) => rows.map((row) => [row.value, row.label])

const PayoutFilters = ({ filters, options, onChange, onClear }) => {
  const set = (key) => (value) => {
    const next = { ...filters, [key]: value }
    // A store from another company is cleared when the company changes.
    if (key === 'companyId' && value && next.storeId) {
      const store = (options.stores || []).find((row) => row.value === next.storeId)
      if (store && store.companyId !== value) {
        next.storeId = ''
      }
    }
    onChange(next)
  }

  const stores = (options.stores || []).filter(
    (row) => !filters.companyId || row.companyId === filters.companyId
  )
  const badRanges = invalidDateRanges(filters)
  const notes = badRanges.length
    ? [
        `${badRanges.join(' and ')} date: the From date is after the To date, so this date filter is not applied.`,
      ]
    : []

  // A date range is one filter, so the badge counts chips, not fields.
  const chips = payoutFilterChips(filters, options, onChange)

  return (
    <FilterPanel count={chips.length} onClear={onClear} notes={notes} chips={chips}>
      <SelectFilter
        label='Status'
        value={filters.status}
        onChange={set('status')}
        options={STATUS_OPTIONS}
        allLabel='All'
      />
      {options.canFilterCompany && (
        <SelectFilter
          label='Company'
          value={filters.companyId}
          onChange={set('companyId')}
          options={toPairs(options.companies)}
          allLabel='All companies'
        />
      )}
      <SelectFilter
        label='Store'
        value={filters.storeId}
        onChange={set('storeId')}
        options={toPairs(stores)}
        allLabel='All stores'
      />
      <SelectFilter
        label='Approval'
        value={filters.approvalStatus}
        onChange={set('approvalStatus')}
        options={APPROVAL_OPTIONS}
        allLabel='All'
      />
      <SelectFilter
        label='Customer link'
        value={filters.linkState}
        onChange={set('linkState')}
        options={LINK_OPTIONS}
        allLabel='All'
      />
      <SelectFilter
        label='Paid by'
        value={filters.paidBy}
        onChange={set('paidBy')}
        options={toPairs(options.paidBy)}
        allLabel='Anyone'
      />
      <SelectFilter
        label='Approved / rejected by'
        value={filters.decidedBy}
        onChange={set('decidedBy')}
        options={toPairs(options.decidedBy)}
        allLabel='Anyone'
      />
      <SelectFilter
        label='Logistics status'
        value={filters.logisticsStatus}
        onChange={set('logisticsStatus')}
        options={LOGISTICS_FILTER_OPTIONS}
        allLabel='All'
      />
      <DateRangeFilter
        label='Created date'
        from={filters.createdFrom}
        to={filters.createdTo}
        onFrom={set('createdFrom')}
        onTo={set('createdTo')}
      />
      <DateRangeFilter
        label='Paid-on date'
        from={filters.paidFrom}
        to={filters.paidTo}
        onFrom={set('paidFrom')}
        onTo={set('paidTo')}
      />
    </FilterPanel>
  )
}

const optionShape = PropTypes.shape({
  value: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  companyId: PropTypes.string,
})

PayoutFilters.propTypes = {
  filters: PropTypes.shape({
    status: PropTypes.string,
    companyId: PropTypes.string,
    storeId: PropTypes.string,
    approvalStatus: PropTypes.string,
    linkState: PropTypes.string,
    paidBy: PropTypes.string,
    decidedBy: PropTypes.string,
    logisticsStatus: PropTypes.string,
    createdFrom: PropTypes.string,
    createdTo: PropTypes.string,
    paidFrom: PropTypes.string,
    paidTo: PropTypes.string,
  }).isRequired,
  options: PropTypes.shape({
    canFilterCompany: PropTypes.bool,
    companies: PropTypes.arrayOf(optionShape),
    stores: PropTypes.arrayOf(optionShape),
    paidBy: PropTypes.arrayOf(optionShape),
    decidedBy: PropTypes.arrayOf(optionShape),
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
}

export default PayoutFilters
