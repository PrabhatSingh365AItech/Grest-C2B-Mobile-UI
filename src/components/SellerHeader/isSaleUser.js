import { USER_ROLES } from '../../constants/roleConstants'

// True when the logged-in user is a Sale User.
export const isSaleUser = () => {
  try {
    return JSON.parse(sessionStorage.getItem('profile'))?.role === USER_ROLES.SALE_USER
  } catch {
    return false
  }
}
