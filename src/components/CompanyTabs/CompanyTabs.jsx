import PropTypes from 'prop-types'

// Two tabs on Customer Payouts and Store Payments for users who see more than
// one company: the focus company (Radical Retail Pvt Ltd) and every other
// company. The backend applies the tab on top of the user's own limits.
import { FOCUS_TAB, OTHERS_TAB } from './companyTabHelpers'

const TAB =
  'whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors sm:text-base'

const CompanyTabs = ({ focusName, value, onChange }) => {
  const tabs = [
    { key: FOCUS_TAB, label: focusName },
    { key: OTHERS_TAB, label: 'Other Companies' },
  ]
  return (
    <div
      role='tablist'
      aria-label='Company'
      className='mx-2 mt-2 flex overflow-x-auto border-b border-gray-300 md:mx-5'
    >
      {tabs.map((tab) => {
        const active = value === tab.key
        return (
          <button
            key={tab.key}
            type='button'
            role='tab'
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={`${TAB} ${
              active
                ? 'border-primary text-primary'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

CompanyTabs.propTypes = {
  focusName: PropTypes.string.isRequired,
  value: PropTypes.oneOf([FOCUS_TAB, OTHERS_TAB]).isRequired,
  onChange: PropTypes.func.isRequired,
}

export default CompanyTabs
