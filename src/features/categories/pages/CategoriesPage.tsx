import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../../auth/AuthContext'
import type { Category, CategoryPayload } from '../../../types/api'
import { parseApiError, type ParsedApiError } from '../../../utils/error'
import { categoriesApi } from '../api/categoriesApi'
import { CategoryModal } from '../components/CategoryModal'

export function CategoriesPage() {
  const { login } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSlowLoading, setIsSlowLoading] = useState(false)
  const [pageError, setPageError] = useState<ParsedApiError | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [modalError, setModalError] = useState<ParsedApiError | null>(null)
  const [deletingId, setDeletingId] = useState<string | number | null>(null)

  const fetchCategories = useCallback(async () => {
    setIsLoading(true)
    setIsSlowLoading(false)
    setPageError(null)

    const slowTimer = window.setTimeout(() => {
      setIsSlowLoading(true)
    }, 4_500)

    try {
      const response = await categoriesApi.getAll()
      setCategories(response.data)
    } catch (error) {
      setPageError(parseApiError(error))
    } finally {
      window.clearTimeout(slowTimer)
      setIsLoading(false)
      setIsSlowLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const slowTimer = window.setTimeout(() => {
      if (active) {
        setIsSlowLoading(true)
      }
    }, 4_500)

    categoriesApi
      .getAll()
      .then((response) => {
        if (active) {
          setCategories(response.data)
          setPageError(null)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setPageError(parseApiError(error))
        }
      })
      .finally(() => {
        window.clearTimeout(slowTimer)
        if (active) {
          setIsLoading(false)
          setIsSlowLoading(false)
        }
      })

    return () => {
      active = false
      window.clearTimeout(slowTimer)
    }
  }, [])

  const openCreateModal = () => {
    setEditingCategory(null)
    setModalError(null)
    setSuccessMessage(null)
    setIsModalOpen(true)
  }

  const openEditModal = (category: Category) => {
    setEditingCategory(category)
    setModalError(null)
    setSuccessMessage(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    if (isSubmitting) {
      return
    }
    setIsModalOpen(false)
    setEditingCategory(null)
    setModalError(null)
  }

  const handleSaveCategory = async (payload: CategoryPayload) => {
    setIsSubmitting(true)
    setModalError(null)
    setSuccessMessage(null)

    try {
      if (editingCategory) {
        const response = await categoriesApi.update(editingCategory.id, payload)
        setCategories((prev) =>
          prev.map((item) =>
            item.id === editingCategory.id ? response.data : item,
          ),
        )
        setSuccessMessage(response.message || 'Category updated successfully.')
      } else {
        const response = await categoriesApi.create(payload)
        setCategories((prev) => [...prev, response.data])
        setSuccessMessage(response.message || 'Category created successfully.')
      }
      setIsModalOpen(false)
      setEditingCategory(null)
    } catch (error) {
      setModalError(parseApiError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCategory = async (category: Category) => {
    const confirmed = window.confirm(
      `Delete category "${category.name}"? This action cannot be undone.`,
    )
    if (!confirmed) {
      return
    }

    setDeletingId(category.id)
    setPageError(null)
    setSuccessMessage(null)

    try {
      const response = await categoriesApi.remove(category.id)
      setCategories((prev) => prev.filter((item) => item.id !== category.id))
      setSuccessMessage(response.message || 'Category deleted successfully.')
    } catch (error) {
      setPageError(parseApiError(error))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p className="muted-text">
            Manage product categories from <code>/api/v1/categories</code>.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void fetchCategories()}
            disabled={isLoading}
          >
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateModal}
          >
            + New Category
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          <div>{successMessage}</div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSuccessMessage(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {pageError && (
        <div
          className={
            pageError.isColdStartOrNetwork
              ? 'alert alert-warning'
              : 'alert alert-danger'
          }
          role="alert"
        >
          <div>
            <strong>{pageError.title}</strong>
            <p>{pageError.message}</p>
          </div>
          <div className="alert-actions">
            {pageError.isUnauthorized ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void login()}
              >
                Sign In Again
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void fetchCategories()}
              >
                Retry
              </button>
            )}
          </div>
        </div>
      )}

      <div className="card">
        {isLoading ? (
          <div className="loading-inline" role="status" aria-live="polite">
            <div className="spinner spinner-sm" aria-hidden="true" />
            <div>
              <div>Loading categories...</div>
              {isSlowLoading && (
                <p className="muted-text">
                  Waiting for Render backend to wake from cold start. This can
                  take up to a minute on the first request.
                </p>
              )}
            </div>
          </div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <p className="state-title">No categories found</p>
            <p className="muted-text">
              Create your first category to start organizing products.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreateModal}
            >
              + New Category
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => {
                  const isDeleting = deletingId === category.id
                  return (
                    <tr key={String(category.id)}>
                      <td>
                        <code>{String(category.id)}</code>
                      </td>
                      <td className="cell-strong">{category.name}</td>
                      <td className="muted-text">
                        {category.description || '—'}
                      </td>
                      <td className="text-right">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditModal(category)}
                            disabled={isDeleting}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => void handleDeleteCategory(category)}
                            disabled={isDeleting}
                          >
                            {isDeleting ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CategoryModal
        isOpen={isModalOpen}
        category={editingCategory}
        isSubmitting={isSubmitting}
        error={modalError}
        onClose={closeModal}
        onSubmit={handleSaveCategory}
      />
    </section>
  )
}
