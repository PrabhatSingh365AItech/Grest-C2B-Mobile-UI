import PropTypes from 'prop-types'
import { Chip } from './PayoutLimitParts'
import { REQUEST_STATUS } from './payoutLimitHelpers'
import { TH_CLASS } from './requestListHelpers'

// Components shared by the limit request lists.

export const StatusChip = ({ status }) => {
  const info = REQUEST_STATUS[status] || { label: status, tone: 'gray' }
  return <Chip tone={info.tone}>{info.label}</Chip>
}

StatusChip.propTypes = { status: PropTypes.string.isRequired }

// Table frame with the header row; the rows go in as children.
export const RequestTable = ({ headers, wrapperClassName, children }) => (
  <div className={wrapperClassName}>
    <table className='w-full'>
      <thead className='bg-primary text-white'>
        <tr>
          {headers.map((header) => (
            <th key={header} className={TH_CLASS}>
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
)

RequestTable.propTypes = {
  headers: PropTypes.arrayOf(PropTypes.string).isRequired,
  wrapperClassName: PropTypes.string.isRequired,
  children: PropTypes.node,
}
