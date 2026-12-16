// Company tab keys (focus company / other companies) and filter choices per tab.
export const FOCUS_TAB = 'focus'
export const OTHERS_TAB = 'others'

// Filter choices for the open tab: on the focus tab there is only one company,
// so the Company filter is hidden; on the other tab the focus company and its
// stores are left out.
export const optionsForTab = (options, tab, focusId) => {
  if (!focusId) {
    return options
  }
  const inTab = (companyId) =>
    tab === FOCUS_TAB ? String(companyId) === focusId : String(companyId) !== focusId
  return {
    ...options,
    canFilterCompany: tab === FOCUS_TAB ? false : options.canFilterCompany,
    companies: (options.companies || []).filter((row) => inTab(row.value ?? row._id)),
    stores: (options.stores || []).filter((row) => !row.companyId || inTab(row.companyId)),
  }
}
