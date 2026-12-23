# ShopSimple — Responsive Shopping Cart Application

Full-stack shopping cart application built for **CSE35 FSD MT2** (`Sparsh Singh`, `2503201001179`) using a **React (Vite)** frontend and an **Express** backend powered by [`https://dummyjson.com/products`](https://dummyjson.com/products).

The React frontend communicates **only** with the Express backend. It never calls DummyJSON directly. The UI uses a clean, flat 2016-era design with simple typography, subtle borders, basic buttons, and responsive layouts across desktop and mobile viewports.

---

## Architecture Diagram

```mermaid
flowchart LR
    subgraph Client["React Frontend (Vite) — localhost:5173"]
        UI["Components\n(Navbar, ProductList, ProductCard,\nProductDetail, Cart, Footer)"]
        API["src/api.js\n(Fetch Client)"]
        UI <--> API
    end

    subgraph Server["Express Backend (Node.js) — localhost:5001"]
        Routes["REST API Routes\n/products, /products/search, /products/:id\n/cart, /cart/summary, /cart/:id"]
        Cache["In-Memory TTL Cache\n(5 min, IPv4-first DNS + 3 retries)"]
        Store["In-Memory Cart Store\n(items, quantity, lineTotal)"]
        Routes <--> Cache
        Routes <--> Store
    end

    DB[("DummyJSON Products API\nhttps://dummyjson.com/products")]

    API -- "HTTP / JSON (CORS)" --> Routes
    Cache -- "HTTPS fetch" --> DB
```

### Request Flow Highlights
- **Product routes** (`/products`, `/products/search?q=...`, `/products/:id`) fetch from DummyJSON through the Express backend and cache responses for 5 minutes to keep subsequent lookups fast and reliable.
- **Cart routes** (`POST /cart`, `GET /cart`, `GET /cart/summary`, `PUT /cart/:id`, `DELETE /cart/:id`, `DELETE /cart/`) manage an in-memory cart array on the Express server. When adding an item, the backend looks up authoritative product data (price, title, thumbnail, stock) from DummyJSON by `productId`.
- **Route ordering:** `/products/search` is registered before `/products/:id`, and `/cart/summary` is registered before `/cart/:id` so Express does not treat `"search"` or `"summary"` as `:id` parameters.
- **Stale-response protection:** The React app tracks product fetch calls with a monotonic request counter (`productsRequestIdRef`) so an older response never overwrites a newer search or category selection.

---

## Project Structure

```text
CSE35_FSD_MT2_Sparsh_Singh_2503201001179/
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js              # Express server, DummyJSON proxy/cache, Cart APIs
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── index.css          # 2016-era flat responsive stylesheet
│       ├── api.js             # Centralized Express API client
│       ├── App.jsx            # State management and view routing
│       └── components/
│           ├── Navbar.jsx
│           ├── ProductList.jsx
│           ├── ProductCard.jsx
│           ├── ProductDetail.jsx
│           ├── Cart.jsx
│           └── Footer.jsx
├── screenshots/               # 7 browser UI + 5 backend API screenshots
├── .gitignore
└── README.md
```

---

## Backend API Reference

Base URL: `http://localhost:5001` (configurable via `PORT` environment variable).

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check and list of available API endpoints |
| `GET` | `/products` | Get all products (supports optional `limit`, `skip`, `category` query params) |
| `GET` | `/products/search?q=phone` | Search products by keyword |
| `GET` | `/products/:id` | Get a single product by ID |
| `POST` | `/cart` | Add an item to the cart (`{ productId, quantity }`) |
| `GET` | `/cart` | Show all items currently in the cart with totals |
| `GET` | `/cart/summary` | Get cart summary (`totalItems`, `totalQuantity`, `subtotal`, `tax` 8%, `shipping`, `grandTotal`) |
| `PUT` | `/cart/:id` | Update item quantity (`{ quantity }`; removes item if `0`) |
| `DELETE` | `/cart/:id` | Delete a single item from the cart by product ID |
| `DELETE` | `/cart/` | Clear the entire cart (matches both `/cart` and `/cart/`) |

> **Note:** Default backend port is `5001` because macOS AirPlay Receiver uses port `5000`. The frontend reads `VITE_API_URL` if set, otherwise defaults to `http://localhost:5001`.

---

## Running Locally

### Prerequisites
- Node.js (v18+ recommended; uses native `fetch`)
- npm

### 1. Start the Express Backend
```bash
cd backend
npm install
npm start
# Server runs at http://localhost:5001
```

### 2. Start the React Frontend
```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

### 3. Production Build (Optional)
```bash
cd frontend
npm run build
```

---

## Output Screenshots

### Browser UI (7 screenshots)

#### 1. Home — All Products (`GET /products`)
![Home All Products](./screenshots/01_all_products.png)

#### 2. Search Results — `"phone"` (`GET /products/search?q=phone`)
![Search Results for phone](./screenshots/02_search_phone.png)

#### 3. Product Detail & Add to Cart (`GET /products/:id`, `POST /cart`)
![Product Detail and Add to Cart](./screenshots/03_product_detail.png)

#### 4. Shopping Cart & Summary (`GET /cart`, `GET /cart/summary`)
![Shopping Cart and Summary](./screenshots/04_cart_items_summary.png)

#### 5. Cart Quantity Updated (`PUT /cart/:id`)
![Cart Quantity Updated](./screenshots/05_cart_updated_qty.png)

#### 6. Cart Cleared (`DELETE /cart/`)
![Cart Cleared](./screenshots/06_cart_cleared.png)

#### 7. Mobile Responsive View (`375x812`)
![Mobile Responsive View](./screenshots/07_mobile_responsive.png)

---

### Backend API Verification (5 screenshots)

#### 1. Server Root (`GET /`)
![Backend Server Root](./screenshots/backend_01_server_root.png)

#### 2. Get All Products & Product by ID (`GET /products`, `GET /products/:id`)
![Backend Products and By ID](./screenshots/backend_02_products_and_by_id.png)

#### 3. Search Products (`GET /products/search?q=phone`)
![Backend Products Search](./screenshots/backend_03_products_search.png)

#### 4. Add to Cart, View Cart & Summary (`POST /cart`, `GET /cart`, `GET /cart/summary`)
![Backend Cart Add View Summary](./screenshots/backend_04_cart_add_view_summary.png)

#### 5. Update Quantity & Delete Cart (`PUT /cart/:id`, `DELETE /cart/:id`, `DELETE /cart/`)
![Backend Cart Update and Delete](./screenshots/backend_05_cart_update_delete.png)
