// User role constants
export const USER_ROLES = {
  SUPER_ADMIN: 'Super Admin',
  SUB_ADMIN: 'Sub Admin',
  COMPANY_ADMIN: 'Company Admin',
  LOGISTICS_ADMIN: 'Logistics Admin',
  ADMIN_MANAGER: 'Admin Manager',
  MANAGER: 'Manager',
  STORE_ADMIN: 'Store Admin',
  ACCOUNTS_USER: 'Accounts User',
  TECHNICIAN: 'Technician',
  SALE_USER: 'Sale User',
  SUPER_ADMIN_UNICORN: 'Super_Admin_Unicorn',
  ADMIN_MANAGER_UNICORN: 'Admin_Manager_Unicorn'
}

// Super Admin, or a Sub Admin (Super Admin's powers, limited to the companies
// Super Admin assigned; the backend enforces the limit).
export const actsAsSuperAdmin = (role) =>
  role === USER_ROLES.SUPER_ADMIN || role === USER_ROLES.SUB_ADMIN

// Sub Admin's companies from the login profile: [{ _id, name }].
export const assignedCompaniesOf = (profile) =>
  profile?.role === USER_ROLES.SUB_ADMIN ? profile.assignedCompanies || [] : []
