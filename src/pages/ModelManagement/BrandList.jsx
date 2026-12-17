import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FiEdit2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import BrandFormModal from './BrandFormModal'
import ModelManagementShell from './components/ModelManagementShell'
import { BTN_PRIMARY, CARD, getBrandLogo, INPUT } from './constants'
import { getBrands, getCategories } from '../../services/modelManagementService'

const BrandList = () => {
  const { category } = useParams()
  const navigate = useNavigate()
  const [categoryName, setCategoryName] = useState(category)
  const [brands, setBrands] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedBrand, setSelectedBrand] = useState(null)

  const fetchBrands = useCallback(async () => {
    setLoading(true)
    try {
      const [{ data: categoryResponse }, { data: brandResponse }] = await Promise.all([
        getCategories(),
        getBrands(category),
      ])
      const matchedCategory = (categoryResponse.data || []).find((item) => item.categoryCode === category)
      setCategoryName(matchedCategory?.categoryName || category)
      setBrands(brandResponse.data || [])
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to fetch brands')
    } finally {
      setLoading(false)
    }
  }, [category])

  useEffect(() => {
    fetchBrands()
  }, [fetchBrands])

  const filteredBrands = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) {
      return brands
    }
    return brands.filter((brand) => brand.name?.toLowerCase().includes(term))
  }, [brands, search])

  return (
    <ModelManagementShell
      title={`Brands - ${categoryName}`}
      breadcrumb={[
        { label: 'Model Management', to: '/model-management' },
        { label: categoryName },
      ]}
      backTo='/model-management'
      loading={loading}
    >
      <div className={`${CARD} mb-5 flex flex-wrap items-center justify-between gap-3 p-3 md:p-4`}>
        <input
          type='search'
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder='Search brand'
          className={`${INPUT} w-full sm:w-64`}
        />
        <button
          type='button'
          onClick={() => {
            setSelectedBrand(null)
            setModalOpen(true)
          }}
          className={BTN_PRIMARY}
        >
          + Add Brand
        </button>
      </div>

      {filteredBrands.length === 0 ? (
        <p className={`${CARD} p-10 text-center text-gray-500`}>No brands found</p>
      ) : (
        <div className='grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4'>
          {filteredBrands.map((brand) => (
            <div
              key={brand._id}
              onClick={() => navigate(`/model-management/${category}/${brand._id}`)}
              className={`${CARD} relative cursor-pointer border border-transparent p-5 text-center transition hover:border-primary hover:bg-rose-50`}
            >
              <button
                type='button'
                onClick={(event) => {
                  event.stopPropagation()
                  setSelectedBrand(brand)
                  setModalOpen(true)
                }}
                className='absolute right-3 top-3 rounded-full bg-white p-1.5 text-gray-500 hover:bg-primary hover:text-white'
                aria-label={`Edit ${brand.name}`}
              >
                <FiEdit2 size={18} />
              </button>
              <img
                src={getBrandLogo(brand)}
                alt={brand.name}
                className='mx-auto h-16 w-16 object-contain'
                onError={(event) => {
                  event.currentTarget.src = '/Grest_Logo.jpg'
                }}
              />
              <p className='mt-3 font-semibold text-gray-800'>{brand.name}</p>
            </div>
          ))}
        </div>
      )}

      <BrandFormModal
        open={modalOpen}
        brand={selectedBrand}
        deviceType={category}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchBrands}
      />
    </ModelManagementShell>
  )
}

export default BrandList
