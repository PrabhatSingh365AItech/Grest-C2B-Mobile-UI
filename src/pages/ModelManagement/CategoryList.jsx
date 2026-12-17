import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiEdit2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import CategoryFormModal from './CategoryFormModal'
import ModelManagementShell from './components/ModelManagementShell'
import { BTN_PRIMARY, CARD, getCategoryIcon } from './constants'
import { getCategories } from '../../services/modelManagementService'

const CategoryList = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const navigate = useNavigate()

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const { data } = await getCategories()
      setCategories(data.data || [])
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to fetch categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  return (
    <ModelManagementShell
      title='Model Management - Categories'
      breadcrumb={[{ label: 'Model Management' }]}
      loading={loading}
    >
      <div className='mb-6 flex justify-end'>
        <button
          type='button'
          onClick={() => {
            setSelectedCategory(null)
            setModalOpen(true)
          }}
          className={BTN_PRIMARY}
        >
          + Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <p className={`${CARD} p-10 text-center text-gray-500`}>No categories found</p>
      ) : (
        <div className='grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4'>
          {categories.map((category) => (
            <div
              key={category._id}
              onClick={() => navigate(`/model-management/${category.categoryCode}`)}
              className={`${CARD} relative cursor-pointer border border-transparent p-5 text-center transition hover:border-primary hover:bg-rose-50`}
            >
              <button
                type='button'
                onClick={(event) => {
                  event.stopPropagation()
                  setSelectedCategory(category)
                  setModalOpen(true)
                }}
                className='absolute right-3 top-3 rounded-full bg-white p-1.5 text-gray-500 hover:bg-primary hover:text-white'
                aria-label={`Edit ${category.categoryName}`}
              >
                <FiEdit2 size={18} />
              </button>
              <img
                src={getCategoryIcon(category)}
                alt={category.categoryName}
                className='mx-auto h-16 w-16 object-contain'
                onError={(event) => {
                  event.currentTarget.src = getCategoryIcon({ categoryCode: 'CTG1' })
                }}
              />
              <p className='mt-3 font-semibold text-gray-800'>{category.categoryName}</p>
              <p className='text-xs text-gray-400'>{category.categoryCode}</p>
            </div>
          ))}
        </div>
      )}

      <CategoryFormModal
        open={modalOpen}
        category={selectedCategory}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchCategories}
      />
    </ModelManagementShell>
  )
}

export default CategoryList
