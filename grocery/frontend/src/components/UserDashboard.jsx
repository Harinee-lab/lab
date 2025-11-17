import { useEffect, useState } from 'react';
import api from '../utils/api.js';
import { useAuth } from '../state/AuthContext.jsx';

export default function UserDashboard() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]); // {product, quantity}
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);

  const authHeader = { Authorization: `Bearer ${token}` };

  const loadData = async () => {
    setError('');
    setLoading(true);
    try {
      const [prodRes, orderRes] = await Promise.all([
        api.get('/products', { headers: authHeader }),
        api.get('/orders/my', { headers: authHeader }),
      ]);
      setProducts(prodRes.data);
      setOrders(orderRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const changeQty = (productId, delta) => {
    setCart((prev) => {
      return prev
        .map((i) =>
          i.product._id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0);
    });
  };

  const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const placeOrder = async () => {
    if (!cart.length) return;
    setPlacing(true);
    setError('');
    try {
      await api.post(
        '/orders',
        {
          items: cart.map((c) => ({ productId: c.product._id, quantity: c.quantity })),
        },
        { headers: authHeader }
      );
      setCart([]);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="dashboard-grid">
      {loading && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      <section className="card">
        <h3>Products</h3>
        {!products.length && <p>No products yet.</p>}
        <ul className="list">
          {products.map((p) => (
            <li key={p._id} className="list-item">
              <div>
                <strong>{p.name}</strong>
                {p.description && <p className="muted">{p.description}</p>}
                <p>₹ {p.price}</p>
              </div>
              <button onClick={() => addToCart(p)}>Add</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>Cart</h3>
        {!cart.length && <p>No items in cart.</p>}
        {!!cart.length && (
          <>
            <ul className="list">
              {cart.map((c) => (
                <li key={c.product._id} className="list-item">
                  <div>
                    <strong>{c.product.name}</strong>
                    <p>
                      Qty: {c.quantity} × ₹ {c.product.price}
                    </p>
                  </div>
                  <div className="cart-actions">
                    <button onClick={() => changeQty(c.product._id, -1)}>-</button>
                    <button onClick={() => changeQty(c.product._id, 1)}>+</button>
                  </div>
                </li>
              ))}
            </ul>
            <p>
              <strong>Total: ₹ {total}</strong>
            </p>
            <button disabled={placing} onClick={placeOrder}>
              {placing ? 'Placing...' : 'Place Order'}
            </button>
          </>
        )}
      </section>

      <section className="card">
        <h3>My Orders</h3>
        {!orders.length && <p>No orders yet.</p>}
        <ul className="list">
          {orders.map((o) => (
            <li key={o._id} className="list-item">
              <div>
                <p>
                  <strong>Status:</strong> {o.status}
                </p>
                <p>
                  <strong>Total:</strong> ₹ {o.total}
                </p>
                <p className="muted">{new Date(o.createdAt).toLocaleString()}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
