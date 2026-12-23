const dns = require('dns');
const express = require('express');
const cors = require('cors');

// Prefer IPv4 to avoid Node fetch hangs/resets on dual-stack networks
dns.setDefaultResultOrder('ipv4first');

const app = express();
const PORT = process.env.PORT || 5001;
const DUMMYJSON_BASE = 'https://dummyjson.com/products';

app.use(cors());
app.use(express.json());

// In-memory shopping cart store & simple response cache for DummyJSON
let cart = [];
const apiCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function buildCartSummary(items) {
  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = round2(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const tax = round2(subtotal * 0.08);
  const shipping = subtotal === 0 ? 0 : subtotal >= 50 ? 0 : 5.0;
  const grandTotal = round2(subtotal + tax + shipping);

  return {
    totalItems,
    totalQuantity,
    subtotal,
    tax,
    shipping,
    grandTotal,
    items
  };
}

async function fetchFromDummyJson(url, retries = 3) {
  const cached = apiCache.get(url);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  let lastError;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(8000)
      });
      if (!response.ok) {
        const error = new Error(`DummyJSON request failed with status ${response.status}`);
        error.status = response.status;
        // Do not retry 4xx client errors like 404
        if (response.status >= 400 && response.status < 500) {
          throw error;
        }
        lastError = error;
      } else {
        const data = await response.json();
        apiCache.set(url, { data, timestamp: Date.now() });
        return data;
      }
    } catch (err) {
      if (err.status >= 400 && err.status < 500) {
        throw err;
      }
      lastError = err;
    }

    if (attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
    }
  }

  throw lastError;
}

// Health / API overview route
app.get('/', (req, res) => {
  res.json({
    message: 'Shopping Cart Express Backend is running',
    productSource: DUMMYJSON_BASE,
    endpoints: [
      'GET /products',
      'GET /products/search?q=phone',
      'GET /products/:id',
      'POST /cart',
      'GET /cart',
      'GET /cart/summary',
      'PUT /cart/:id',
      'DELETE /cart/:id',
      'DELETE /cart/'
    ]
  });
});

// GET /products - Get all products (supports optional limit, skip, category)
app.get('/products', async (req, res) => {
  try {
    const { limit, skip, category } = req.query;
    let url = DUMMYJSON_BASE;

    if (category && category !== 'all') {
      url = `${DUMMYJSON_BASE}/category/${encodeURIComponent(category)}`;
    } else {
      const params = new URLSearchParams();
      if (limit !== undefined) params.set('limit', String(limit));
      if (skip !== undefined) params.set('skip', String(skip));
      const qs = params.toString();
      if (qs) url = `${DUMMYJSON_BASE}?${qs}`;
    }

    const data = await fetchFromDummyJson(url);
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({
      error: 'Failed to fetch products from source',
      details: err.message
    });
  }
});

// GET /products/search?q=phone - Search products (must be before /products/:id)
app.get('/products/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      return res.status(400).json({ error: 'Search query parameter "q" is required' });
    }

    const data = await fetchFromDummyJson(
      `${DUMMYJSON_BASE}/search?q=${encodeURIComponent(query)}`
    );
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({
      error: 'Failed to search products',
      details: err.message
    });
  }
});

// GET /products/:id - Get product by id
app.get('/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await fetchFromDummyJson(`${DUMMYJSON_BASE}/${id}`);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.status(err.status || 500).json({
      error: 'Failed to fetch product details',
      details: err.message
    });
  }
});

// GET /cart/summary - Get cart summary (must be before /cart/:id)
app.get('/cart/summary', (req, res) => {
  res.json(buildCartSummary(cart));
});

// GET /cart - Show cart
app.get('/cart', (req, res) => {
  const summary = buildCartSummary(cart);
  res.json({
    items: cart,
    totalItems: summary.totalItems,
    totalQuantity: summary.totalQuantity,
    totalPrice: summary.subtotal
  });
});

// POST /cart - Add item to cart
app.post('/cart', async (req, res) => {
  try {
    const productId = Number(req.body?.productId ?? req.body?.id);
    const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Valid positive integer "productId" is required' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive integer' });
    }

    const product = await fetchFromDummyJson(`${DUMMYJSON_BASE}/${productId}`);
    const existingIndex = cart.findIndex((item) => item.id === product.id);

    if (existingIndex !== -1) {
      const updatedQty = cart[existingIndex].quantity + quantity;
      cart[existingIndex].quantity = updatedQty;
      cart[existingIndex].lineTotal = round2(cart[existingIndex].price * updatedQty);

      return res.status(201).json({
        message: 'Item quantity updated in cart',
        item: cart[existingIndex],
        cart
      });
    }

    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      category: product.category,
      stock: product.stock,
      quantity,
      lineTotal: round2(product.price * quantity)
    };

    cart.push(newItem);

    return res.status(201).json({
      message: 'Item added to cart',
      item: newItem,
      cart
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: 'Product not found in source database' });
    }
    return res.status(err.status || 500).json({
      error: 'Failed to add item to cart',
      details: err.message
    });
  }
});

// PUT /cart/:id - Update item quantity
app.put('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body?.quantity);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item ID' });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Quantity must be a non-negative integer' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  if (quantity === 0) {
    const [removed] = cart.splice(index, 1);
    return res.json({
      message: 'Item removed from cart',
      removedItem: removed,
      cart
    });
  }

  cart[index].quantity = quantity;
  cart[index].lineTotal = round2(cart[index].price * quantity);

  return res.json({
    message: 'Cart item updated',
    item: cart[index],
    cart
  });
});

// DELETE /cart/:id - Delete single item from cart
app.delete('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid item ID' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  const [removed] = cart.splice(index, 1);
  return res.json({
    message: 'Item deleted from cart',
    deletedItem: removed,
    cart
  });
});

// DELETE /cart/ - Delete entire cart
app.delete('/cart', (req, res) => {
  cart = [];
  return res.json({
    message: 'Cart deleted successfully',
    cart: []
  });
});

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
