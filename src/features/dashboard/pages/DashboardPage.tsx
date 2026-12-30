import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../auth/AuthContext'
import type { PageResponse, Product } from '../../../types/api'
import { parseApiError, type ParsedApiError } from '../../../utils/error'
import { productsApi } from '../../products/api/productsApi'

const PAGE_SIZE = 10

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount)
}

function getPrimaryImageUrl(product: Product): string | null {
  if (!product.images || product.images.length === 0) {
    return null
  }
  const primary = product.images.find((image) => image.isPrimary)
  return primary?.imageUrl ?? product.images[0]?.imageUrl ?? null
}

function getStatusBadgeClass(status: string): string {
  const normalized = status.toUpperCase()
  if (normalized === 'ACTIVE') {
    return 'badge badge-success'
  }
  if (normalized === 'INACTIVE' || normalized === 'DELETED') {
    return 'badge badge-danger'
  }
  return 'badge badge-neutral'
}

export function DashboardPage() {
  const { username, login } = useAuth()
  const [page, setPage] = useState(0)
  const [productsPage, setProductsPage] =
    useState<PageResponse<Product> | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSlowLoading, setIsSlowLoading] = useState(false)
  const [error, setError] = useState<ParsedApiError | null>(null)

  const loadProducts = useCallback(async (targetPage: number) => {
    setIsLoading(true)
    setIsSlowLoading(false)
    setError(null)

    const slowTimer = window.setTimeout(() => {
      setIsSlowLoading(true)
    }, 4_500)

    try {
      const response = await productsApi.getAll({
        page: targetPage,
        size: PAGE_SIZE,
      })
      setProductsPage(response.data)
    } catch (err) {
      setError(parseApiError(err))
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

    productsApi
      .getAll({ page, size: PAGE_SIZE })
      .then((response) => {
        if (active) {
          setProductsPage(response.data)
          setError(null)
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(parseApiError(err))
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
  }, [page])

  const products = productsPage?.content ?? []
  const totalProducts = productsPage?.totalElements ?? 0
  const activeCount = products.filter(
    (item) => item.status.toUpperCase() === 'ACTIVE',
  ).length
  const totalVariants = products.reduce(
    (sum, item) => sum + (item.variants?.length ?? 0),
    0,
  )
  const averagePrice =
    products.length > 0
      ? products.reduce((sum, item) => sum + item.price, 0) / products.length
      : 0

  const handlePageChange = (nextPage: number) => {
    setIsLoading(true)
    setError(null)
    setPage(nextPage)
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="muted-text">
            Welcome back, <strong>{username}</strong>. Overview of products from{' '}
            <code>/api/v1/products</code>.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => void loadProducts(page)}
            disabled={isLoading}
          >
            Refresh Products
          </button>
          <Link to="/categories" className="btn btn-primary">
            Manage Categories
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Products</span>
          <strong className="stat-value">
            {isLoading && !productsPage ? '—' : totalProducts}
          </strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Active Products (Page)</span>
          <strong className="stat-value">
            {isLoading && !productsPage ? '—' : activeCount}
          </strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Variants (Page)</span>
          <strong className="stat-value">
            {isLoading && !productsPage ? '—' : totalVariants}
          </strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Avg. Price (Page)</span>
          <strong className="stat-value">
            {isLoading && !productsPage ? '—' : formatCurrency(averagePrice)}
          </strong>
        </div>
      </div>

      {error && (
        <div
          className={
            error.isColdStartOrNetwork
              ? 'alert alert-warning'
              : 'alert alert-danger'
          }
          role="alert"
        >
          <div>
            <strong>{error.title}</strong>
            <p>{error.message}</p>
          </div>
          <div className="alert-actions">
            {error.isUnauthorized ? (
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
                onClick={() => void loadProducts(page)}
              >
                Retry
              </button>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Products</h2>
            <p className="muted-text">
              Showing {products.length} of {totalProducts} products
            </p>
          </div>
          <Link to="/products" className="btn btn-secondary btn-sm">
            Products Page →
          </Link>
        </div>

        {isLoading ? (
          <div className="loading-inline" role="status" aria-live="polite">
            <div className="spinner spinner-sm" aria-hidden="true" />
            <div>
              <div>Loading products...</div>
              {isSlowLoading && (
                <p className="muted-text">
                  Waiting for Render backend to wake from cold start. This can
                  take up to a minute on the first request.
                </p>
              )}
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <p className="state-title">No products found</p>
            <p className="muted-text">
              No products were returned by <code>GET /api/v1/products</code>.
            </p>
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category &amp; Brand</th>
                    <th>Price</th>
                    <th>Variants</th>
                    <th>Warranty</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const imageUrl = getPrimaryImageUrl(product)
                    const variants = product.variants ?? []

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="product-cell">
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product.name}
                                className="product-thumb"
                              />
                            ) : (
                              <div className="product-thumb product-thumb-placeholder">
                                No img
                              </div>
                            )}
                            <div className="product-meta">
                              <div className="cell-strong">{product.name}</div>
                              {product.description && (
                                <div className="product-desc">
                                  {product.description}
                                </div>
                              )}
                              <div className="product-submeta">
                                <span>ID #{product.id}</span>
                                {product.sku && (
                                  <>
                                    <span>·</span>
                                    <span>SKU: {product.sku}</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="cell-strong">
                            {product.categoryName ?? `#${product.categoryId}`}
                          </div>
                          <div className="muted-text">
                            {product.brandName ?? '—'}
                          </div>
                        </td>
                        <td>
                          <div className="cell-strong">
                            {formatCurrency(product.price)}
                          </div>
                          {typeof product.costPrice === 'number' && (
                            <div className="muted-text">
                              Cost: {formatCurrency(product.costPrice)}
                            </div>
                          )}
                        </td>
                        <td>
                          {variants.length === 0 ? (
                            <span className="muted-text">No variants</span>
                          ) : (
                            <div className="variant-list">
                              {variants.map((variant) => {
                                const details = [
                                  variant.color,
                                  variant.storage,
                                  formatCurrency(variant.price),
                                ]
                                  .filter(Boolean)
                                  .join(' · ')

                                return (
                                  <span
                                    key={variant.id}
                                    className="variant-chip"
                                    title={`SKU: ${variant.sku} (${variant.status})`}
                                  >
                                    {details}
                                  </span>
                                )
                              })}
                            </div>
                          )}
                        </td>
                        <td>
                          {typeof product.warrantyMonths === 'number'
                            ? `${product.warrantyMonths} mo`
                            : '—'}
                        </td>
                        <td>
                          <span className={getStatusBadgeClass(product.status)}>
                            {product.status}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {productsPage && productsPage.totalPages > 1 && (
              <div className="table-pagination">
                <span className="muted-text">
                  Page {productsPage.number + 1} of {productsPage.totalPages}
                </span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handlePageChange(page - 1)}
                    disabled={productsPage.first || isLoading}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handlePageChange(page + 1)}
                    disabled={productsPage.last || isLoading}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
