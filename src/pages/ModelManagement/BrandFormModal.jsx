import PropTypes from 'prop-types'
import { Formik, Form, Field } from 'formik'
import toast from 'react-hot-toast'
import ModelManagementModal from './ModelManagementModal'
import ImageUploadField from './ImageUploadField'
import { addBrand, buildBrandPayload, updateBrand } from '../../services/modelManagementService'
import { getApiError, validateBrandForm } from '../../utils/modelManagementValidationUtils'
import { BTN_OUTLINE, BTN_PRIMARY, INPUT, LABEL } from './constants'

const getSubmitLabel = (isSubmitting, isEdit) => {
  if (isSubmitting) {
    return 'Saving...'
  }
  if (isEdit) {
    return 'Update'
  }
  return 'Add'
}

const BrandFormModal = ({ open, brand, deviceType, onClose, onSuccess }) => {
  if (!open) {
    return null
  }

  const isEdit = Boolean(brand)
  const initialValues = {
    brandName: brand?.name || '',
    deviceType: deviceType || brand?.deviceTypes?.[0] || '',
    brandImage: null,
  }

  const handleSubmit = async (values, { setSubmitting, setErrors }) => {
    try {
      const formData = buildBrandPayload(values, brand)

      if (isEdit) {
        await updateBrand(formData)
      } else {
        await addBrand(formData)
      }

      toast.success(isEdit ? 'Brand updated successfully' : 'Brand added successfully')
      onSuccess()
      onClose()
    } catch (error) {
      const apiError = getApiError(error)
      setErrors({ ...apiError.errors })
      toast.error(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ModelManagementModal title={isEdit ? 'Edit Brand' : 'Add Brand'} onClose={onClose}>
      <Formik
        initialValues={initialValues}
        validate={(values) => validateBrandForm({ values, requireImage: !isEdit })}
        validateOnMount
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, setFieldValue, isSubmitting, isValid }) => (
          <Form className='flex flex-col gap-4'>
            <div>
              <label className={LABEL}>
                Category <span className='text-red-500'>*</span>
              </label>
              <Field name='deviceType' as='select' className={`${INPUT} mt-1 w-full bg-gray-100`}>
                <option value={deviceType}>{deviceType}</option>
              </Field>
            </div>

            <div>
              <label className={LABEL}>
                Brand Name <span className='text-red-500'>*</span>
              </label>
              <Field name='brandName' className={`${INPUT} mt-1 w-full`} placeholder='Apple' />
              {touched.brandName && errors.brandName && (
                <span className='mt-1 text-xs text-red-600'>{errors.brandName}</span>
              )}
            </div>

            <ImageUploadField
              label='Brand Logo'
              name='brandImage'
              required={!isEdit}
              value={values.brandImage || brand?.logo}
              error={errors.brandImage}
              onChange={setFieldValue}
            />

            <div className='flex justify-end gap-3 pt-2'>
              <button type='button' onClick={onClose} className={BTN_OUTLINE}>
                Cancel
              </button>
              <button
                type='submit'
                disabled={!isValid || isSubmitting}
                className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}
              >
                {getSubmitLabel(isSubmitting, isEdit)}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </ModelManagementModal>
  )
}

BrandFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  brand: PropTypes.shape({
    _id: PropTypes.string,
    name: PropTypes.string,
    logo: PropTypes.string,
    deviceTypes: PropTypes.arrayOf(PropTypes.string),
  }),
  deviceType: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
}

export default BrandFormModal
