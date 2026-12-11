import { useState } from 'react';
import { Link } from 'react-router-dom';

function Navbar({ cartCount, searchQuery, onSearchChange, user, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="navbar">
        <Link className="brand" to="/" aria-label="FreshCart home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">F</span>
          <span>Fresh<span>Cart</span></span>
        </Link>
        <form className="search-box" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className="visually-hidden" htmlFor="product-search">Search products</label>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            id="product-search"
            type="search"
            placeholder="Search fresh products..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </form>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((isOpen) => !isOpen)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={`main-nav${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
          <Link to="/#products" onClick={closeMenu}>Shop</Link>
          <Link to="/#categories" onClick={closeMenu}>Categories</Link>
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name}</span>
              <button
                className="nav-signout"
                type="button"
                onClick={() => {
                  closeMenu();
                  onLogout();
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" onClick={closeMenu}>Sign in</Link>
          )}
          <Link className="nav-cart" to="/checkout" onClick={closeMenu}>
            Cart <span className="cart-badge">{cartCount}</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
