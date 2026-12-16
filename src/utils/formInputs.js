// Small helpers for form inputs.

// Chrome changes a focused number input's value when the mouse wheel turns
// over it, which can silently save a wrong amount. Use as onWheel on
// <input type="number">: the field loses focus, so the wheel scrolls the
// page and the value stays as typed.
export const blurOnWheel = (event) => {
  event.currentTarget.blur()
}

// Indian mobile number: 10 digits starting with 6-9 (same rule as the
// backend's validationUtils mobile check).
export const INDIAN_MOBILE_PATTERN = '[6-9][0-9]{9}'
const INDIAN_MOBILE_REGEX = new RegExp(`^${INDIAN_MOBILE_PATTERN}$`)

export const MOBILE_NUMBER_MESSAGE =
  'Enter a valid 10-digit mobile number (digits only, starting with 6-9)'

export const isValidIndianMobile = (value) =>
  INDIAN_MOBILE_REGEX.test(String(value || ''))

// Keeps digits only. A pasted "+91 98765 43210" or "098765 43210" becomes
// "9876543210"; anything else is kept as typed (digits only) so a wrong
// length is shown as an error instead of being cut silently.
export const toMobileDigits = (value) => {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2)
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1)
  }
  return digits
}
