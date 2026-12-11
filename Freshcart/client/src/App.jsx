import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import heroImage from './assets/hero/hero.jpg';
import bakeryImage from './assets/categories/Bakery.jpg';
import beveragesImage from './assets/categories/Beverages.jpg';
import dairyImage from './assets/categories/Dairy.jpg';
import fruitsImage from './assets/categories/fruits.jpg';
import meatAndEggImage from './assets/categories/meet &egg.jpg';
import vegetablesImage from './assets/categories/vegtables.jpg';
import appleImage from './assets/products/apple.jpg';
import bananaImage from './assets/products/banana.jpg';
import beefImage from './assets/products/beef.jpg';
import breadImage from './assets/products/bread.jpg';
import broccoliImage from './assets/products/broccoli.jpg';
import carrotImage from './assets/products/carrot.jpg';
import chickenImage from './assets/products/cheaken.jpg';
import cheeseImage from './assets/products/cheese.jpg';
import croissantImage from './assets/products/croissant.jpg';
import eggImage from './assets/products/egg.jpg';
import mangoJuiceImage from './assets/products/mango.juice.jpg';
import milkImage from './assets/products/milk.jpg';
import muffinImage from './assets/products/muffin.jpg';
import orangeJuiceImage from './assets/products/orange-juice.jpg';
import orangeImage from './assets/products/orange.jpg';
import tomatoImage from './assets/products/tomato.jpg';
import waterImage from './assets/products/water.jpg';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CheckoutPage from './pages/Checkout.jsx';
import LoginPage from './pages/Login.jsx';
import './App.css';

const authTokenKey = 'freshcart-auth-token';

const categories = [
  { name: 'Bakery', image: bakeryImage },
  { name: 'Beverages', image: beveragesImage },
  { name: 'Dairy', image: dairyImage },
  { name: 'Fruits', image: fruitsImage },
  { name: 'Meat & Egg', image: meatAndEggImage },
  { name: 'Vegetables', image: vegetablesImage },
];

const demoProducts = [
  { id: 'prd-1', name: 'Honeycrisp Apples', category: 'Fruits', price: 4.99, unit: '1 lb', image: appleImage },
  { id: 'prd-2', name: 'Organic Bananas', category: 'Fruits', price: 2.49, unit: 'bunch', image: bananaImage },
  { id: 'prd-3', name: 'Fresh Whole Milk', category: 'Dairy', price: 3.29, unit: '1 gal', image: milkImage },
  { id: 'prd-4', name: 'Vine-Ripe Tomatoes', category: 'Vegetables', price: 3.79, unit: '1 lb', image: tomatoImage },
  { id: 'demo-beef', name: 'Fresh Beef', category: 'Meat & Egg', price: 8.99, unit: '1 lb', image: beefImage },
  { id: 'demo-bread', name: 'Whole Grain Bread', category: 'Bakery', price: 4.29, unit: 'loaf', image: breadImage },
  { id: 'demo-broccoli', name: 'Fresh Broccoli', category: 'Vegetables', price: 2.49, unit: 'each', image: broccoliImage },
  { id: 'demo-carrots', name: 'Sweet Carrots', category: 'Vegetables', price: 1.99, unit: '1 lb', image: carrotImage },
  { id: 'demo-chicken', name: 'Chicken Breast', category: 'Meat & Egg', price: 6.99, unit: '1 lb', image: chickenImage },
  { id: 'demo-cheese', name: 'Cheddar Cheese', category: 'Dairy', price: 4.79, unit: '8 oz', image: cheeseImage },
  { id: 'demo-croissant', name: 'Butter Croissants', category: 'Bakery', price: 3.99, unit: '2 pc', image: croissantImage },
  { id: 'demo-eggs', name: 'Farm Fresh Eggs', category: 'Meat & Egg', price: 4.49, unit: 'dozen', image: eggImage },
  { id: 'demo-mango-juice', name: 'Mango Juice', category: 'Beverages', price: 3.99, unit: '16 oz', image: mangoJuiceImage },
  { id: 'demo-muffins', name: 'Blueberry Muffins', category: 'Bakery', price: 5.49, unit: '4 pc', image: muffinImage },
  { id: 'demo-orange-juice', name: 'Orange Juice', category: 'Beverages', price: 3.49, unit: '32 oz', image: orangeJuiceImage },
  { id: 'demo-oranges', name: 'Juicy Oranges', category: 'Fruits', price: 3.49, unit: '1 lb', image: orangeImage },
  { id: 'demo-water', name: 'Spring Water', category: 'Beverages', price: 1.49, unit: '1 L', image: waterImage },
];

const normalizeCategoryName = (name) => name
  .trim()
  .toLowerCase()
  .replace(/&/g, 'and')
  .replace(/[^a-z0-9]/g, '');

const categoryImages = new Map(
  categories.map(({ name, image }) => [normalizeCategoryName(name), image]),
);
const seededProductImages = {
  'prd-1': appleImage,
  'prd-2': bananaImage,
  'prd-3': milkImage,
  'prd-4': tomatoImage,
};

function getProductFallbackImage(product) {
  return seededProductImages[product.id]
    || categoryImages.get(normalizeCategoryName(product.category))
    || heroImage;
}

function handleFallbackImage(event, fallbackImage) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied) return;
  image.dataset.fallbackApplied = 'true';
  image.src = fallbackImage;
}

function App() {
  const [authToken, setAuthToken] = useState(() => localStorage.getItem(authTokenKey));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(localStorage.getItem(authTokenKey)));
  const [authError, setAuthError] = useState('');
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsNotice, setProductsNotice] = useState('');
  const [productsRequest, setProductsRequest] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const productsRef = useRef(null);
  const cartRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authToken) {
      return undefined;
    }

    const controller = new AbortController();
    async function loadUser() {
      setAuthLoading(true);
    setAuthError('');
      try {
        const response = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${authToken}` },
          signal: controller.signal,
        });
      if (response.status === 401 || response.status === 404) {
          localStorage.removeItem(authTokenKey);
          setAuthToken(null);
        setUser(null);
        setAuthError('Your session expired. Please sign in again.');
        return;
        }
      if (!response.ok) throw new Error(`Could not verify your session (HTTP ${response.status}).`);
        setUser(await response.json());
      setAuthError('');
      } catch (error) {
        if (error.name !== 'AbortError') {
          setUser(null);
        setAuthError(error instanceof Error ? error.message : 'Could not verify your session.');
        }
      } finally {
        if (!controller.signal.aborted) setAuthLoading(false);
      }
    }

    loadUser();
    return () => controller.abort();
  }, [authToken]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setProductsLoading(true);
      setProductsNotice('');
      try {
        const response = await fetch('/api/products', { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Could not load products (HTTP ${response.status}).`);
        }

        const data = await response.json();
        if (!Array.isArray(data) || !data.every((product) => (
          product
          && typeof product.id === 'string'
          && typeof product.name === 'string'
          && typeof product.category === 'string'
          && typeof product.price === 'number'
        ))) {
          throw new Error('The products API returned invalid data.');
        }

        setProducts(data.map((product) => ({
          ...product,
          image: product.image
            || getProductFallbackImage(product),
        })));
      } catch (error) {
        if (error.name !== 'AbortError') {
          const message = error instanceof Error ? error.message : 'Could not load products.';
          setProducts(demoProducts);
          setProductsNotice(`${message} Showing local demo products. Checkout requires the API.`);
        }
      } finally {
        if (!controller.signal.aborted) setProductsLoading(false);
      }
    }

    loadProducts();
    return () => controller.abort();
  }, [productsRequest]);

  const customCategories = [...new Set(products.map((product) => product.category))]
    .filter((name) => !categories.some(
      (category) => normalizeCategoryName(category.name) === normalizeCategoryName(name),
    ))
    .map((name) => ({ name, image: heroImage }));
  const availableCategories = [...categories, ...customCategories];
  const visibleProducts = products.filter((product) => {
    const matchesCategory = !selectedCategory
      || normalizeCategoryName(product.category) === normalizeCategoryName(selectedCategory);
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matchesSearch = !normalizedQuery
      || product.name.toLowerCase().includes(normalizedQuery)
      || product.category.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });
  const cartItems = products.filter((product) => cart[product.id] > 0);
  const cartCount = Object.values(cart).reduce((count, quantity) => count + quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, product) => total + product.price * cart[product.id],
    0,
  );

  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      requestAnimationFrame(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }, [location]);

  useEffect(() => {
    if (!selectedProduct) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') setSelectedProduct(null);
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedProduct]);

  function addToCart(productId) {
    setCart((currentCart) => ({
      ...currentCart,
      [productId]: (currentCart[productId] || 0) + 1,
    }));
  }

  function updateQuantity(productId, quantity) {
    setCart((currentCart) => {
      const nextCart = { ...currentCart };
      if (quantity <= 0) {
        delete nextCart[productId];
      } else {
        nextCart[productId] = quantity;
      }
      return nextCart;
    });
  }

  function selectCategory(category) {
    setSelectedCategory(category);
    productsRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  function handleAuthenticated(session) {
    localStorage.setItem(authTokenKey, session.token);
    setAuthToken(session.token);
    setUser(session.user);
    setAuthError('');
  }

  function handleLogout() {
    localStorage.removeItem(authTokenKey);
    setAuthToken(null);
    setUser(null);
    navigate('/');
  }

  return (
    <div className="app-shell">
      <Navbar
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        onLogout={handleLogout}
      />
      <Routes>
        <Route
          path="/login"
          element={authLoading ? (
            <main className="content"><p role="status">Checking your session…</p></main>
          ) : user ? (
            <Navigate to={location.state?.from?.pathname || '/'} replace />
          ) : (
            <LoginPage initialMessage={authError} onAuthenticated={handleAuthenticated} />
          )}
        />
        <Route
          path="/"
          element={(
            <main className="content">
              <section className="hero">
                <img className="hero-image" src={heroImage} alt="Fresh groceries from FreshCart" />
                <div className="hero-copy">
                  <span className="eyebrow">Good food, delivered fresh</span>
                  <h1>Fresh picks for a brighter table.</h1>
                  <p>Everyday favorites, handpicked and delivered to your door.</p>
                  <button
                    className="shop-now-button"
                    type="button"
                    onClick={() => productsRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    Shop now
                  </button>
                </div>
              </section>

              <section className="category-section" id="categories" aria-labelledby="categories-heading">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">Find your favorites</span>
                    <h2 id="categories-heading">Shop by category</h2>
                  </div>
                  {selectedCategory && (
                    <button className="clear-filter" type="button" onClick={() => selectCategory(null)}>
                      Show all products
                    </button>
                  )}
                </div>
                <div className="category-row">
                  {availableCategories.map((category) => (
                    <button
                      className={`category-card${selectedCategory === category.name ? ' selected' : ''}`}
                      key={category.name}
                      type="button"
                      aria-pressed={selectedCategory === category.name}
                      onClick={() => selectCategory(
                        selectedCategory === category.name ? null : category.name,
                      )}
                    >
                      <span className="category-icon">
                        <img
                          src={category.image}
                          alt=""
                          onError={(event) => handleFallbackImage(event, heroImage)}
                        />
                      </span>
                      <span>{category.name}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="products-section" id="products" aria-labelledby="products-heading" ref={productsRef}>
                <div className="section-heading products-heading">
                  <div>
                    <span className="eyebrow">{searchQuery ? 'Search results' : 'Fresh picks'}</span>
                    <h2 id="products-heading">
                      {selectedCategory ? `${selectedCategory} products` : 'Our products'}
                    </h2>
                  </div>
                  {(selectedCategory || searchQuery) && (
                    <button
                      className="clear-filter"
                      type="button"
                      onClick={() => {
                        setSelectedCategory(null);
                        setSearchQuery('');
                      }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
                {productsLoading ? (
                  <p className="no-results" role="status">Loading products…</p>
                ) : (
                  <>
                    {productsNotice && (
                      <div className="catalog-notice" role="status">
                        <span>{productsNotice}</span>
                        <button
                          className="clear-filter"
                          type="button"
                          onClick={() => setProductsRequest((request) => request + 1)}
                        >
                          Retry live catalog
                        </button>
                      </div>
                    )}
                    {visibleProducts.length > 0 ? (
                      <div className="product-grid">
                        {visibleProducts.map((product) => (
                          <article className="product-card" key={product.id}>
                            <button
                              className="product-image product-detail-trigger"
                              type="button"
                              onClick={() => setSelectedProduct(product)}
                              aria-label={`View details for ${product.name}`}
                            >
                              <img
                                src={product.image}
                                alt={product.name}
                                onError={(event) => handleFallbackImage(
                                  event,
                                  getProductFallbackImage(product),
                                )}
                              />
                            </button>
                            <div className="product-details">
                              <p className="product-category">{product.category}</p>
                              <button
                                className="product-name-button"
                                type="button"
                                onClick={() => setSelectedProduct(product)}
                              >
                                {product.name}
                              </button>
                              <div className="product-footer">
                                <strong>${product.price.toFixed(2)}</strong>
                                <button
                                  className="add-to-cart-button"
                                  type="button"
                                  onClick={() => addToCart(product.id)}
                                  aria-label={`Add ${product.name} to cart`}
                                >
                                  Add to cart
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <p className="no-results">
                        {products.length === 0
                          ? 'No products are available yet.'
                          : `No products match “${searchQuery}”. Try another search.`}
                      </p>
                    )}
                  </>
                )}
              </section>

              <section className="cart-section" id="cart" aria-labelledby="cart-heading" ref={cartRef}>
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">Ready when you are</span>
                    <h2 id="cart-heading">Your cart</h2>
                  </div>
                  <strong>{cartCount} {cartCount === 1 ? 'item' : 'items'}</strong>
                </div>
                {cartItems.length > 0 ? (
                  <>
                    <ul className="cart-list">
                      {cartItems.map((product) => (
                        <li className="cart-item" key={product.id}>
                          <span className="cart-product-name">{product.name}</span>
                          <div className="quantity-control" aria-label={`${product.name} quantity`}>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, cart[product.id] - 1)}
                              aria-label={`Remove one ${product.name}`}
                            >
                              −
                            </button>
                            <span>{cart[product.id]}</span>
                            <button
                              type="button"
                              onClick={() => addToCart(product.id)}
                              aria-label={`Add one ${product.name}`}
                            >
                              +
                            </button>
                          </div>
                          <strong>${(product.price * cart[product.id]).toFixed(2)}</strong>
                        </li>
                      ))}
                    </ul>
                    <p className="cart-total">Subtotal <strong>${cartTotal.toFixed(2)}</strong></p>
                    <button
                      className="checkout-button"
                      type="button"
                      onClick={() => navigate('/checkout')}
                    >
                      Continue to checkout
                    </button>
                  </>
                ) : (
                  <p className="empty-cart">Your cart is empty. Add a product to get started.</p>
                )}
              </section>
            </main>
          )}
        />
        <Route
          path="/checkout"
          element={authLoading ? (
            <main className="content"><p role="status">Checking your session…</p></main>
          ) : !user ? (
            <Navigate to="/login" replace state={{ from: location }} />
          ) : user.role !== 'customer' ? (
            <main className="content">
              <section className="checkout-card">
                <h1>Customer account required</h1>
                <p>Sign in with a customer account to place an order.</p>
              </section>
            </main>
          ) : (
            <CheckoutPage
              cartItems={cartItems}
              cart={cart}
              cartTotal={cartTotal}
              onUpdateQuantity={updateQuantity}
              token={authToken}
              user={user}
              onOrderPlaced={() => setCart({})}
            />
          )}
        />
        <Route path="*" element={<main className="content not-found"><h1>Page not found</h1><Link to="/">Back to FreshCart</Link></main>} />
      </Routes>
      {selectedProduct && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedProduct(null);
          }}
        >
          <section className="product-modal" role="dialog" aria-modal="true" aria-labelledby="modal-product-name">
            <button
              className="modal-close"
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
            >
              ×
            </button>
            <img
              className="modal-product-image"
              src={selectedProduct.image}
              alt={selectedProduct.name}
              onError={(event) => handleFallbackImage(
                event,
                getProductFallbackImage(selectedProduct),
              )}
            />
            <div className="modal-product-content">
              <p className="product-category">{selectedProduct.category}</p>
              <h2 id="modal-product-name">{selectedProduct.name}</h2>
              {selectedProduct.description && <p>{selectedProduct.description}</p>}
              <div className="product-footer">
                <strong>${selectedProduct.price.toFixed(2)}</strong>
                <button
                  className="add-to-cart-button"
                  type="button"
                  onClick={() => addToCart(selectedProduct.id)}
                >
                  Add to cart
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
      <Footer />
    </div>
  );
}

export default App;
