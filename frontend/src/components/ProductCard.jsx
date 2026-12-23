export default function ProductCard({
  product,
  onViewDetail,
  onAddToCart,
  addingId
}) {
  const isAdding = addingId === product.id;

  return (
    <div className="product-card">
      <div className="product-thumb-wrap">
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-thumb"
          loading="lazy"
        />
      </div>

      <div className="product-category">{product.category}</div>
      <h3 className="product-title">{product.title}</h3>

      <div className="product-meta">
        <span className="product-price">${Number(product.price).toFixed(2)}</span>
        <span className={`product-stock ${product.stock < 10 ? 'low' : ''}`}>
          {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
        </span>
      </div>

      <div className="product-actions">
        <button
          type="button"
          className="btn btn-default"
          onClick={() => onViewDetail(product.id)}
        >
          Details
        </button>
        <button
          type="button"
          className="btn btn-success"
          disabled={isAdding || product.stock <= 0}
          onClick={() => onAddToCart(product.id, 1)}
        >
          {isAdding ? 'Adding...' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
