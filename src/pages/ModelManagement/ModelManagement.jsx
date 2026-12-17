import PropTypes from 'prop-types'
import { Navigate } from 'react-router-dom'
import { USER_ROLES } from '../../constants/roleConstants'
import BrandList from './BrandList'
import CategoryList from './CategoryList'
import ModelList from './ModelList'

const VIEWS = {
  category: CategoryList,
  brand: BrandList,
  model: ModelList,
}

const getRole = () => {
  try {
    return JSON.parse(sessionStorage.getItem('profile'))?.role
  } catch {
    return undefined
  }
}

const ModelManagement = ({ view }) => {
  if (getRole() !== USER_ROLES.SUPER_ADMIN) {
    return <Navigate to='/adminhome' replace />
  }

  const View = VIEWS[view] || CategoryList
  return <View />
}

ModelManagement.propTypes = {
  view: PropTypes.oneOf(['category', 'brand', 'model']).isRequired,
}

export default ModelManagement
