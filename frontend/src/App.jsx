import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import Cart from './components/Cart';
import Footer from './components/Footer';
import {
  fetchProducts,
  searchProducts,
  fetchProductById,
  fetchCart,
  fetchCartSummary,
  addToCart,
  updateCartItem,
  deleteCartItem,
  clearCart
} from './api';

export default function App() {
  const [view, setView] = useState('products'); // 'products' | 'detail' | 'cart'
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);

  const [addingId, setAddingId] = useState(null);
  const [cartBusyId, setCartBusyId] = useState(null);
  const [notice, setNotice] = useState(null); // { type: 'success' | 'danger' | 'info', text: string }
  const productsRequestIdRef = useRef(0);

  function showNotice(type, text) {
    setNotice({ type, text });
  }

  async function loadProducts(category = 'all') {
    const requestId = ++productsRequestIdRef.current;
    setNotice(null);
    setProducts([]);
    setProductsLoading(true);
    try {
      const data = await fetchProducts(category);
      if (requestId === productsRequestIdRef.current) {
        setProducts(data.products || []);
      }
    } catch (err) {
      if (requestId === productsRequestIdRef.current) {
        setProducts([]);
        showNotice('danger', err.message);
      }
    } finally {
      if (requestId === productsRequestIdRef.current) {
        setProductsLoading(false);
      }
    }
  }

  async function refreshCart(showSpinner = false) {
    if (showSpinner) setCartLoading(true);
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary()
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData);
    } catch (err) {
      showNotice('danger', err.message);
    } finally {
      if (showSpinner) setCartLoading(false);
    }
  }

  useEffect(() => {
    loadProducts('all');
    refreshCart(false);
  }, []);

  async function handleSearch(query) {
    const requestId = ++productsRequestIdRef.current;
    setNotice(null);
    setSearchQuery(query);
    setSelectedCategory('all');
    setView('products');
    setProducts([]);
    setProductsLoading(true);
    try {
      const data = await searchProducts(query);
      if (requestId === productsRequestIdRef.current) {
        setProducts(data.products || []);
      }
    } catch (err) {
      if (requestId === productsRequestIdRef.current) {
        setProducts([]);
        showNotice('danger', err.message);
      }
    } finally {
      if (requestId === productsRequestIdRef.current) {
        setProductsLoading(false);
      }
    }
  }

  function handleSelectCategory(category) {
    setSelectedCategory(category);
    setSearchQuery('');
    setView('products');
    loadProducts(category);
  }

  function handleResetSearch() {
    setSearchQuery('');
    setSelectedCategory('all');
    setView('products');
    loadProducts('all');
  }

  async function handleViewDetail(id) {
    setView('detail');
    setDetailLoading(true);
    setNotice(null);
    try {
      const product = await fetchProductById(id);
      setSelectedProduct(product);
    } catch (err) {
      setSelectedProduct(null);
      showNotice('danger', err.message);
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleAddToCart(productId, quantity = 1) {
    setAddingId(productId);
    try {
      const result = await addToCart(productId, quantity);
      await refreshCart(false);
      showNotice('success', result.message || 'Item added to cart.');
    } catch (err) {
      showNotice('danger', err.message);
    } finally {
      setAddingId(null);
    }
  }

  async function handleUpdateCartQty(id, newQty) {
    setCartBusyId(id);
    try {
      await updateCartItem(id, newQty);
      await refreshCart(false);
    } catch (err) {
      showNotice('danger', err.message);
    } finally {
      setCartBusyId(null);
    }
  }

  async function handleDeleteCartItem(id) {
    setCartBusyId(id);
    try {
      const result = await deleteCartItem(id);
      await refreshCart(false);
      showNotice('info', result.message || 'Item removed from cart.');
    } catch (err) {
      showNotice('danger', err.message);
    } finally {
      setCartBusyId(null);
    }
  }

  async function handleClearCart() {
    setCartBusyId('clear');
    try {
      await clearCart();
      await refreshCart(false);
      showNotice('info', 'Shopping cart cleared.');
    } catch (err) {
      showNotice('danger', err.message);
    } finally {
      setCartBusyId(null);
    }
  }

  function handleNavigate(nextView) {
    setNotice(null);
    setView(nextView);
    if (nextView === 'cart') {
      refreshCart(true);
    }
  }

  const cartBadgeCount = cartSummary?.totalQuantity ?? 0;

  return (
    <div className="app-shell">
      <Navbar
        activeView={view}
        onNavigate={handleNavigate}
        cartCount={cartBadgeCount}
        searchQuery={searchQuery}
        onSearch={handleSearch}
        onResetSearch={handleResetSearch}
      />

      <main className="container main-content">
        {notice && (
          <div className={`alert alert-${notice.type}`} role="alert">
            {notice.text}
          </div>
        )}

        {view === 'products' && (
          <ProductList
            products={products}
            loading={productsLoading}
            searchQuery={searchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            onResetSearch={handleResetSearch}
            onViewDetail={handleViewDetail}
            onAddToCart={handleAddToCart}
            addingId={addingId}
          />
        )}

        {view === 'detail' && (
          <ProductDetail
            product={selectedProduct}
            loading={detailLoading}
            onBack={() => setView('products')}
            onAddToCart={handleAddToCart}
            addingId={addingId}
          />
        )}

        {view === 'cart' && (
          <Cart
            cartItems={cartItems}
            summary={cartSummary}
            loading={cartLoading}
            busyId={cartBusyId}
            onUpdateQty={handleUpdateCartQty}
            onDeleteItem={handleDeleteCartItem}
            onClearCart={handleClearCart}
            onContinueShopping={() => handleNavigate('products')}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
