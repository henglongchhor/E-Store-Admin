export function ProductsPage() {
  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p className="muted-text">
            Manage store products via <code>/api/v1/products</code>.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="empty-state">
          <span className="badge badge-neutral">Starter Module</span>
          <p className="state-title">Products Management Ready</p>
          <p className="muted-text">
            The API client wrapper in{' '}
            <code>src/features/products/api/productsApi.ts</code> is configured
            with Bearer token auth and ready to be connected to product CRUD
            views.
          </p>
        </div>
      </div>
    </section>
  )
}
