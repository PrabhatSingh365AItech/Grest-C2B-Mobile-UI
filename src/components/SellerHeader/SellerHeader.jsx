import { useNavigate } from 'react-router-dom'
import ProfileBox from '../ProfileBox/ProfileBox'

const GREST_LOGO =
  window.location.origin === import.meta.env.VITE_BUYBACK_URL ? '/Grest_Logo_2.jpg' : '/Grest_Logo.jpg'

// Same header as the Sale User's other screens (logo left, profile right).
const SellerHeader = () => {
  const navigate = useNavigate()
  return (
    <div className='flex items-center w-full h-16 py-4 bg-white border-b-2 HEADER'>
      <div className='flex min-w-0 items-center justify-between w-full pl-2 pr-1 sm:pr-2'>
        <img
          onClick={() => navigate('/selectdevicetype')}
          className='w-24 shrink-0 cursor-pointer min-[400px]:w-28 sm:w-40'
          src={GREST_LOGO}
          alt='app logo'
        />
        <ProfileBox />
      </div>
    </div>
  )
}

export default SellerHeader
