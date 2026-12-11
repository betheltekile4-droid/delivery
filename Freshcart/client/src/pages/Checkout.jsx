import { useState } from 'react';
import { Link } from 'react-router-dom';

const deliveryFee = 4.99;

function CheckoutPage({ cartItems, cart, cartTotal, onUpdateQuantity, token, user, onOrderPlaced }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const orderTotal = cartTotal + (cartItems.length > 0 ? deliveryFee : 0);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const address = [
      formData.get('address'),
      formData.get('city'),
      formData.get('postalCode'),
    ].map((part) => String(part).trim()).filter(Boolean).join(', ');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          deliveryName: formData.get('name'),
          phone: formData.get('phone'),
          address,
          items: cartItems.map((product) => ({
            productId: product.id,
            quantity: cart[product.id],
          })),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || `Could not place order (HTTP ${response.status}).`);
      }
      if (!result.id || !Array.isArray(result.lineItems)) {
        throw new Error('The orders API returned an invalid response.');
      }

      setOrder(result);
      onOrderPlaced();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not place order.');
    } finally {
      setSubmitting(false);
    }
  }

  if (order) {
    return (
      <main className="content checkout-page">
        <div className="checkout-heading">
          <span className="eyebrow">Thank you</span>
          <h1>Order placed</h1>
          <p>Your order has been saved to your account.</p>
        </div>
        <section className="checkout-card checkout-notice" role="status">
          <strong>Order ID: {order.id}</strong>
          <p>{order.items} items · ${order.total.toFixed(2)} total</p>
          <p>Delivery to {order.address}</p>
          <Link className="back-to-shop" to="/">Continue shopping</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="content checkout-page">
      <div className="checkout-heading">
        <span className="eyebrow">Almost there</span>
        <h1>Checkout</h1>
        <p>Review your cart and enter your delivery details.</p>
      </div>
      <div className="checkout-layout">
        <section className="checkout-card order-card" aria-labelledby="order-summary-heading">
          <div className="section-heading">
            <h2 id="order-summary-heading">Order summary</h2>
            <span>{cartItems.reduce((sum, product) => sum + cart[product.id], 0)} items</span>
          </div>
          {cartItems.length > 0 ? (
            <>
              <ul className="checkout-items">
                {cartItems.map((product) => (
                  <li className="checkout-item" key={product.id}>
                    <img src={product.image} alt="" />
                    <div className="checkout-item-info">
                      <strong>{product.name}</strong>
                      <span>${product.price.toFixed(2)} each</span>
                    </div>
                    <div className="quantity-control" aria-label={`${product.name} quantity`}>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, cart[product.id] - 1)}
                        aria-label={`Remove one ${product.name}`}
                      >
                        −
                      </button>
                      <span>{cart[product.id]}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(product.id, cart[product.id] + 1)}
                        aria-label={`Add one ${product.name}`}
                      >
                        +
                      </button>
                    </div>
                    <strong>${(product.price * cart[product.id]).toFixed(2)}</strong>
                  </li>
                ))}
              </ul>
              <div className="checkout-totals">
                <p><span>Subtotal</span><strong>${cartTotal.toFixed(2)}</strong></p>
                <p><span>Delivery</span><strong>${deliveryFee.toFixed(2)}</strong></p>
                <p className="checkout-grand-total"><span>Total</span><strong>${orderTotal.toFixed(2)}</strong></p>
              </div>
              <Link className="back-to-shop" to="/#products">Continue shopping</Link>
            </>
          ) : (
            <div className="checkout-empty">
              <p>Your cart is empty.</p>
              <Link className="shop-now-button" to="/#products">Browse products</Link>
            </div>
          )}
        </section>

        <section className="checkout-card delivery-card" aria-labelledby="delivery-heading">
          <h2 id="delivery-heading">Delivery details</h2>
          <form className="delivery-form" onSubmit={handleSubmit}>
            <label>
              Full name
              <input name="name" autoComplete="name" defaultValue={user.name} required />
            </label>
            <label>
              Account email
              <input name="email" type="email" value={user.email} readOnly />
            </label>
            <label>
              Phone number
              <input name="phone" type="tel" autoComplete="tel" required />
            </label>
            <label>
              Delivery address
              <input name="address" autoComplete="street-address" required />
            </label>
            <div className="form-row">
              <label>
                City
                <input name="city" autoComplete="address-level2" required />
              </label>
              <label>
                Postal code
                <input name="postalCode" autoComplete="postal-code" required />
              </label>
            </div>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="checkout-button" type="submit" disabled={cartItems.length === 0 || submitting}>
              {submitting ? 'Placing order…' : `Place order · $${orderTotal.toFixed(2)}`}
            </button>
            {cartItems.length === 0 && <p className="form-hint">Add a product before checking out.</p>}
          </form>
        </section>
      </div>
    </main>
  );
}

export default CheckoutPage;
