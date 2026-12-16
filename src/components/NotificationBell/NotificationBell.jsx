import { useCallback, useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import { IoMdNotifications, IoMdNotificationsOutline } from 'react-icons/io'
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  notificationTargetPath,
} from '../../services/notificationService'

// Bell button; the open state adds a highlight.
const BELL_BUTTON_CLASS =
  'relative flex items-center justify-center w-10 h-10 rounded-full text-gray-700 transition-colors ' +
  'hover:bg-gray-100 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary '

// Unread count bubble on the bell.
const UNREAD_BADGE_CLASS =
  'absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center ' +
  'text-[10px] font-bold leading-none text-white bg-primary rounded-full ring-2 ring-white'

// Dropdown panel: full width on phones, a 24rem panel under the bell from sm up.
const PANEL_CLASS =
  'fixed left-2 right-2 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-96 ' +
  'bg-white border border-gray-200 shadow-xl rounded-lg overflow-hidden z-[200]'

const POLL_INTERVAL_MS = 30000

// Compact relative time, e.g. "just now", "5m", "3h", "2d".
const timeAgo = (value) => {
  if (!value) {
    return ''
  }
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000)
  if (seconds < 60) {
    return 'just now'
  }
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    return `${minutes}m`
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return `${hours}h`
  }
  return `${Math.floor(hours / 24)}d`
}

// pollIntervalMs: how often the unread count is refreshed while the page is
// open. 0 = only once when the page opens (or is refreshed).
const NotificationBell = ({ pollIntervalMs = POLL_INTERVAL_MS }) => {
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  const hasToken = Boolean(sessionStorage.getItem('authToken'))

  const refreshUnread = useCallback(async () => {
    if (!hasToken) {
      return
    }
    try {
      setUnreadCount(await fetchUnreadCount())
    } catch {
      // Bell failures are non-critical; the interceptor already surfaces auth errors.
    }
  }, [hasToken])

  const loadList = useCallback(async () => {
    setLoading(true)
    try {
      const data = await fetchNotifications({ limit: 20 })
      setItems(data.items || [])
      setUnreadCount(data.unreadCount || 0)
    } catch {
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Unread count: once when the page opens, then (if asked) every interval.
  useEffect(() => {
    if (!hasToken) {
      return undefined
    }
    refreshUnread()
    if (!pollIntervalMs) {
      return undefined
    }
    const timer = setInterval(refreshUnread, pollIntervalMs)
    return () => clearInterval(timer)
  }, [hasToken, refreshUnread, pollIntervalMs])

  // Close on outside click or Escape.
  useEffect(() => {
    const onClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  const toggle = () => {
    const next = !open
    setOpen(next)
    if (next) {
      loadList()
    }
  }

  const onItemClick = (item) => {
    if (!item.read) {
      setItems((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, read: true } : n)),
      )
      setUnreadCount((count) => Math.max(0, count - 1))
      markNotificationRead(item._id).catch(refreshUnread)
    }
    setOpen(false)
    const target = notificationTargetPath(item)
    if (target) {
      navigate(target)
    }
  }

  const viewAll = () => {
    setOpen(false)
    navigate('/notifications')
  }

  const onMarkAll = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
    try {
      await markAllNotificationsRead()
    } catch {
      refreshUnread()
    }
  }

  if (!hasToken) {
    return null
  }

  let listContent
  if (loading) {
    listContent = (
      <div className='px-4 py-8 text-sm text-center text-gray-500'>
        Loading…
      </div>
    )
  } else if (items.length === 0) {
    listContent = (
      <div className='flex flex-col items-center gap-2 px-4 py-10 text-center text-gray-500'>
        <IoMdNotificationsOutline size={36} className='text-gray-300' />
        <span className='text-sm'>You are all caught up</span>
      </div>
    )
  } else {
    listContent = items.map((item) => (
      <button
        type='button'
        key={item._id}
        onClick={() => onItemClick(item)}
        className={
          'flex w-full gap-3 text-left px-4 py-3 border-b border-gray-100 last:border-b-0 transition-colors hover:bg-gray-50 ' +
          (item.read ? 'bg-white' : 'bg-rose-50/60')
        }
      >
        <span
          aria-hidden='true'
          className={'mt-1.5 h-2 w-2 shrink-0 rounded-full ' + (item.read ? 'bg-transparent' : 'bg-primary')}
        />
        <span className='min-w-0 flex-1'>
          <span className='flex items-start justify-between gap-2'>
            <span className={'text-sm text-gray-900 ' + (item.read ? 'font-normal' : 'font-semibold')}>
              {item.title}
            </span>
            <span className='text-[11px] text-gray-400 whitespace-nowrap'>
              {timeAgo(item.createdAt)}
            </span>
          </span>
          {item.body && (
            <span className='mt-0.5 block text-xs leading-snug text-gray-600'>{item.body}</span>
          )}
        </span>
      </button>
    ))
  }

  return (
    <div ref={containerRef} className='relative flex items-center'>
      <button
        type='button'
        onClick={toggle}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        title='Notifications'
        className={BELL_BUTTON_CLASS + (open ? 'bg-gray-100 text-primary' : '')}
      >
        {unreadCount > 0 ? <IoMdNotifications size={26} /> : <IoMdNotificationsOutline size={26} />}
        {unreadCount > 0 && (
          <span className={UNREAD_BADGE_CLASS}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className={PANEL_CLASS}>
          <div className='flex items-center justify-between px-4 py-3 border-b border-gray-200'>
            <span className='flex items-center gap-2'>
              <span className='font-semibold text-sm text-gray-900'>Notifications</span>
              {unreadCount > 0 && (
                <span className='px-2 py-0.5 text-[11px] font-semibold text-primary bg-rose-50 rounded-full'>
                  {unreadCount} new
                </span>
              )}
            </span>
            {unreadCount > 0 && (
              <button
                type='button'
                onClick={onMarkAll}
                className='text-xs font-medium text-primary hover:underline'
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className='max-h-[60vh] sm:max-h-96 overflow-y-auto'>{listContent}</div>

          <button
            type='button'
            onClick={viewAll}
            className='w-full px-4 py-2.5 text-sm font-medium text-primary border-t border-gray-200 hover:bg-gray-50'
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  )
}

NotificationBell.propTypes = {
  pollIntervalMs: PropTypes.number,
}

export default NotificationBell
