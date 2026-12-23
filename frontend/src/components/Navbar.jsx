import { useState } from 'react';

export default function Navbar({
  activeView,
  onNavigate,
  cartCount,
  searchQuery,
  onSearch,
  onResetSearch
}) {
  const [input, setInput] = useState(searchQuery || '');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      onResetSearch();
      return;
    }
    onSearch(trimmed);
  }

  function handleBrandClick() {
    setInput('');
    onResetSearch();
    onNavigate('products');
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button type="button" className="brand-btn" onClick={handleBrandClick}>
          ShopSimple
        </button>

        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop)..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Search products"
          />
          <button type="submit" className="search-btn">
            Search
          </button>
        </form>

        <nav className="nav-links" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-btn ${activeView === 'products' || activeView === 'detail' ? 'active' : ''}`}
            onClick={() => onNavigate('products')}
          >
            Products
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'cart' ? 'active' : ''}`}
            onClick={() => onNavigate('cart')}
          >
            Cart
            <span className="cart-badge">{cartCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
