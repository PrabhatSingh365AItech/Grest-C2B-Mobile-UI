import PropTypes from 'prop-types'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BeatLoader } from 'react-spinners'
import AdminNavbar from '../../../components/Admin_Navbar'
import SideMenu from '../../../components/SideMenu'

const ModelManagementShell = ({ title, breadcrumb = [], backTo, loading, children }) => {
  const [sideMenu, setsideMenu] = useState(false)
  const navigate = useNavigate()

  return (
    <div className='min-h-screen pb-8 bg-[#F5F4F9]'>
      <AdminNavbar setsideMenu={setsideMenu} sideMenu={sideMenu} />
      <SideMenu setsideMenu={setsideMenu} sideMenu={sideMenu} />

      <main className='mx-auto max-w-[1600px] px-3 sm:px-4 md:px-6 mt-4 md:mt-8'>
        {backTo && (
          <button
            type='button'
            onClick={() => navigate(backTo)}
            className='mb-4 inline-flex items-center gap-2 rounded-[0.55rem] bg-primary px-3 py-1.5 text-sm font-medium text-white hover:opacity-90'
          >
            ← Back
          </button>
        )}

        <nav className='mb-1 flex flex-wrap items-center gap-2 text-sm text-gray-500'>
          {breadcrumb.map((item, index) => (
            <span key={`${item.label}-${index}`} className='flex items-center gap-2'>
              {index > 0 && <span>/</span>}
              {item.to ? (
                <button type='button' onClick={() => navigate(item.to)}                   className='font-medium text-primary hover:underline'>
                  {item.label}
                </button>
              ) : (
                <span className='font-medium text-gray-700'>{item.label}</span>
              )}
            </span>
          ))}
        </nav>

        <h1 className='mb-5 text-2xl md:text-3xl font-bold text-gray-800'>{title}</h1>

        {loading && (
          <div className='fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-50'>
            <BeatLoader color='var(--primary-color)' size={15} />
          </div>
        )}

        {children}
      </main>
    </div>
  )
}

ModelManagementShell.propTypes = {
  title: PropTypes.string.isRequired,
  breadcrumb: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string,
      to: PropTypes.string,
    }),
  ),
  backTo: PropTypes.string,
  loading: PropTypes.bool,
  children: PropTypes.node,
}

export default ModelManagementShell
