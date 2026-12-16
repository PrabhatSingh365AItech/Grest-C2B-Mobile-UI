import axios from 'axios'
import toast from 'react-hot-toast'
import { formatInr } from './payoutLimitHelpers'

// Shared by the limit request lists (Requests tab and a Sale User's own
// requests): table look, filters, dates and the list / cancel requests.

// Same table look as Customer Payouts.
export const TH_CLASS = 'px-4 py-2 text-sm font-medium md:px-6 md:py-3 md:text-base whitespace-nowrap text-center'
export const TD_CLASS = 'px-4 py-2 text-sm text-center md:px-6 md:py-3 md:text-base'
export const rowBackground = (index) => (index % 2 === 0 ? 'bg-gray-200' : 'bg-white')

// "All" first: the list opens with every request.
export const REQUEST_FILTERS = [
  ['', 'All'],
  ['open', 'Pending'],
  ['APPROVED', 'Approved'],
  ['REJECTED', 'Rejected'],
]

export const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

// GET one of the payout-limit lists (path under /api/payout-config/);
// resolves to the response's data object, or {}.
export const getLimitList = async (path, params) => {
  const token = sessionStorage.getItem('authToken')
  const response = await axios.get(`${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/${path}`, {
    headers: { Authorization: token },
    params,
  })
  return response.data?.data || {}
}

// Cancels the user's own request after a confirmation; calls onCancelled
// when the server accepted it.
export const cancelLimitRequest = async (request, onCancelled) => {
  if (!window.confirm(`Cancel your request for ${formatInr(request.amount)}?`)) {
    return
  }
  try {
    const token = sessionStorage.getItem('authToken')
    await axios.post(
      `${import.meta.env.VITE_REACT_APP_ENDPOINT}/api/payout-config/limit-requests/${request._id}/cancel`,
      {},
      { headers: { Authorization: token } }
    )
    toast.success('Request cancelled')
    onCancelled()
  } catch (requestError) {
    toast.error(requestError.response?.data?.message || 'Could not cancel the request')
  }
}
