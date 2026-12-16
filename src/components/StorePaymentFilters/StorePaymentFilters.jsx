import PropTypes from 'prop-types'
import {
  DateRangeFilter,
  FilterPanel,
  SelectFilter,
} from '../FilterFields/FilterFields'
import {
  PAYMENT_MODE_OPTIONS,
  activeFilterCount,
  applyFilterChange,
  dateRangeNotes,
  regionOptions,
  visibleStores,
} from './storePaymentFilterHelpers'
import { LOGISTICS_FILTER_OPTIONS } from '../LogisticsStatus/logisticsStatusHelpers'

const StorePaymentFilters = ({ filters, options, onChange, onClear }) => {
  const stores = options.stores || []
  const set = (key) => (value) => onChange(applyFilterChange(filters, key, value, stores))
  const storeChoices = visibleStores(stores, filters).map((store) => [
    String(store._id),
    store.storeName || 'Unnamed store',
  ])
  const regions = regionOptions(stores, filters.companyId).map((region) => [region, region])
  const companies = (options.companies || []).map((company) => [
    String(company._id),
    company.name || 'Unnamed company',
  ])
  const notes = dateRangeNotes(filters)
  const count = activeFilterCount(filters)

  return (
    <FilterPanel count={count} onClear={onClear} notes={notes}>
      {options.canFilterCompany && (
        <SelectFilter
          label='Company'
          value={filters.companyId}
          onChange={set('companyId')}
          options={companies}
          allLabel='All companies'
        />
      )}
      <SelectFilter
        label='Region'
        value={filters.region}
        onChange={set('region')}
        options={regions}
        allLabel='All regions'
      />
      <SelectFilter
        label='Store'
        value={filters.storeId}
        onChange={set('storeId')}
        options={storeChoices}
        allLabel='All stores'
      />
      <SelectFilter
        label='Payment mode'
        value={filters.paymentMode}
        onChange={set('paymentMode')}
        options={PAYMENT_MODE_OPTIONS}
        allLabel='All modes'
      />
      <SelectFilter
        label='Logistics status'
        value={filters.logisticsStatus}
        onChange={set('logisticsStatus')}
        options={LOGISTICS_FILTER_OPTIONS}
        allLabel='All'
      />
      <DateRangeFilter
        label='Request date'
        from={filters.fromDate}
        to={filters.toDate}
        onFrom={set('fromDate')}
        onTo={set('toDate')}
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

StorePaymentFilters.propTypes = {
  filters: PropTypes.shape({
    companyId: PropTypes.string,
    storeId: PropTypes.string,
    region: PropTypes.string,
    paymentMode: PropTypes.string,
    logisticsStatus: PropTypes.string,
    fromDate: PropTypes.string,
    toDate: PropTypes.string,
    paidFrom: PropTypes.string,
    paidTo: PropTypes.string,
  }).isRequired,
  options: PropTypes.shape({
    canFilterCompany: PropTypes.bool,
    companies: PropTypes.arrayOf(
      PropTypes.shape({ _id: PropTypes.string, name: PropTypes.string })
    ),
    stores: PropTypes.arrayOf(
      PropTypes.shape({
        _id: PropTypes.string,
        storeName: PropTypes.string,
        region: PropTypes.string,
        companyId: PropTypes.string,
      })
    ),
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
}

export default StorePaymentFilters
