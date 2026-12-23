import ProductCard from './ProductCard';

const CATEGORIES = [
  'all',
  'beauty',
  'fragrances',
  'furniture',
  'groceries',
  'smartphones',
  'laptops'
];

export default function ProductList({
  products,
  loading,
  searchQuery,
  selectedCategory,
  onSelectCategory,
  onResetSearch,
  onViewDetail,
  onAddToCart,
  addingId
}) {
  return (
    <section>
      <div className="toolbar">
        <h2 className="toolbar-title">
          {searchQuery
            ? `Search results for "${searchQuery}" (${products.length})`
            : selectedCategory !== 'all'
              ? `Category: ${selectedCategory} (${products.length})`
              : `All Products (${products.length})`}
        </h2>

        <div className="toolbar-controls">
          <label htmlFor="category-filter">Category:</label>
          <select
            id="category-filter"
            className="category-select"
            value={selectedCategory}
            onChange={(e) => onSelectCategory(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat}
              </option>
            ))}
          </select>

          {(searchQuery || selectedCategory !== 'all') && (
            <button
              type="button"
              className="btn btn-default btn-sm"
              onClick={onResetSearch}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="empty-box">Loading products from server...</div>
      ) : products.length === 0 ? (
        <div className="empty-box">
          <p>No products found.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onResetSearch}
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetail={onViewDetail}
              onAddToCart={onAddToCart}
              addingId={addingId}
            />
          ))}
        </div>
      )}
    </section>
  );
}
