import PropTypes from 'prop-types'

// Phone / tablet card used in place of a table row (Customer Payouts, Store
// Payments). Same look as the rest of the product: soft product shadow and
// rounded corners like the filter box, a pink header bar like the table
// header (code, date, amount), labels styled like the filter labels, and a
// footer bar for the action buttons.

const SHADOW =
  'shadow-[1px_1px_2px_0px_rgba(0,0,0,0.158),-1px_-1px_2px_0px_rgba(0,0,0,0.034)]'

export const CardField = ({ label, children, wide = false }) => (
  <div className={`min-w-0 ${wide ? 'col-span-2' : ''}`}>
    <dt className='text-xs font-semibold text-gray-600'>
      {label}
    </dt>
    <dd className='mt-0.5 break-words text-sm font-medium text-gray-900'>
      {children || '-'}
    </dd>
  </div>
)

CardField.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
  wide: PropTypes.bool,
}

const DataCard = ({ title, subtitle, amount, badges, note, children, actions }) => (
  <article className={`flex flex-col overflow-hidden rounded-lg bg-white ${SHADOW}`}>
    <header className='flex items-start justify-between gap-3 bg-primary px-3 py-2.5 text-white'>
      <div className='min-w-0'>
        <p className='break-words text-sm font-semibold sm:text-base'>{title}</p>
        {subtitle && <p className='text-xs text-white/80'>{subtitle}</p>}
      </div>
      {amount && (
        <p className='shrink-0 text-base font-bold sm:text-lg'>{amount}</p>
      )}
    </header>

    <div className='flex flex-1 flex-col gap-3 px-3 py-3'>
      {badges && <div className='flex flex-wrap gap-1.5'>{badges}</div>}
      {note}
      <dl className='grid grid-cols-2 gap-x-4 gap-y-3 border-t border-gray-200 pt-3'>
        {children}
      </dl>
    </div>

    {actions && (
      <footer className='border-t border-gray-200 bg-gray-50 px-3 py-2.5'>{actions}</footer>
    )}
  </article>
)

DataCard.propTypes = {
  title: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  amount: PropTypes.node,
  badges: PropTypes.node,
  note: PropTypes.node,
  children: PropTypes.node.isRequired,
  actions: PropTypes.node,
}

export default DataCard
