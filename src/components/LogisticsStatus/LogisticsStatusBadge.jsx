import PropTypes from 'prop-types'
import { MIXED, logisticsStatusColor } from './logisticsStatusHelpers'

const BADGE = 'inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium'

// One badge for a single status; for a lot whose devices are at different
// stages, one small badge per stage with its device count.
const LogisticsStatusBadge = ({ status, summary = [] }) => {
  if (!status) {
    return '-'
  }
  if (status === MIXED && summary.length) {
    return (
      <span className='inline-flex flex-wrap justify-center gap-1'>
        {summary.map((row) => (
          <span key={row.status} className={`${BADGE} ${logisticsStatusColor(row.status)}`}>
            {row.count} {row.status}
          </span>
        ))}
      </span>
    )
  }
  return <span className={`${BADGE} ${logisticsStatusColor(status)}`}>{status}</span>
}

LogisticsStatusBadge.propTypes = {
  status: PropTypes.string,
  summary: PropTypes.arrayOf(
    PropTypes.shape({ status: PropTypes.string, count: PropTypes.number })
  ),
}

export default LogisticsStatusBadge
