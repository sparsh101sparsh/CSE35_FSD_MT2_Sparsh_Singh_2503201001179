import { useState } from 'react';

export default function ProductDetail({
  product,
  loading,
  onBack,
  onAddToCart,
  addingId
}) {
  const [qty, setQty] = useState(1);

  if (loading) {
    return <div className="empty-box">Loading product details...</div>;
  }

  if (!product) {
    return (
      <div className="empty-box">
        <p>Product not found.</p>
        <button type="button" className="btn btn-default" onClick={onBack}>
          &larr; Back to Products
        </button>
      </div>
    );
  }

  const mainImage =
    (product.images && product.images.length > 0 && product.images[0]) ||
    product.thumbnail;

  function handleAdd() {
    const safeQty = Math.max(1, parseInt(qty, 10) || 1);
    onAddToCart(product.id, safeQty);
  }

  return (
    <section className="detail-box">
      <div className="detail-back">
        <button type="button" className="btn btn-default btn-sm" onClick={onBack}>
          &larr; Back to Products
        </button>
      </div>

      <div className="detail-layout">
        <div className="detail-image-box">
          <img src={mainImage} alt={product.title} />
        </div>

        <div>
          <div className="product-category">{product.category}</div>
          <h1 className="detail-title">{product.title}</h1>
          <div className="product-price" style={{ marginBottom: '12px' }}>
            ${Number(product.price).toFixed(2)}
          </div>
          <p>{product.description}</p>

          <ul className="detail-info-list">
            <li>
              <strong>Brand:</strong> {product.brand || 'Generic'}
            </li>
            <li>
              <strong>Rating:</strong> {product.rating} / 5
            </li>
            <li>
              <strong>Availability:</strong>{' '}
              {product.stock > 0
                ? `${product.availabilityStatus || 'In Stock'} (${product.stock} available)`
                : 'Out of Stock'}
            </li>
            {product.warrantyInformation && (
              <li>
                <strong>Warranty:</strong> {product.warrantyInformation}
              </li>
            )}
            {product.shippingInformation && (
              <li>
                <strong>Shipping:</strong> {product.shippingInformation}
              </li>
            )}
          </ul>

          <div className="detail-buy-row">
            <label htmlFor="detail-qty">
              <strong>Qty:</strong>
            </label>
            <input
              id="detail-qty"
              type="number"
              min="1"
              max={Math.max(1, product.stock || 99)}
              className="qty-input"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-success"
              disabled={addingId === product.id || product.stock <= 0}
              onClick={handleAdd}
            >
              {addingId === product.id ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
