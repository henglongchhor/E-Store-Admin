export function OrdersPage() {
  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p className="muted-text">
            Review and fulfill customer orders via <code>/api/v1/orders</code>.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="empty-state">
          <span className="badge badge-neutral">Starter Module</span>
          <p className="state-title">Orders Management Ready</p>
          <p className="muted-text">
            The API client wrapper in{' '}
            <code>src/features/orders/api/ordersApi.ts</code> is configured with
            Bearer token auth and ready to be connected to order management
            views.
          </p>
        </div>
      </div>
    </section>
  )
}
