const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export function fetchProducts(category = 'all') {
  const query = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
  return request(`/products${query}`);
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

export function fetchProductById(id) {
  return request(`/products/${id}`);
}

export function fetchCart() {
  return request('/cart');
}

export function fetchCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity })
  });
}

export function updateCartItem(id, quantity) {
  return request(`/cart/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity })
  });
}

export function deleteCartItem(id) {
  return request(`/cart/${id}`, {
    method: 'DELETE'
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE'
  });
}
