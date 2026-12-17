import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'
import { FaCamera } from 'react-icons/fa'
import { compressImageFile, validateImageFile, ALLOWED_IMAGE_TYPES } from '../../utils/modelManagementValidationUtils'
import { LABEL, SHADOW } from './constants'

const UPLOAD_AREA_CLASS = [
  'flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1',
  'overflow-hidden rounded-[0.55rem] border-2 border-dashed border-primary',
  `bg-white text-primary hover:bg-rose-50 ${SHADOW}`,
].join(' ')

const ImageUploadField = ({ label, name, value, error, onChange, required }) => {
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!value) {
      setPreview('')
      return undefined
    }
    if (typeof value === 'string') {
      setPreview(value)
      return undefined
    }
    const url = URL.createObjectURL(value)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  const handleChange = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    const nextFile = ALLOWED_IMAGE_TYPES.includes(file.type) ? await compressImageFile(file) : file
    onChange(name, nextFile)
  }

  return (
    <div className='flex flex-col gap-1'>
      <label className={LABEL}>
        {label} {required && <span className='text-red-500'>*</span>}
      </label>
      <label
        className={UPLOAD_AREA_CLASS}
      >
        {preview ? (
          <img src={preview} alt={label} className='h-full w-full object-cover' />
        ) : (
          <>
            <FaCamera size={20} />
            <span className='px-2 text-center text-xs font-semibold'>Upload</span>
          </>
        )}
        <input
          type='file'
          accept='image/jpeg,image/png,image/webp'
          className='sr-only'
          onChange={handleChange}
        />
      </label>
      {typeof error === 'string' && error && <span className='mt-1 text-xs text-red-600'>{error}</span>}
      {value && typeof value !== 'string' && validateImageFile(value) && (
        <span className='mt-1 text-xs text-red-600'>{validateImageFile(value)}</span>
      )}
    </div>
  )
}

ImageUploadField.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
  error: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  required: PropTypes.bool,
}

export default ImageUploadField
