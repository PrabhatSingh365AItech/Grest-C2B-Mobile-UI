import React, { useEffect, useState } from 'react'
import { IoMdPerson } from 'react-icons/io'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../utils/axiosInterceptor'
import NotificationBell from './NotificationBell/NotificationBell'
const currentDomain = window.location.origin
const DEFAULT_LOGO = '/Grest_Logo.jpg'
const BUYBACK_LOGO = '/Grest_Logo_2.jpg' // Use your actual buyback logo

const isBuybackDomain = currentDomain === import.meta.env.VITE_BUYBACK_URL
const GREST_LOGO = isBuybackDomain ? BUYBACK_LOGO : DEFAULT_LOGO

function AdminNavbar({ setsideMenu, sideMenu }) {
  const [showLogout, setShowLogout] = useState(false)
  const navigate = useNavigate()
  const [userName, setUserName] = useState()

  // Width of the page's vertical scrollbar (0 when the page does not scroll).
  // `w-screen` (100vw) includes the scrollbar, which pushed the logo under it;
  // subtracting this keeps the right padding equal to the left padding.
  const [scrollbarWidth, setScrollbarWidth] = useState(0)

  useEffect(() => {
    const LoggedInUser = JSON.parse(sessionStorage.getItem('profile'))
    setUserName(LoggedInUser?.name)
  }, [])

  useEffect(() => {
    const measure = () =>
      setScrollbarWidth(
        Math.max(0, window.innerWidth - document.documentElement.clientWidth),
      )
    measure()
    window.addEventListener('resize', measure)
    // The scrollbar also appears/disappears when page content (e.g. a table)
    // loads, without any window resize.
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(document.body)
    return () => {
      window.removeEventListener('resize', measure)
      observer?.disconnect()
    }
  }, [])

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

  return (
    <>
      <div
        className='flex items-center justify-between h-20 px-4 py-0 bg-white box-border'
        style={{ width: `calc(100vw - ${scrollbarWidth}px)` }}
      >
        {/* Opens the side menu. While the menu is open it is hidden: the
            panel shows its own close (X) button at its top-right corner. */}
        <button
          type='button'
          aria-label='Open menu'
          aria-expanded={!!sideMenu}
          className={
            'flex justify-between hamburger flex-col w-[32px] h-[25px] cursor-pointer z-[100] transition-opacity ease-in-out duration-300 ' +
            (sideMenu ? 'opacity-0 pointer-events-none' : 'opacity-100')
          }
          onClick={() => setsideMenu(!sideMenu)}
          tabIndex={sideMenu ? -1 : 0}
        >
          <span className='w-full line1 h-[3px] bg-black'></span>
          <span className='line2 w-full h-[3px] bg-black'></span>
          <span className='line3 w-full h-[3px] bg-black'></span>
        </button>

        {/* Admin Section with Logout */}
        <div className='flex items-center right relative'>
          <div className='mr-3'>
            <NotificationBell />
          </div>
          <div
            className='flex items-center admin w-[200px] cursor-pointer relative'
            onClick={() => setShowLogout(!showLogout)}
          >
            <IoMdPerson size={30} />
            <span>{userName}</span>
          </div>
          {showLogout && (
            <div className='absolute top-12 right-30 bg-white border shadow-md px-4 py-2 rounded-md'>
              <button
                onClick={handleLogout}
                className='text-red-500 hover:text-red-700'
              >
                Logout
              </button>
            </div>
          )}
          <img className='w-28' src={GREST_LOGO} alt='' />
        </div>
      </div>
    </>
  )
}
export default AdminNavbar
