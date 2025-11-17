const API_BASE = localStorage.getItem('API_BASE') || 'http://localhost:4000';

const API = {
  async getProducts() {
    const res = await fetch(`${API_BASE}/api/products`);
    return res.json();
  },
  async register(email, password, name) {
    const res = await fetch(`${API_BASE}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, name }) });
    if (!res.ok) throw new Error((await res.json()).message || 'Register failed');
    return res.json();
  },
  async login(email, password) {
    const res = await fetch(`${API_BASE}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
    if (!res.ok) throw new Error((await res.json()).message || 'Login failed');
    return res.json();
  },
  async me() {
    const res = await fetch(`${API_BASE}/api/auth/me`, { headers: authHeader() });
    if (!res.ok) return null;
    return res.json();
  },
  async createProduct(data) {
    const res = await fetch(`${API_BASE}/api/products`, { method: 'POST', headers: { ...authHeader(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) throw new Error((await res.json()).message || 'Create failed');
    return res.json();
  },
  async updateProduct(id, data) {
    const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'PUT', headers: { ...authHeader(), 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) throw new Error((await res.json()).message || 'Update failed');
    return res.json();
  },
  async deleteProduct(id) {
    const res = await fetch(`${API_BASE}/api/products/${id}`, { method: 'DELETE', headers: authHeader() });
    if (!res.ok) throw new Error((await res.json()).message || 'Delete failed');
    return res.json();
  },
  async checkout(items) {
    const res = await fetch(`${API_BASE}/api/orders/checkout`, { method: 'POST', headers: { ...authHeader(), 'Content-Type': 'application/json' }, body: JSON.stringify({ items }) });
    if (!res.ok) throw new Error((await res.json()).message || 'Checkout failed');
    return res.json();
  },
  async getOrders() {
    const res = await fetch(`${API_BASE}/api/orders`, { headers: authHeader() });
    if (!res.ok) throw new Error((await res.json()).message || 'Orders failed');
    return res.json();
  }
};

function authHeader() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

const state = {
  products: [],
  cart: JSON.parse(localStorage.getItem('cart') || '[]'),
  user: null,
  mode: 'login'
};

function saveCart() { localStorage.setItem('cart', JSON.stringify(state.cart)); }

function renderProducts() {
  const el = document.getElementById('products');
  el.innerHTML = state.products.map(p => `
    <div class="card">
      <h3>${p.name}</h3>
      <p class="price">$${Number(p.price).toFixed(2)}</p>
      <p>${p.description || ''}</p>
      <button data-add="${p._id || p.id}">Add to cart</button>
    </div>
  `).join('');
}

function renderCart() {
  const el = document.getElementById('cart');
  if (state.cart.length === 0) {
    el.innerHTML = '<p>Your cart is empty</p>';
    document.getElementById('cart-total').textContent = '0.00';
    return;
  }
  let total = 0;
  el.innerHTML = state.cart.map(item => {
    const p = state.products.find(x => (x._id || x.id) === item.productId);
    const subtotal = p ? Number(p.price) * item.quantity : 0;
    total += subtotal;
    return `<div class="cart-item">
      <span>${p ? p.name : 'Unknown'} x ${item.quantity}</span>
      <span>$${subtotal.toFixed(2)} <button data-remove="${item.productId}">x</button></span>
    </div>`;
  }).join('');
  document.getElementById('cart-total').textContent = total.toFixed(2);
}

function setUserUI() {
  const info = document.getElementById('user-info');
  const btnLogin = document.getElementById('btn-login');
  const btnLogout = document.getElementById('btn-logout');
  const btnAdmin = document.getElementById('btn-admin');
  const btnOrders = document.getElementById('btn-orders');
  if (state.user) {
    info.textContent = `${state.user.email} (${state.user.role})`;
    btnLogin.classList.add('hidden');
    btnLogout.classList.remove('hidden');
    btnOrders.classList.remove('hidden');
    if (state.user.role === 'admin') btnAdmin.classList.remove('hidden'); else btnAdmin.classList.add('hidden');
  } else {
    info.textContent = '';
    btnLogin.classList.remove('hidden');
    btnLogout.classList.add('hidden');
    btnAdmin.classList.add('hidden');
    btnOrders.classList.add('hidden');
  }
}

function addToCart(productId) {
  const existing = state.cart.find(i => i.productId === productId);
  if (existing) existing.quantity += 1; else state.cart.push({ productId, quantity: 1 });
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  const idx = state.cart.findIndex(i => i.productId === productId);
  if (idx !== -1) state.cart.splice(idx, 1);
  saveCart();
  renderCart();
}

async function doCheckout() {
  if (!state.user) return openAuth('login');
  if (state.cart.length === 0) return alert('Cart is empty');
  try {
    const order = await API.checkout(state.cart.map(i => ({ ...i })));
    alert(`Order created: ${order._id} Total $${Number(order.total).toFixed(2)}`);
    state.cart = [];
    saveCart();
    renderCart();
  } catch (e) { alert(e.message); }
}

async function loadOrders() {
  try {
    const orders = await API.getOrders();
    const el = document.getElementById('orders');
    el.innerHTML = orders.map(o => `
      <div class="card">
        <div><strong>Order:</strong> ${o._id}</div>
        <div><strong>Date:</strong> ${new Date(o.createdAt).toLocaleString()}</div>
        <div><strong>Total:</strong> $${Number(o.total).toFixed(2)}</div>
        <div>${o.items.map(it => `${it.name} x ${it.quantity}`).join(', ')}</div>
      </div>
    `).join('');
  } catch (e) { alert(e.message); }
}

function fillAdminForm(p = null) {
  document.getElementById('product-id').value = p?._id || '';
  document.getElementById('product-name').value = p?.name || '';
  document.getElementById('product-price').value = p?.price ?? '';
  document.getElementById('product-image').value = p?.image || '';
  document.getElementById('product-description').value = p?.description || '';
}

function renderAdminProducts() {
  const el = document.getElementById('admin-products');
  el.innerHTML = state.products.map(p => `
    <div class="card">
      <h3>${p.name}</h3>
      <p class="price">$${Number(p.price).toFixed(2)}</p>
      <p>${p.description || ''}</p>
      <div class="row">
        <button data-edit="${p._id}">Edit</button>
        <button data-delete="${p._id}" class="secondary">Delete</button>
      </div>
    </div>
  `).join('');
}

function openAuth(mode) {
  state.mode = mode;
  const dlg = document.getElementById('auth-modal');
  const title = document.getElementById('auth-title');
  const nameField = document.getElementById('auth-name');
  const switchBtn = document.getElementById('switch-mode');
  title.textContent = mode === 'login' ? 'Login' : 'Register';
  nameField.classList.toggle('hidden', mode === 'login');
  switchBtn.textContent = mode === 'login' ? 'Switch to Register' : 'Switch to Login';
  document.getElementById('auth-error').textContent = '';
  dlg.showModal();
}

function closeAuth() { document.getElementById('auth-modal').close(); }

async function handleAuthSubmit() {
  const email = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  const name = document.getElementById('auth-name').value.trim();
  try {
    const res = state.mode === 'login' ? await API.login(email, password) : await API.register(email, password, name);
    localStorage.setItem('token', res.token);
    state.user = res.user;
    setUserUI();
    closeAuth();
  } catch (e) { document.getElementById('auth-error').textContent = e.message; }
}

async function init() {
  document.getElementById('products').addEventListener('click', (e) => {
    const id = e.target.getAttribute('data-add');
    if (id) addToCart(id);
  });
  document.getElementById('cart').addEventListener('click', (e) => {
    const id = e.target.getAttribute('data-remove');
    if (id) removeFromCart(id);
  });
  document.getElementById('btn-checkout').addEventListener('click', doCheckout);

  document.getElementById('btn-login').addEventListener('click', () => openAuth('login'));
  document.getElementById('btn-logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    state.user = null;
    setUserUI();
  });
  document.getElementById('switch-mode').addEventListener('click', () => openAuth(state.mode === 'login' ? 'register' : 'login'));
  document.getElementById('auth-submit').addEventListener('click', (e) => { e.preventDefault(); handleAuthSubmit(); });

  document.getElementById('btn-orders').addEventListener('click', async () => {
    document.getElementById('orders-section').classList.remove('hidden');
    await loadOrders();
    window.scrollTo({ top: document.getElementById('orders-section').offsetTop, behavior: 'smooth' });
  });

  document.getElementById('btn-admin').addEventListener('click', () => {
    document.getElementById('admin-section').classList.remove('hidden');
    renderAdminProducts();
    window.scrollTo({ top: document.getElementById('admin-section').offsetTop, behavior: 'smooth' });
  });

  document.getElementById('product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('product-id').value;
    const data = {
      name: document.getElementById('product-name').value,
      price: parseFloat(document.getElementById('product-price').value),
      image: document.getElementById('product-image').value,
      description: document.getElementById('product-description').value,
    };
    try {
      if (id) await API.updateProduct(id, data); else await API.createProduct(data);
      state.products = await API.getProducts();
      fillAdminForm(null);
      renderProducts();
      renderAdminProducts();
    } catch (e) { alert(e.message); }
  });

  document.getElementById('product-cancel').addEventListener('click', () => fillAdminForm(null));

  document.getElementById('admin-products').addEventListener('click', async (e) => {
    const editId = e.target.getAttribute('data-edit');
    const delId = e.target.getAttribute('data-delete');
    if (editId) {
      const p = state.products.find(x => (x._id || x.id) === editId);
      fillAdminForm(p);
    }
    if (delId) {
      if (!confirm('Delete product?')) return;
      try { await API.deleteProduct(delId); state.products = await API.getProducts(); renderProducts(); renderAdminProducts(); } catch (e) { alert(e.message); }
    }
  });

  state.products = await API.getProducts();
  renderProducts();
  renderCart();
  try { state.user = await API.me(); } catch {}
  setUserUI();
}

init();
