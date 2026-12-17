import imageCompression from 'browser-image-compression'

export const STORAGE_OPTIONS = ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB']
export const RAM_OPTIONS = ['2 GB', '4 GB', '6 GB', '8 GB', '12 GB', '16 GB']
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

const CATEGORY_NAME_PATTERN = /^[A-Za-z0-9 ]+$/
const BRAND_NAME_PATTERN = /^[A-Za-z0-9 &.-]+$/
const MODEL_NAME_PATTERN = /^[A-Za-z0-9 &.()+\-/]+$/
const STORAGE_PATTERN = /^(\d+(?:\.\d+)?)\s*(GB|TB)$/i
const RAM_PATTERN = /^(\d+(?:\.\d+)?)\s*GB$/i

const value = (field) => (typeof field === 'string' ? field.trim() : field || '')

const validateName = (name, { min, max, pattern, requiredMessage, lengthMessage, patternMessage }) => {
  if (!name) {
    return requiredMessage
  }
  if (name.length < min || name.length > max) {
    return lengthMessage
  }
  if (!pattern.test(name)) {
    return patternMessage
  }
  return undefined
}

export const validateImageFile = (file) => {
  if (!file || typeof file === 'string') {
    return undefined
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only jpg, png and webp images are allowed'
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return 'Image must be 2 MB or smaller'
  }
  return undefined
}

export const compressImageFile = async (file) => {
  if (!file || typeof file === 'string') {
    return file
  }
  return imageCompression(file, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1600,
    useWebWorker: true,
  })
}

export const getApiError = (error) => ({
  status: error?.response?.status,
  message: error?.response?.data?.message || error?.message || 'Something went wrong',
  errors: error?.response?.data?.errors || {},
})

export const validateCategoryForm = ({ values, requireImage = false }) => {
  const errors = {}
  const name = value(values.categoryName)
  const nameError = validateName(name, {
    min: 2,
    max: 30,
    pattern: CATEGORY_NAME_PATTERN,
    requiredMessage: 'Category name is required',
    lengthMessage: 'Use 2 to 30 characters',
    patternMessage: 'Only letters, numbers and spaces are allowed',
  })

  if (nameError) {
    errors.categoryName = nameError
  }
  if (requireImage && !values.categoryIcon) {
    errors.categoryIcon = 'Category icon is required'
  }
  const iconError = validateImageFile(values.categoryIcon)
  if (iconError) {
    errors.categoryIcon = iconError
  }

  return errors
}

export const validateBrandForm = ({ values, requireImage = false }) => {
  const errors = {}
  const name = value(values.brandName)
  const nameError = validateName(name, {
    min: 2,
    max: 50,
    pattern: BRAND_NAME_PATTERN,
    requiredMessage: 'Brand name is required',
    lengthMessage: 'Use 2 to 50 characters',
    patternMessage: 'Only letters, numbers, space, &, - and . are allowed',
  })

  if (nameError) {
    errors.brandName = nameError
  }
  if (!value(values.deviceType)) {
    errors.deviceType = 'Category is required'
  }
  if (requireImage && !values.brandImage) {
    errors.brandImage = 'Brand logo is required'
  }
  const logoError = validateImageFile(values.brandImage)
  if (logoError) {
    errors.brandImage = logoError
  }

  return errors
}

const validateVariant = (variant, requireRam) => {
  const errors = {}
  const storage = value(variant.storage)
  const ram = value(variant.RAM)

  if (!storage) {
    errors.storage = 'Storage is required'
  } else if (!STORAGE_PATTERN.test(storage)) {
    errors.storage = 'Use a value like 128 GB or 1 TB'
  }

  if (requireRam && !ram) {
    errors.RAM = 'RAM is required'
  } else if (ram && !RAM_PATTERN.test(ram)) {
    errors.RAM = 'Use a value like 4 GB'
  }

  return errors
}

const validateVariants = (variants, requireRam) => {
  const variantErrors = variants.map((variant) => validateVariant(variant, requireRam))
  const seen = new Set()

  variants.forEach((variant, index) => {
    const key = `${value(variant.storage).toUpperCase()}|${value(variant.RAM).toUpperCase()}`
    if (seen.has(key)) {
      variantErrors[index] = {
        ...variantErrors[index],
        storage: 'Duplicate storage and RAM combination',
      }
    }
    seen.add(key)
  })

  if (!variantErrors.some((item) => Object.keys(item).length)) {
    return undefined
  }
  return variantErrors
}

const validatePhotos = (photos, requireFrontPhoto) => {
  const errors = {}

  if (requireFrontPhoto && !photos.front) {
    errors.front = 'Front photo is required'
  }
  for (const field of ['front', 'back', 'upFront', 'downFront']) {
    const imageError = validateImageFile(photos[field])
    if (imageError) {
      errors[field] = imageError
    }
  }

  return errors
}

export const validateModelForm = ({ values, requireRam = false, requireFrontPhoto = true }) => {
  const errors = {}
  const name = value(values.name)
  const nameError = validateName(name, {
    min: 2,
    max: 100,
    pattern: MODEL_NAME_PATTERN,
    requiredMessage: 'Model name is required',
    lengthMessage: 'Use 2 to 100 characters',
    patternMessage: 'Model name contains invalid characters',
  })

  if (nameError) {
    errors.name = nameError
  }

  const series = value(values.series)
  if (series.length > 50) {
    errors.series = 'Series must not exceed 50 characters'
  }

  const variants = values.variants || []
  if (!variants.length) {
    errors.variants = 'At least one variant is required'
  } else if (variants.length > 20) {
    errors.variants = 'At most 20 variants are allowed'
  } else {
    const variantErrors = validateVariants(variants, requireRam)
    if (variantErrors) {
      errors.variants = variantErrors
    }
  }

  const photos = values.photos || {}
  Object.assign(errors, validatePhotos(photos, requireFrontPhoto))

  return errors
}

export default {
  STORAGE_OPTIONS,
  RAM_OPTIONS,
  MAX_IMAGE_SIZE,
  ALLOWED_IMAGE_TYPES,
  validateImageFile,
  compressImageFile,
  validateCategoryForm,
  validateBrandForm,
  validateModelForm,
  getApiError,
}
