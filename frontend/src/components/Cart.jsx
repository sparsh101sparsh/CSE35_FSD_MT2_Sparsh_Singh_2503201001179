export default function Cart({
  cartItems,
  summary,
  loading,
  busyId,
  onUpdateQty,
  onDeleteItem,
  onClearCart,
  onContinueShopping
}) {
  if (loading) {
    return <div className="empty-box">Loading shopping cart...</div>;
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="empty-box">
        <h2>Your Shopping Cart is Empty</h2>
        <p>Browse our catalog and add items to get started.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onContinueShopping}
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <section className="cart-layout">
      <div className="panel">
        <div className="panel-header">
          <h2>Shopping Cart ({summary?.totalQuantity || 0} items)</h2>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={onClearCart}
            disabled={busyId === 'clear'}
          >
            {busyId === 'clear' ? 'Clearing...' : 'Clear Cart'}
          </button>
        </div>

        <table className="cart-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {cartItems.map((item) => {
              const isBusy = busyId === item.id;
              return (
                <tr key={item.id}>
                  <td className="cart-item-td">
                    <div className="cart-item-cell">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="cart-thumb"
                      />
                      <div>
                        <strong>{item.title}</strong>
                        <div className="product-category">{item.category}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Price">${Number(item.price).toFixed(2)}</td>
                  <td data-label="Quantity">
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="btn btn-default btn-sm"
                        disabled={isBusy}
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                      >
                        -
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="btn btn-default btn-sm"
                        disabled={isBusy}
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.title}`}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td data-label="Subtotal">
                    <strong>
                      ${Number(item.lineTotal ?? item.price * item.quantity).toFixed(2)}
                    </strong>
                  </td>
                  <td data-label="Action">
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={isBusy}
                      onClick={() => onDeleteItem(item.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <aside className="panel">
        <div className="panel-header">
          <h3>Cart Summary</h3>
        </div>
        <div className="panel-body">
          <div className="summary-row">
            <span>Unique Items</span>
            <span>{summary?.totalItems ?? cartItems.length}</span>
          </div>
          <div className="summary-row">
            <span>Total Quantity</span>
            <span>{summary?.totalQuantity ?? 0}</span>
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${Number(summary?.subtotal ?? 0).toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Estimated Tax (8%)</span>
            <span>${Number(summary?.tax ?? 0).toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>
              {summary?.shipping === 0
                ? 'FREE'
                : `$${Number(summary?.shipping ?? 0).toFixed(2)}`}
            </span>
          </div>
          <div className="summary-row total">
            <span>Grand Total</span>
            <span>${Number(summary?.grandTotal ?? 0).toFixed(2)}</span>
          </div>

          <div style={{ marginTop: '15px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                alert(
                  `Order confirmed! Total: $${Number(summary?.grandTotal ?? 0).toFixed(2)}`
                )
              }
            >
              Proceed to Checkout
            </button>
            <button
              type="button"
              className="btn btn-default"
              onClick={onContinueShopping}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </aside>
    </section>
  );
}
