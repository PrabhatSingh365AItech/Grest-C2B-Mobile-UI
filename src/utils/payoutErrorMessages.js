const getResponseMessage = (error) =>
  error?.response?.data?.message || error?.response?.data?.msg

export const getSellNowErrorMessage = (error) =>
  getResponseMessage(error) ||
  'Unable to complete the sale. Please try again.'

// The request got no answer at all (slow server, timeout or no internet).
export const isNoResponseError = (error) => Boolean(error) && !error.response

const getNoResponseMessage = (error) =>
  error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')
    ? 'The server is taking too long to respond. Please wait a moment and try again.'
    : 'Could not connect. Please check your internet connection and try again.'

// Message for the customer payment link when submitting details fails:
// the backend's own message (validation, expired link, ...) when there is
// one, otherwise a clear timeout / connection message.
export const getPayoutSubmitError = (error, fallback) =>
  isNoResponseError(error)
    ? getNoResponseMessage(error)
    : getResponseMessage(error) || fallback

export const getVpaVerificationError = (error, uatTestVpa = '') => {
  const message = getPayoutSubmitError(error, 'Unable to verify UPI ID')
  if (uatTestVpa && /vpa not available/i.test(message)) {
    return `${message}. For UAT testing, use ${uatTestVpa}.`
  }
  return message
}
