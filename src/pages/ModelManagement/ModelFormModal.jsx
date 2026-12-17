import PropTypes from 'prop-types'
import { Field, FieldArray, Form, Formik } from 'formik'
import toast from 'react-hot-toast'
import ModelManagementModal from './ModelManagementModal'
import ImageUploadField from './ImageUploadField'
import {
  addModel,
  buildModelPayload,
  updateModel,
} from '../../services/modelManagementService'
import {
  getApiError,
  RAM_OPTIONS,
  STORAGE_OPTIONS,
  validateModelForm,
} from '../../utils/modelManagementValidationUtils'
import { BTN_OUTLINE, BTN_PRIMARY, INPUT, LABEL, SHADOW } from './constants'

const PHOTO_FIELDS = [
  { key: 'front', label: 'Front', required: true },
  { key: 'back', label: 'Back' },
  { key: 'upFront', label: 'Up Front' },
  { key: 'downFront', label: 'Down Front' },
]

const initialVariant = () => ({ storage: '', RAM: '' })

const getInitialVariants = (model) => {
  if (model?.variants?.length) {
    return model.variants.map(({ variantId, storage, RAM }) => ({
      ...(variantId ? { variantId } : {}),
      storage: storage || '',
      RAM: RAM || '',
    }))
  }
  if (model) {
    return [{ storage: model.storage || '', RAM: model.RAM || '' }]
  }
  return [initialVariant()]
}

const getSubmitLabel = (isSubmitting, isEdit) => {
  if (isSubmitting) {
    return 'Saving...'
  }
  if (isEdit) {
    return 'Update'
  }
  return 'Add'
}

const variantError = (errors, index, field) => {
  const variantErrors = Array.isArray(errors.variants) ? errors.variants[index] : null
  return variantErrors?.[field]
}

const VariantFields = ({ requireRam }) => (
  <FieldArray name='variants'>
    {({ push, remove, form }) => (
      <div>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
          <h3 className='font-bold text-gray-800'>
            Storage / RAM Variants <span className='text-red-500'>*</span>
          </h3>
          <button
            type='button'
            onClick={() => push(initialVariant())}
            className={`${BTN_OUTLINE} px-3 py-1 text-sm`}
          >
            + Add Variant
          </button>
        </div>

        {typeof form.errors.variants === 'string' && (
          <p className='mb-2 text-xs text-red-600'>{form.errors.variants}</p>
        )}

        <div className='flex flex-col gap-3'>
          {form.values.variants.map((variant, index) => (
            <div
              key={index}
              className={`grid grid-cols-2 items-start gap-3 sm:grid-cols-[1fr_1fr_auto] rounded-[0.55rem] border border-primary bg-white p-3 ${SHADOW}`}
            >
              <div>
                <label className={LABEL}>Storage</label>
                <Field
                  name={`variants.${index}.storage`}
                  list={`storage-options-${index}`}
                  className={`${INPUT} mt-1 w-full`}
                />
                <datalist id={`storage-options-${index}`}>
                  {STORAGE_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                {variantError(form.errors, index, 'storage') && (
                  <span className='mt-1 text-xs text-red-600'>
                    {variantError(form.errors, index, 'storage')}
                  </span>
                )}
              </div>
              <div>
                <label className={LABEL}>
                  RAM {requireRam && <span className='text-red-500'>*</span>}
                </label>
                <Field
                  name={`variants.${index}.RAM`}
                  list={`ram-options-${index}`}
                  className={`${INPUT} mt-1 w-full`}
                />
                <datalist id={`ram-options-${index}`}>
                  {RAM_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                {variantError(form.errors, index, 'RAM') && (
                  <span className='mt-1 text-xs text-red-600'>
                    {variantError(form.errors, index, 'RAM')}
                  </span>
                )}
              </div>
              <button
                type='button'
                onClick={() => remove(index)}
                disabled={form.values.variants.length === 1}
                className='col-span-2 rounded-[0.55rem] border border-red-500 bg-white px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40 sm:col-span-1 sm:mt-5'
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    )}
  </FieldArray>
)

VariantFields.propTypes = {
  requireRam: PropTypes.bool.isRequired,
}

const ModelFormModal = ({
  open,
  model,
  categoryCode,
  brandId,
  brandName,
  seriesOptions = [],
  onClose,
  onSuccess,
}) => {
  if (!open) {
    return null
  }

  const isEdit = Boolean(model)
  const requireRam = categoryCode === 'CTG1'
  const variants = getInitialVariants(model)

  const initialValues = {
    name: model?.modelName || '',
    series: model?.series || '',
    variants,
    photos: {
      front: model?.phonePhotos?.front || model?.image || '',
      back: model?.phonePhotos?.back || '',
      upFront: model?.phonePhotos?.upFront || '',
      downFront: model?.phonePhotos?.downFront || '',
    },
  }

  const handleSubmit = async (values, { setSubmitting, setErrors }) => {
    try {
      const formData = buildModelPayload(values, { brandId, categoryCode })

      if (isEdit) {
        await updateModel(model._id, formData)
      } else {
        await addModel(formData)
      }

      toast.success(isEdit ? 'Model updated successfully' : 'Model added successfully')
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
    <ModelManagementModal title={isEdit ? 'Edit Model' : 'Add Model'} onClose={onClose} wide>
      <Formik
        initialValues={initialValues}
        validate={(values) =>
          validateModelForm({
            values,
            requireRam,
            requireFrontPhoto: !isEdit,
          })
        }
        validateOnMount
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ values, errors, touched, setFieldValue, isSubmitting, isValid }) => (
          <Form className='flex flex-col gap-5'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div>
                <label className={LABEL}>Category</label>
                <input
                  readOnly
                  value={categoryCode}
                  className={`${INPUT} mt-1 w-full cursor-not-allowed bg-gray-100`}
                />
              </div>
              <div>
                <label className={LABEL}>Brand</label>
                <input
                  readOnly
                  value={brandName}
                  className={`${INPUT} mt-1 w-full cursor-not-allowed bg-gray-100`}
                />
              </div>
            </div>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div>
                <label className={LABEL}>
                  Model Name <span className='text-red-500'>*</span>
                </label>
                <Field name='name' className={`${INPUT} mt-1 w-full`} />
                {touched.name && errors.name && (
                  <span className='mt-1 text-xs text-red-600'>{errors.name}</span>
                )}
              </div>
              <div>
                <label className={LABEL}>Series</label>
                <Field name='series' list='model-series-options' className={`${INPUT} mt-1 w-full`} />
                <datalist id='model-series-options'>
                  {seriesOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                {touched.series && errors.series && (
                  <span className='mt-1 text-xs text-red-600'>{errors.series}</span>
                )}
              </div>
            </div>

            <VariantFields requireRam={requireRam} />

            <div>
              <h3 className='mb-3 font-medium text-gray-800'>Photos</h3>
              <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
                {PHOTO_FIELDS.map(({ key, label, required }) => (
                  <ImageUploadField
                    key={key}
                    label={label}
                    name={key}
                    required={required && !isEdit}
                    value={values.photos[key]}
                    error={errors[key]}
                    onChange={(fieldName, file) => setFieldValue(`photos.${fieldName}`, file)}
                  />
                ))}
              </div>
            </div>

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

ModelFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  model: PropTypes.shape({
    _id: PropTypes.string,
    modelName: PropTypes.string,
    series: PropTypes.string,
    storage: PropTypes.string,
    RAM: PropTypes.string,
    image: PropTypes.string,
    variants: PropTypes.arrayOf(
      PropTypes.shape({
        variantId: PropTypes.string,
        storage: PropTypes.string,
        RAM: PropTypes.string,
      }),
    ),
    phonePhotos: PropTypes.shape({
      front: PropTypes.string,
      back: PropTypes.string,
      upFront: PropTypes.string,
      downFront: PropTypes.string,
    }),
  }),
  categoryCode: PropTypes.string.isRequired,
  brandId: PropTypes.string.isRequired,
  brandName: PropTypes.string.isRequired,
  seriesOptions: PropTypes.arrayOf(PropTypes.string),
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
}

export default ModelFormModal
