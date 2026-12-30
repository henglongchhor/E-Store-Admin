import { useState, type FormEvent } from 'react'
import type { Category, CategoryPayload } from '../../../types/api'
import type { ParsedApiError } from '../../../utils/error'

interface CategoryModalProps {
  isOpen: boolean
  category: Category | null
  isSubmitting: boolean
  error: ParsedApiError | null
  onClose: () => void
  onSubmit: (payload: CategoryPayload) => Promise<void>
}

interface CategoryModalContentProps {
  category: Category | null
  isSubmitting: boolean
  error: ParsedApiError | null
  onClose: () => void
  onSubmit: (payload: CategoryPayload) => Promise<void>
}

function CategoryModalContent({
  category,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: CategoryModalContentProps) {
  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [validationError, setValidationError] = useState<string | null>(null)

  const isEditMode = Boolean(category)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()

    if (!trimmedName) {
      setValidationError('Category name is required.')
      return
    }

    setValidationError(null)
    void onSubmit({
      name: trimmedName,
      description: description.trim() || undefined,
    })
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="category-modal-title">
            {isEditMode ? 'Edit Category' : 'Create Category'}
          </h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Close
          </button>
        </div>

        {(validationError || error) && (
          <div className="alert alert-danger" role="alert">
            <div>
              <strong>{error ? error.title : 'Validation Error'}</strong>
              <p>{validationError ?? error?.message}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-field">
            <label htmlFor="category-name">
              Name <span className="required-star">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Electronics"
              disabled={isSubmitting}
              required
              autoFocus
            />
          </div>

          <div className="form-field">
            <label htmlFor="category-description">Description</label>
            <textarea
              id="category-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional description for this category"
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? isEditMode
                  ? 'Saving...'
                  : 'Creating...'
                : isEditMode
                  ? 'Save Changes'
                  : 'Create Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function CategoryModal({
  isOpen,
  category,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: CategoryModalProps) {
  if (!isOpen) {
    return null
  }

  return (
    <CategoryModalContent
      key={category ? String(category.id) : 'new-category'}
      category={category}
      isSubmitting={isSubmitting}
      error={error}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  )
}
