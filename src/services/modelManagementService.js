import axiosInstance from '../utils/axiosInterceptor'

export const MODEL_PHOTO_KEYS = ['front', 'back', 'upFront', 'downFront']

export const buildCategoryPayload = ({ categoryName, categoryIcon }, category) => {
  const formData = new FormData()
  formData.append('categoryName', (categoryName || '').trim())
  if (category?.categoryCode) {
    formData.append('categoryCode', category.categoryCode)
  }
  if (categoryIcon) {
    formData.append('categoryIcon', categoryIcon)
  }
  return formData
}

export const buildBrandPayload = ({ brandName, deviceType, brandImage }, brand) => {
  const formData = new FormData()
  if (brand?._id) {
    formData.append('brandId', brand._id)
  }
  formData.append('brandName', (brandName || '').trim())
  formData.append('deviceType', deviceType || '')
  if (brandImage) {
    formData.append('brandImage', brandImage)
  }
  return formData
}

export const buildModelPayload = ({ name, series, variants, photos }, { brandId, categoryCode }) => {
  const formData = new FormData()
  formData.append('brandId', brandId)
  formData.append('type', categoryCode)
  formData.append('name', (name || '').trim())
  formData.append('series', series || '')
  formData.append('variants', JSON.stringify(variants || []))
  for (const key of MODEL_PHOTO_KEYS) {
    const photo = photos?.[key]
    if (photo && typeof photo !== 'string') {
      formData.append(key, photo)
    }
  }
  return formData
}

export const getCategories = () => axiosInstance.get('/api/category/getAll')

export const addCategory = (formData) => axiosInstance.post('/api/category/add', formData)

export const updateCategory = (formData) => axiosInstance.post('/api/category/update', formData)

export const getBrands = (deviceType) =>
  axiosInstance.get('/api/brands/getBrands', { params: { deviceType } })

export const addBrand = (formData) => axiosInstance.post('/api/brands/add-brand', formData)

export const updateBrand = (formData) => axiosInstance.post('/api/brands/update', formData)

export const getAdminModels = (params) =>
  axiosInstance.get('/api/brands/admin/models', { params })

export const addModel = (formData) =>
  axiosInstance.post('/api/brands/add-model', formData)

export const updateModel = (id, formData) =>
  axiosInstance.post(`/api/brands/model/${id}`, formData)

export default {
  MODEL_PHOTO_KEYS,
  buildCategoryPayload,
  buildBrandPayload,
  buildModelPayload,
  getCategories,
  addCategory,
  updateCategory,
  getBrands,
  addBrand,
  updateBrand,
  getAdminModels,
  addModel,
  updateModel,
}
