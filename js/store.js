/* ===== Fashion Avenue - Store Logic ===== */

const FASHION_AVENUE = (() => {
  // ========== PRODUCT DATA ==========
  let products = [
    { id: 1, name: 'Tailored Wool Blazer', category: 'blazers', price: 289.00, originalPrice: 420.00, badge: 'new', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600&q=80', desc: 'Impeccably tailored wool blazer with a sleek silhouette. Features notch lapels, double-button closure, and premium satin lining. The perfect statement piece for boardroom to evening.' },
    { id: 2, name: 'Silk Evening Gown', category: 'dresses', price: 495.00, originalPrice: null, badge: 'new', sizes: ['XS','S','M','L'], image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80', desc: 'Floor-length silk evening gown with a dramatic open back. Liquid-like drape and subtle sheen make this an unforgettable piece for galas and formal occasions.' },
    { id: 3, name: 'Cashmere Turtleneck', category: 'tops', price: 198.00, originalPrice: 275.00, badge: 'sale', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80', desc: 'Ultra-soft pure cashmere turtleneck in a relaxed fit. Ribbed cuffs and hem. The ultimate cold-weather essential that pairs effortlessly with everything.' },
    { id: 4, name: 'Leather Ankle Boots', category: 'shoes', price: 340.00, originalPrice: null, badge: null, sizes: ['36','37','38','39','40','41'], image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&q=80', desc: 'Handcrafted Italian leather ankle boots with a sleek pointed toe and 85mm stiletto heel. Side zip closure and cushioned leather insole for all-day elegance.' },
    { id: 5, name: 'Structured Tote Bag', category: 'accessories', price: 560.00, originalPrice: 700.00, badge: 'sale', sizes: ['One Size'], image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80', desc: 'Architectural tote in textured calfskin leather. Spacious interior with laptop sleeve and magnetic closure. Gold-toned hardware adds the finishing touch.' },
    { id: 6, name: 'Pleated Wide-Leg Trousers', category: 'trousers', price: 225.00, originalPrice: null, badge: 'new', sizes: ['XS','S','M','L','XL'], image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80', desc: 'Fluid wide-leg trousers with sharp front pleats. High-rise waist with concealed hook closure. Moves beautifully with every step — power dressing redefined.' },
    { id: 7, name: 'Double-Breasted Coat', category: 'outerwear', price: 650.00, originalPrice: 820.00, badge: 'sale', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=600&q=80', desc: 'Statement double-breasted coat in heavyweight wool-cashmere blend. Oversized lapels, belted waist, and full satin lining. A forever piece.' },
    { id: 8, name: 'Gold Chain Necklace', category: 'accessories', price: 185.00, originalPrice: null, badge: null, sizes: ['One Size'], image: 'https://images.unsplash.com/photo-1599643478518-a530e6421a56?w=600&q=80', desc: 'Bold 18k gold-plated chain necklace with a high-polish finish. Wear it solo or layer with finer chains. The perfect touch of luxe for any outfit.' },
    { id: 9, name: 'Satin Slip Dress', category: 'dresses', price: 245.00, originalPrice: 310.00, badge: 'sale', sizes: ['XS','S','M','L','XL'], image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80', desc: 'Bias-cut satin slip dress that skims the body. Adjustable spaghetti straps and a subtle cowl neckline. Layer under blazers or wear alone for evening.' },
    { id: 10, name: 'Oversized Sunglasses', category: 'accessories', price: 155.00, originalPrice: null, badge: 'new', sizes: ['One Size'], image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80', desc: 'Bold oversized acetate sunglasses with gradient lenses. 100% UV protection. The ultimate accessory for that off-duty supermodel look.' },
    { id: 11, name: 'Silk Cami Top', category: 'tops', price: 128.00, originalPrice: null, badge: null, sizes: ['XS','S','M','L'], image: 'https://images.unsplash.com/photo-1434389677669-e08b4cda3a20?w=600&q=80', desc: 'Pure silk cami with a subtle V-neck and adjustable straps. French-seamed for a clean finish. An indispensable wardrobe essential.' },
    { id: 12, name: 'Leather Midi Skirt', category: 'skirts', price: 275.00, originalPrice: 350.00, badge: 'sale', sizes: ['XS','S','M','L'], image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0a37d?w=600&q=80', desc: 'Supple lambskin leather midi skirt with an A-line silhouette. Concealed back zip and slit for movement. Edgy sophistication at its finest.' },
  ];

  let categories = [
    { name: 'Dresses', slug: 'dresses', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80' },
    { name: 'Blazers', slug: 'blazers', image: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=400&q=80' },
    { name: 'Outerwear', slug: 'outerwear', image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc3b543?w=400&q=80' },
    { name: 'Accessories', slug: 'accessories', image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400&q=80' },
  ];

  // ========== CART LOGIC ==========
  async function requestJson(path, options = {}) {
    const response = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const text = await response.text();
    let body = null;
    try { body = text ? JSON.parse(text) : {}; } catch { body = { message: text }; }
    if (!response.ok) {
      throw new Error(body.error || body.message || 'Request failed');
    }
    return body;
  }

  async function loadCatalog() {
    try {
      const productsResponse = await requestJson('/api/products');
      if (productsResponse.products) {
        products.splice(0, products.length, ...productsResponse.products);
      }
    } catch (error) {
      // Fall back to the bundled catalog.
    }

    try {
      const categoriesResponse = await requestJson('/api/categories');
      if (categoriesResponse.categories) {
        categories.splice(0, categories.length, ...categoriesResponse.categories);
      }
    } catch (error) {
      // Keep the bundled categories.
    }
    document.dispatchEvent(new Event('fashion-avenue-catalog-ready'));
  }

  function getCart() {
    try { return JSON.parse(localStorage.getItem('fa_cart')) || []; }
    catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem('fa_cart', JSON.stringify(cart));
  }

  function getCartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
  }

  function getCartSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shipping = subtotal > 250 ? 0 : 12.5;
    const total = subtotal + shipping;
    return { cart, subtotal, shipping, total };
  }

  function addToCart(productId, size, qty) {
    const cart = getCart();
    const existing = cart.find(i => i.productId === productId && i.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      const product = products.find(p => p.id === productId);
      cart.push({ productId, name: product.name, price: product.price, image: product.image, size, qty, category: product.category });
    }
    saveCart(cart);
    updateCartUI();
    renderCartDrawer();
    return cart;
  }

  function removeFromCart(productId, size) {
    const cart = getCart().filter(i => !(i.productId === productId && i.size === size));
    saveCart(cart);
    updateCartUI();
    renderCartDrawer();
    return cart;
  }

  function updateCartQty(productId, size, qty) {
    const cart = getCart();
    const item = cart.find(i => i.productId === productId && i.size === size);
    if (item) {
      item.qty = Math.max(1, qty);
      saveCart(cart);
      updateCartUI();
      renderCartDrawer();
    }
  }

  function cartSubtotal() {
    return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function updateCartUI() {
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = getCartCount();
      el.style.display = getCartCount() > 0 ? 'flex' : 'none';
    });
  }

  function renderCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (!drawer || !backdrop) return;

    const body = drawer.querySelector('.cart-drawer-body');
    const totalEl = document.getElementById('drawer-total');
    const cart = getCart();

    if (!body || !totalEl) return;

    if (cart.length === 0) {
      body.innerHTML = '<div class="cart-drawer-empty"><p>Your bag is empty.</p><a href="shop.html" class="btn btn-outline btn-sm">Browse styles</a></div>';
      totalEl.textContent = '$0.00';
      return;
    }

    const summary = getCartSummary();
    let html = '';
    cart.forEach((item) => {
      html += '<div class="cart-drawer-item">'
        + '<img src="' + item.image + '" alt="' + item.name + '">'
        + '<div class="cart-drawer-item-info">'
        + '<h4>' + item.name + '</h4>'
        + '<p>Size ' + item.size + ' · Qty ' + item.qty + '</p>'
        + '<strong>' + formatPrice(item.price * item.qty) + '</strong>'
        + '</div>'
        + '</div>';
    });
    body.innerHTML = html;
    totalEl.textContent = formatPrice(summary.total);
  }

  function openCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (!drawer || !backdrop) return;
    renderCartDrawer();
    drawer.classList.add('open');
    backdrop.classList.add('open');
    document.body.classList.add('drawer-open');
    drawer.setAttribute('aria-hidden', 'false');
  }

  function closeCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (!drawer || !backdrop) return;
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.classList.remove('drawer-open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  function updatePromoCountdown() {
    const el = document.querySelector('[data-promo-countdown]');
    if (!el) return;
    const end = new Date();
    end.setDate(end.getDate() + 3);
    end.setHours(20, 0, 0, 0);

    function tick() {
      const now = new Date();
      const diff = end - now;
      if (diff <= 0) {
        el.textContent = 'Offer ending soon';
        return;
      }
      const hours = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const minutes = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const seconds = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      el.textContent = 'Ends in ' + hours + ':' + minutes + ':' + seconds;
    }

    tick();
    setInterval(tick, 1000);
  }

  // ========== ORDERS ==========
  function getAuthToken() {
    try {
      const session = JSON.parse(sessionStorage.getItem('fa_session') || 'null');
      return session && session.token ? session.token : null;
    } catch (error) {
      return null;
    }
  }

  function getOrders() {
    try { return JSON.parse(localStorage.getItem('fa_orders')) || []; }
    catch { return []; }
  }

  function saveOrders(orders) {
    localStorage.setItem('fa_orders', JSON.stringify(orders));
  }

  async function refreshOrders() {
    const token = getAuthToken();
    if (!token) return getOrders();
    try {
      const data = await requestJson('/api/orders', { headers: { Authorization: 'Bearer ' + token } });
      if (data.orders) {
        saveOrders(data.orders);
        return data.orders;
      }
    } catch (error) {
      // Fall back to the local copy.
    }
    return getOrders();
  }

  async function placeOrder(customerInfo) {
    const cart = getCart();
    if (cart.length === 0) return null;

    const subtotal = cartSubtotal();
    const tax = subtotal * 0.08;
    const shipping = customerInfo.shipping || 0;
    const total = subtotal + tax + shipping;
    const orderPayload = {
      items: [...cart],
      subtotal,
      tax,
      shipping,
      total,
      customer: customerInfo,
    };

    const token = getAuthToken();
    try {
      const data = await requestJson('/api/orders', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token },
        body: JSON.stringify(orderPayload),
      });
      if (data.success && data.order) {
        const orders = getOrders();
        orders.unshift(data.order);
        saveOrders(orders);
        saveCart([]);
        updateCartUI();
        renderCartDrawer();
        return data.order;
      }
    } catch (error) {
      // Fall back to local order creation if the API is unavailable.
    }

    const order = {
      id: 'FA-' + Date.now().toString(36).toUpperCase(),
      items: [...cart],
      subtotal,
      tax,
      shipping,
      total,
      customer: customerInfo,
      status: 'Confirmed',
      date: new Date().toISOString(),
    };
    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);
    saveCart([]);
    updateCartUI();
    renderCartDrawer();
    return order;
  }

  async function updateOrderStatus(orderId, newStatus) {
    const token = getAuthToken();
    if (token) {
      try {
        const data = await requestJson('/api/orders/' + orderId, {
          method: 'PATCH',
          headers: { Authorization: 'Bearer ' + token },
          body: JSON.stringify({ status: newStatus }),
        });
        if (data.success && data.order) {
          const orders = getOrders();
          const current = orders.find(o => o.id === orderId);
          if (current) {
            current.status = data.order.status;
            saveOrders(orders);
          } else {
            orders.unshift(data.order);
            saveOrders(orders);
          }
          return orders;
        }
      } catch (error) {
        // Fall back to local status update.
      }
    }

    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.status = newStatus;
      saveOrders(orders);
    }
    return orders;
  }

  async function createProduct(productData) {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');
    const data = await requestJson('/api/products', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
      body: JSON.stringify(productData),
    });
    if (data.success && data.product) {
      products.push(data.product);
      return data.product;
    }
    throw new Error(data.error || 'Unable to create product');
  }

  async function editProduct(productId, productData) {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');
    const data = await requestJson('/api/products/' + productId, {
      method: 'PATCH',
      headers: { Authorization: 'Bearer ' + token },
      body: JSON.stringify(productData),
    });
    if (data.success && data.product) {
      const index = products.findIndex((item) => item.id === Number(productId));
      if (index !== -1) {
        products[index] = data.product;
      }
      return data.product;
    }
    throw new Error(data.error || 'Unable to update product');
  }

  async function removeProduct(productId) {
    const token = getAuthToken();
    if (!token) throw new Error('Authentication required');
    const data = await requestJson('/api/products/' + productId, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer ' + token },
    });
    if (data.success) {
      const index = products.findIndex((item) => item.id === Number(productId));
      if (index !== -1) {
        products.splice(index, 1);
      }
      return true;
    }
    throw new Error(data.error || 'Unable to delete product');
  }

  // ========== UTILS ==========
  function getProduct(id) {
    return products.find(p => p.id === parseInt(id));
  }

  function getProductsByCategory(cat) {
    return cat ? products.filter(p => p.category === cat) : products;
  }

  function formatPrice(cents) {
    return '$' + cents.toFixed(2);
  }

  function showToast(msg) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast success';
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2500);
  }

  // ========== INIT ==========
  function init() {
    updateCartUI();
    renderCartDrawer();
    updatePromoCountdown();
    Promise.all([refreshOrders().catch(() => {}), loadCatalog().catch(() => {})])
      .finally(() => document.dispatchEvent(new Event('fashion-avenue-ready')));

    const cartToggleBtns = document.querySelectorAll('[data-cart-toggle]');
    cartToggleBtns.forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        openCartDrawer();
      });
    });

    const closeBtn = document.getElementById('cart-drawer-close');
    if (closeBtn) closeBtn.addEventListener('click', closeCartDrawer);

    const backdrop = document.getElementById('cart-drawer-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeCartDrawer);

    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape') closeCartDrawer();
    });
  }

  return {
    products,
    categories,
    getCart,
    saveCart,
    getCartCount,
    addToCart,
    removeFromCart,
    updateCartQty,
    cartSubtotal,
    updateCartUI,
    getOrders,
    refreshOrders,
    loadCatalog,
    placeOrder,
    updateOrderStatus,
    getProduct,
    getProductsByCategory,
    formatPrice,
    showToast,
    getCartSummary,
    renderCartDrawer,
    openCartDrawer,
    closeCartDrawer,
    init,
  };
})();

document.addEventListener('DOMContentLoaded', () => FASHION_AVENUE.init());
