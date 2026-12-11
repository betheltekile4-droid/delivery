import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link className="brand footer-logo" to="/">
            <span className="brand-mark" aria-hidden="true">F</span>
            <span>Fresh<span>Cart</span></span>
          </Link>
          <p>Fresh groceries and everyday favorites, delivered with care.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/#products">Shop products</Link>
          <Link to="/#categories">Browse categories</Link>
          <Link to="/checkout">Your cart</Link>
        </nav>
        <p className="copyright">© {new Date().getFullYear()} FreshCart</p>
      </div>
    </footer>
  );
}

export default Footer;
