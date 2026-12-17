import PropTypes from 'prop-types'
import { Formik, Form, Field } from 'formik'
import toast from 'react-hot-toast'
import ModelManagementModal from './ModelManagementModal'
import ImageUploadField from './ImageUploadField'
import {
  addCategory,
  buildCategoryPayload,
  updateCategory,
} from '../../services/modelManagementService'
import { getApiError, validateCategoryForm } from '../../utils/modelManagementValidationUtils'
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

const CategoryFormModal = ({ open, category, onClose, onSuccess }) => {
  if (!open) {
    return null
  }

  const isEdit = Boolean(category)
  const initialValues = {
    categoryName: category?.categoryName || '',
    categoryIcon: null,
  }

  const handleSubmit = async (values, { setSubmitting, setErrors }) => {
    try {
      const formData = buildCategoryPayload(values, category)

      if (isEdit) {
        await updateCategory(formData)
      } else {
        await addCategory(formData)
      }

      toast.success(isEdit ? 'Category updated successfully' : 'Category added successfully')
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
    <ModelManagementModal title={isEdit ? 'Edit Category' : 'Add Category'} onClose={onClose}>
      <Formik
        initialValues={initialValues}
        validate={(values) => validateCategoryForm({ values, requireImage: !isEdit })}
        validateOnMount
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, setFieldValue, isSubmitting, isValid }) => (
          <Form className='flex flex-col gap-4'>
            {isEdit && (
              <div>
                <label className={LABEL}>Category Code</label>
                <input
                  value={category.categoryCode}
                  readOnly
                  className={`${INPUT} mt-1 w-full cursor-not-allowed bg-gray-100`}
                />
              </div>
            )}

            <div>
              <label className={LABEL}>
                Category Name <span className='text-red-500'>*</span>
              </label>
              <Field
                name='categoryName'
                className={`${INPUT} mt-1 w-full`}
                placeholder='Phone'
              />
              {touched.categoryName && errors.categoryName && (
                <span className='mt-1 text-xs text-red-600'>{errors.categoryName}</span>
              )}
            </div>

            <ImageUploadField
              label='Category Icon'
              name='categoryIcon'
              required={!isEdit}
              value={values.categoryIcon || category?.icon}
              error={errors.categoryIcon}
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

CategoryFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  category: PropTypes.shape({
    _id: PropTypes.string,
    categoryCode: PropTypes.string,
    categoryName: PropTypes.string,
    icon: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
}

export default CategoryFormModal
