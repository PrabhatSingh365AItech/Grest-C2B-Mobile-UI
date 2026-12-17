import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import { IoClose } from 'react-icons/io5'
import axiosInstance from '../utils/axiosInterceptor'
import { USER_ROLES } from '../constants/roleConstants'

const useNavigationHandlers = (setsideMenu, sideMenu, profile) => {
  const navigate = useNavigate()

  const createNavigationHandler = (path) => () => {
    setsideMenu(!sideMenu)
    navigate(path)
  }

  const handleHome = () => {
    setsideMenu(!sideMenu)
    if (profile.role === USER_ROLES.SUPER_ADMIN) {
      navigate('/adminmodels')
    } else if (
      profile.role === USER_ROLES.ADMIN_MANAGER ||
      profile.role === USER_ROLES.MANAGER ||
      profile.role === USER_ROLES.COMPANY_ADMIN ||
      profile.role === USER_ROLES.SUB_ADMIN ||
      profile.role === USER_ROLES.STORE_ADMIN
    ) {
      navigate('/customertable')
    } else if (profile.role === USER_ROLES.TECHNICIAN) {
      navigate('/devicepickupdashboard')
    } else if (profile.role === USER_ROLES.LOGISTICS_ADMIN) {
      navigate('/logistics')
    }
  }

  const handleLogout = async () => {
    try {
      await axiosInstance.post('/api/userregistry/logout')
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      localStorage.clear()
      sessionStorage.clear()
      navigate('/')
    }
  }

  return {
    handleHome,
    handleTable: createNavigationHandler('/customertable'),
    handleGrade: createNavigationHandler('/gradepricingsheet'),
    handleProfile: createNavigationHandler('/profile'),
    handleRegister: createNavigationHandler('/registeruser'),
    handleStoreListing: createNavigationHandler('/storelisting'),
    handleCompanyListing: createNavigationHandler(
      // Sub Admin cannot add companies: open the list of assigned companies.
      profile.role === USER_ROLES.SUB_ADMIN ? '/companylistingdetails' : '/companylisting',
    ),
    handleTechnician: createNavigationHandler('/technicianwisereport'),
    handleStoreReport: createNavigationHandler('/storewisereport'),
    adminDashboard: createNavigationHandler('/admindashboard'),
    handlpickup: createNavigationHandler('/devicepickupdashboard'),
    handleLogistics: createNavigationHandler('/logistics'),
    handleBulkUploadHistory: createNavigationHandler('/bulkuploadhistory'),
    handleQuoteTracking: createNavigationHandler('/quotetrackingdashboard'),
    handleCouponManagement: createNavigationHandler('/coupondetails'),
    handleDynamicPricing: createNavigationHandler('/dynamic-pricing'),
    handlePayoutManagement: createNavigationHandler('/payout-management'),
    handleStorePayments: createNavigationHandler('/store-payments'),
    handlePayoutLimits: createNavigationHandler('/payout-limits'),
    handleModelManagement: createNavigationHandler('/model-management'),
    handleLogout,
  }
}

function SideMenu({ setsideMenu, sideMenu }) {
  const profile = JSON.parse(sessionStorage.getItem('profile'))

  const handlers = useNavigationHandlers(setsideMenu, sideMenu, profile)
  return (
    <>
      {(profile.role === USER_ROLES.SUPER_ADMIN ||
        profile.role === USER_ROLES.SUB_ADMIN ||
        profile.role === USER_ROLES.COMPANY_ADMIN ||
        profile.role === USER_ROLES.SUPER_ADMIN_UNICORN) && (
        <SuperAdminProfile sideMenu={sideMenu} setsideMenu={setsideMenu} profile={profile} {...handlers} />
      )}
      {(profile.role === USER_ROLES.ADMIN_MANAGER ||
        profile.role === USER_ROLES.MANAGER ||
        profile.role === USER_ROLES.ADMIN_MANAGER_UNICORN) && (
        <AdminManagerMenu sideMenu={sideMenu} setsideMenu={setsideMenu} {...handlers} />
      )}
      {profile.role === USER_ROLES.TECHNICIAN && (
        <TechnicianMenu sideMenu={sideMenu} setsideMenu={setsideMenu} {...handlers} />
      )}
      {profile.role === USER_ROLES.LOGISTICS_ADMIN && (
        <WarehouseMenu sideMenu={sideMenu} setsideMenu={setsideMenu} {...handlers} />
      )}
      {profile.role === USER_ROLES.ACCOUNTS_USER && (
        <AccountsMenu sideMenu={sideMenu} setsideMenu={setsideMenu} {...handlers} />
      )}
      {profile.role === USER_ROLES.STORE_ADMIN && (
        <StoreAdminMenu sideMenu={sideMenu} setsideMenu={setsideMenu} {...handlers} />
      )}
    </>
  )
}

SideMenu.propTypes = {
  setsideMenu: PropTypes.func.isRequired,
  sideMenu: PropTypes.bool,
}

// Slide-in side menu panel; slides fully off-screen (by its own width) when
// closed. Wide enough on tablets/laptops for every label to sit on one line.
const MENU_PANEL_CLASS =
  'menu fixed left-0 top-0 h-full w-[85vw] max-w-[295px] md:w-[275px] lg:w-[295px] bg-slate-300 z-50 ' +
  'flex flex-col overflow-y-auto overscroll-contain transition-all duration-950 ease-in '

// Panel and list shared by every role's menu. The close button sits in the
// top-right corner (16px from the top and right, inside the content box, so
// it never touches the scrollbar). It is held by a zero-height sticky strip:
// it stays visible while the list scrolls but takes no room, so the first
// item starts at the top, level with the button, with no empty band above.
const MenuPanel = ({ sideMenu, setsideMenu, children }) => (
  <div
    className={`${MENU_PANEL_CLASS}${
      sideMenu ? 'translate-x-0' : '-translate-x-full'
    }`}
    aria-hidden={!sideMenu}
  >
    <div className='sticky top-0 z-10 h-0'>
      <button
        type='button'
        aria-label='Close menu'
        onClick={() => setsideMenu(false)}
        tabIndex={sideMenu ? 0 : -1}
        className='absolute top-4 right-4 flex items-center justify-center w-9 h-9 rounded-md bg-slate-300 text-black hover:bg-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-600'
      >
        <IoClose size={26} />
      </button>
    </div>
    <ul className='list-none flex flex-col px-6 pt-5 pb-10 justify-start gap-[1.5vh] lg:gap-[2vh] w-full'>
      {children}
    </ul>
  </div>
)

const MenuItem = ({ onClick, children }) => (
  <li
    className='text-base sm:text-lg lg:text-[20px] font-[300] leading-snug cursor-pointer break-words md:whitespace-nowrap'
    onClick={onClick}
  >
    {children}
  </li>
)

const AdminManagerMenu = ({
  sideMenu,
  setsideMenu,
  handleHome,
  handleProfile,
  handleRegister,
  handlpickup,
  handleStoreReport,
  handleQuoteTracking,
  handleTechnician,
  adminDashboard,
  handlePayoutManagement,
  handleStorePayments,
  handlePayoutLimits,
  handleLogout,
}) => (
  <MenuPanel sideMenu={sideMenu} setsideMenu={setsideMenu}>
    <MenuItem onClick={handleHome}>Home</MenuItem>
    <MenuItem onClick={handleProfile}>Profile</MenuItem>
    <MenuItem onClick={handleRegister}>Register User</MenuItem>
    <MenuItem onClick={handlpickup}>Pickup & Cancel Device</MenuItem>
    <MenuItem onClick={handleStoreReport}>Store Report</MenuItem>
    <MenuItem onClick={handleQuoteTracking}>Quote Tracking</MenuItem>
    <MenuItem onClick={handleTechnician}>Technician Report</MenuItem>
    <MenuItem onClick={adminDashboard}>Admin Dashboard</MenuItem>
    <MenuItem onClick={handlePayoutManagement}>Customer Payouts</MenuItem>
    <MenuItem onClick={handleStorePayments}>Store Payments</MenuItem>
    <MenuItem onClick={handlePayoutLimits}>Payout Limits</MenuItem>
    <MenuItem onClick={handleLogout}>Logout</MenuItem>
  </MenuPanel>
)

const WarehouseMenu = ({
  sideMenu,
  setsideMenu,
  handleHome,
  handleProfile,
  handleLogistics,
  handleLogout,
}) => (
  <MenuPanel sideMenu={sideMenu} setsideMenu={setsideMenu}>
    <MenuItem onClick={handleHome}>Home</MenuItem>
    <MenuItem onClick={handleProfile}>Profile</MenuItem>
    <MenuItem onClick={handleLogistics}>Warehouse</MenuItem>
    <MenuItem onClick={handleLogout}>Logout</MenuItem>
  </MenuPanel>
)

const TechnicianMenu = ({ sideMenu, setsideMenu, handleHome, handleProfile, handleLogout }) => (
  <MenuPanel sideMenu={sideMenu} setsideMenu={setsideMenu}>
    <MenuItem onClick={handleHome}>Home</MenuItem>
    <MenuItem onClick={handleProfile}>Profile</MenuItem>
    <MenuItem onClick={handleLogout}>Logout</MenuItem>
  </MenuPanel>
)

const AccountsMenu = ({
  sideMenu,
  setsideMenu,
  handleStorePayments,
  handlePayoutManagement,
  handleProfile,
  handleLogout,
}) => (
  <MenuPanel sideMenu={sideMenu} setsideMenu={setsideMenu}>
    <MenuItem onClick={handleStorePayments}>Store Payments</MenuItem>
    <MenuItem onClick={handlePayoutManagement}>Customer Payouts</MenuItem>
    <MenuItem onClick={handleProfile}>Profile</MenuItem>
    <MenuItem onClick={handleLogout}>Logout</MenuItem>
  </MenuPanel>
)

const StoreAdminMenu = ({
  sideMenu,
  setsideMenu,
  handleHome,
  handlpickup,
  handleStorePayments,
  handlePayoutLimits,
  handleProfile,
  handleLogout,
}) => (
  <MenuPanel sideMenu={sideMenu} setsideMenu={setsideMenu}>
    <MenuItem onClick={handleHome}>Home</MenuItem>
    <MenuItem onClick={handlpickup}>Pickup & Cancel Device</MenuItem>
    <MenuItem onClick={handleStorePayments}>Store Payments</MenuItem>
    <MenuItem onClick={handlePayoutLimits}>Payout Limits</MenuItem>
    <MenuItem onClick={handleProfile}>Profile</MenuItem>
    <MenuItem onClick={handleLogout}>Logout</MenuItem>
  </MenuPanel>
)

const SuperAdminProfile = ({
  sideMenu,
  setsideMenu,
  profile,
  handleHome,
  handleProfile,
  handleGrade,
  handleRegister,
  handleStoreListing,
  handleStoreReport,
  handleTable,
  handleCompanyListing,
  handlpickup,
  handleLogistics,
  handleTechnician,
  adminDashboard,
  handleLogout,
  handleBulkUploadHistory,
  handleQuoteTracking,
  handleCouponManagement,
  handleDynamicPricing,
  handlePayoutManagement,
  handleStorePayments,
  handlePayoutLimits,
  handleModelManagement,
}) => {
  const isCompanyAdmin = profile.role === USER_ROLES.COMPANY_ADMIN
  const isSuperAdmin = profile.role === USER_ROLES.SUPER_ADMIN
  // Sub Admin: their assigned companies. Settings shared by every company
  // (pricing, coupons, dynamic pricing, warehouse) stay with Super Admin.
  const isSubAdmin = profile.role === USER_ROLES.SUB_ADMIN
  const showsGlobalSettings = !isCompanyAdmin && !isSubAdmin
  return (
    <MenuPanel sideMenu={sideMenu} setsideMenu={setsideMenu}>
      <MenuItem onClick={handleHome}>Home</MenuItem>
      <MenuItem onClick={handleProfile}>Profile</MenuItem>
      {showsGlobalSettings && <MenuItem onClick={handleGrade}>Grade Pricing</MenuItem>}
      <MenuItem onClick={handleRegister}>Register User</MenuItem>
      <MenuItem onClick={handleBulkUploadHistory}>Bulk Upload History</MenuItem>
      <MenuItem onClick={handleStoreListing}>Store Listing</MenuItem>
      <MenuItem onClick={handleStoreReport}>Store Report</MenuItem>
      <MenuItem onClick={handlePayoutManagement}>Customer Payouts</MenuItem>
      <MenuItem onClick={handleStorePayments}>Store Payments</MenuItem>
      <MenuItem onClick={handlePayoutLimits}>Payout Limits</MenuItem>
      <MenuItem onClick={handleQuoteTracking}>Quote Tracking</MenuItem>
      {showsGlobalSettings && <MenuItem onClick={handleCouponManagement}>Coupon Management</MenuItem>}
      <MenuItem onClick={handleTable}>Customer Table</MenuItem>
      {!isCompanyAdmin && (
        <MenuItem onClick={handleCompanyListing}>
          {isSubAdmin ? 'My Companies' : 'Company Listing'}
        </MenuItem>
      )}
      {showsGlobalSettings && <MenuItem onClick={handleDynamicPricing}>Dynamic Pricing</MenuItem>}
      <MenuItem onClick={handlpickup}>Pickup & Cancel Device</MenuItem>
      {isSuperAdmin && <MenuItem onClick={handleModelManagement}>Model Management</MenuItem>}
      {isSuperAdmin && <MenuItem onClick={handleLogistics}>Warehouse & Logistics</MenuItem>}
      <MenuItem onClick={handleTechnician}>Technician Report</MenuItem>
      <MenuItem onClick={adminDashboard}>Admin Dashboard</MenuItem>
      <MenuItem onClick={handleLogout}>Logout</MenuItem>
    </MenuPanel>
  )
}

MenuPanel.propTypes = {
  sideMenu: PropTypes.bool,
  setsideMenu: PropTypes.func,
  children: PropTypes.node,
}

MenuItem.propTypes = {
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node,
}

AdminManagerMenu.propTypes = {
  sideMenu: PropTypes.bool,
  handleHome: PropTypes.func,
  handleProfile: PropTypes.func,
  handleRegister: PropTypes.func,
  handlpickup: PropTypes.func,
  handleStoreReport: PropTypes.func,
  handleQuoteTracking: PropTypes.func,
  handleTechnician: PropTypes.func,
  adminDashboard: PropTypes.func,
  handleLogout: PropTypes.func,
}

WarehouseMenu.propTypes = {
  sideMenu: PropTypes.bool,
  handleHome: PropTypes.func,
  handleProfile: PropTypes.func,
  handleLogistics: PropTypes.func,
  handleLogout: PropTypes.func,
}

TechnicianMenu.propTypes = {
  sideMenu: PropTypes.bool,
  handleHome: PropTypes.func,
  handleProfile: PropTypes.func,
  handleLogout: PropTypes.func,
}

SuperAdminProfile.propTypes = {
  sideMenu: PropTypes.bool,
  profile: PropTypes.object,
  handleHome: PropTypes.func,
  handleProfile: PropTypes.func,
  handleGrade: PropTypes.func,
  handleRegister: PropTypes.func,
  handleStoreListing: PropTypes.func,
  handleStoreReport: PropTypes.func,
  handleTable: PropTypes.func,
  handleCompanyListing: PropTypes.func,
  handlpickup: PropTypes.func,
  handleLogistics: PropTypes.func,
  handleTechnician: PropTypes.func,
  adminDashboard: PropTypes.func,
  handleLogout: PropTypes.func,
  handleBulkUploadHistory: PropTypes.func,
  handleQuoteTracking: PropTypes.func,
  handleCouponManagement: PropTypes.func,
  handleDynamicPricing: PropTypes.func,
  handleModelManagement: PropTypes.func,
}

export default SideMenu
