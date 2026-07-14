#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const rootDir = __dirname;
const dataFile = path.join(rootDir, 'data', 'app-data.json');
const publicDir = rootDir;

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateToken() {
  return crypto.randomBytes(24).toString('hex');
}

function getInitialData() {
  return {
    users: [
      {
        id: 'admin-1',
        email: 'admin@fashionavenue.com',
        password: hashPassword('admin123'),
        name: 'Admin',
        role: 'admin',
        token: null,
      },
    ],
    orders: [],
    products: [
      { id: 1, name: 'Tailored Wool Blazer', category: 'blazers', price: 289.00, originalPrice: 420.00, badge: 'new', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600&q=80', desc: 'Impeccably tailored wool blazer with a sleek silhouette.' },
      { id: 2, name: 'Silk Evening Gown', category: 'dresses', price: 495.00, originalPrice: null, badge: 'new', sizes: ['XS','S','M','L'], image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80', desc: 'Floor-length silk evening gown with a dramatic open back.' },
      { id: 3, name: 'Cashmere Turtleneck', category: 'tops', price: 198.00, originalPrice: 275.00, badge: 'sale', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80', desc: 'Ultra-soft pure cashmere turtleneck in a relaxed fit.' },
      { id: 4, name: 'Leather Ankle Boots', category: 'shoes', price: 340.00, originalPrice: null, badge: null, sizes: ['36','37','38','39','40','41'], image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&q=80', desc: 'Handcrafted Italian leather ankle boots.' },
      { id: 5, name: 'Structured Tote Bag', category: 'accessories', price: 560.00, originalPrice: 700.00, badge: 'sale', sizes: ['One Size'], image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80', desc: 'Architectural tote in textured calfskin leather.' },
      { id: 6, name: 'Pleated Wide-Leg Trousers', category: 'trousers', price: 225.00, originalPrice: null, badge: 'new', sizes: ['XS','S','M','L','XL'], image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80', desc: 'Fluid wide-leg trousers with sharp front pleats.' },
      { id: 7, name: 'Double-Breasted Coat', category: 'outerwear', price: 650.00, originalPrice: 820.00, badge: 'sale', sizes: ['S','M','L','XL'], image: 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=600&q=80', desc: 'Statement double-breasted coat in heavyweight wool-cashmere blend.' },
      { id: 8, name: 'Gold Chain Necklace', category: 'accessories', price: 185.00, originalPrice: null, badge: null, sizes: ['One Size'], image: 'https://images.unsplash.com/photo-1599643478518-a530e6421a56?w=600&q=80', desc: 'Bold 18k gold-plated chain necklace.' },
    ],
    categories: [
      { name: 'Dresses', slug: 'dresses' },
      { name: 'Blazers', slug: 'blazers' },
      { name: 'Outerwear', slug: 'outerwear' },
      { name: 'Accessories', slug: 'accessories' },
    ],
  };
}

function ensureDataFile() {
  if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(getInitialData(), null, 2));
  }
}

function loadData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

function saveData(data) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

function getAuthUser(data, token) {
  if (!token) return null;
  return data.users.find((user) => user.token === token) || null;
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) { 
    case '.html': return 'text/html; charset=utf-8';
    case '.css': return 'text/css; charset=utf-8';
    case '.js': return 'application/javascript; charset=utf-8';
    case '.json': return 'application/json; charset=utf-8';
    case '.png': return 'image/png';
    case '.jpg':
    case '.jpeg': return 'image/jpeg';
    case '.svg': return 'image/svg+xml';
    case '.ico': return 'image/x-icon';
    default: return 'application/octet-stream';
  }
}

function serveStatic(req, res) {
  let requestPath = new URL(req.url, `http://${req.headers.host}`).pathname;
  if (requestPath === '/') requestPath = '/index.html';
  const safePath = path.normalize(requestPath).replace(/^\.+/, '');
  const filePath = path.join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      sendJson(res, 404, { error: 'Not found' });
      return;
    }

    fs.readFile(filePath, (readError, content) => {
      if (readError) {
        sendJson(res, 500, { error: 'Unable to read file' });
        return;
      }
      res.writeHead(200, { 'Content-Type': getContentType(filePath) });
      res.end(content);
    });
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (pathname.startsWith('/api/')) {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      const data = loadData();
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      const authUser = getAuthUser(data, token);

      try {
        if (pathname === '/api/health') {
          sendJson(res, 200, { status: 'ok' });
          return;
        }

        const productByIdMatch = pathname.match(/^\/api\/products\/(\d+)$/);
        if (pathname === '/api/products' && req.method === 'GET') {
          const category = url.searchParams.get('category');
          let products = data.products;
          if (category) {
            products = products.filter((item) => item.category === category);
          }
          sendJson(res, 200, { products });
          return;
        }

        if (productByIdMatch && req.method === 'GET') {
          const id = Number(productByIdMatch[1]);
          const product = data.products.find((item) => item.id === id);
          if (!product) {
            sendJson(res, 404, { success: false, error: 'Product not found' });
            return;
          }
          sendJson(res, 200, { product });
          return;
        }

        if (pathname === '/api/categories' && req.method === 'GET') {
          sendJson(res, 200, { categories: data.categories });
          return;
        }

        if (pathname === '/api/products' && req.method === 'POST') {
          if (!authUser || authUser.role !== 'admin') {
            sendJson(res, 403, { success: false, error: 'Admin access required' });
            return;
          }
          const payload = body ? JSON.parse(body) : {};
          if (!payload.name || !payload.category || !payload.price || !payload.sizes || !payload.image || !payload.desc) {
            sendJson(res, 400, { success: false, error: 'All required product fields must be provided.' });
            return;
          }
          const nextId = data.products.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
          const product = {
            id: nextId,
            name: payload.name,
            category: payload.category,
            price: Number(payload.price),
            originalPrice: payload.originalPrice ? Number(payload.originalPrice) : null,
            badge: payload.badge || null,
            sizes: Array.isArray(payload.sizes) ? payload.sizes : String(payload.sizes).split(',').map((v) => v.trim()).filter(Boolean),
            image: payload.image,
            desc: payload.desc,
          };
          data.products.push(product);
          saveData(data);
          sendJson(res, 201, { success: true, product });
          return;
        }

        if (pathname.startsWith('/api/products/') && req.method === 'PATCH') {
          if (!authUser || authUser.role !== 'admin') {
            sendJson(res, 403, { success: false, error: 'Admin access required' });
            return;
          }
          const id = Number(pathname.split('/').pop());
          const product = data.products.find((item) => item.id === id);
          if (!product) {
            sendJson(res, 404, { success: false, error: 'Product not found' });
            return;
          }
          const payload = body ? JSON.parse(body) : {};
          Object.assign(product, {
            name: payload.name ?? product.name,
            category: payload.category ?? product.category,
            price: payload.price !== undefined ? Number(payload.price) : product.price,
            originalPrice: payload.originalPrice !== undefined ? (payload.originalPrice ? Number(payload.originalPrice) : null) : product.originalPrice,
            badge: payload.badge !== undefined ? payload.badge : product.badge,
            sizes: payload.sizes !== undefined ? (Array.isArray(payload.sizes) ? payload.sizes : String(payload.sizes).split(',').map((v) => v.trim()).filter(Boolean)) : product.sizes,
            image: payload.image ?? product.image,
            desc: payload.desc ?? product.desc,
          });
          saveData(data);
          sendJson(res, 200, { success: true, product });
          return;
        }

        if (pathname.startsWith('/api/products/') && req.method === 'DELETE') {
          if (!authUser || authUser.role !== 'admin') {
            sendJson(res, 403, { success: false, error: 'Admin access required' });
            return;
          }
          const id = Number(pathname.split('/').pop());
          const index = data.products.findIndex((item) => item.id === id);
          if (index === -1) {
            sendJson(res, 404, { success: false, error: 'Product not found' });
            return;
          }
          data.products.splice(index, 1);
          saveData(data);
          sendJson(res, 200, { success: true });
          return;
        }

        if (pathname === '/api/auth/register' && req.method === 'POST') {
          const payload = body ? JSON.parse(body) : {};
          if (!payload.email || !payload.password || !payload.name) {
            sendJson(res, 400, { success: false, error: 'Name, email, and password are required.' });
            return;
          }
          const exists = data.users.some((user) => user.email.toLowerCase() === payload.email.toLowerCase());
          if (exists) {
            sendJson(res, 409, { success: false, error: 'An account with this email already exists.' });
            return;
          }
          const newUser = {
            id: `user-${Date.now()}`,
            email: payload.email,
            password: hashPassword(payload.password),
            name: payload.name,
            role: 'customer',
            token: null,
          };
          const newToken = generateToken();
          newUser.token = newToken;
          data.users.push(newUser);
          saveData(data);
          sendJson(res, 201, { success: true, token: newToken, user: sanitizeUser(newUser) });
          return;
        }

        if (pathname === '/api/auth/login' && req.method === 'POST') {
          const payload = body ? JSON.parse(body) : {};
          const user = data.users.find((entry) => entry.email.toLowerCase() === (payload.email || '').toLowerCase());
          if (!user || user.password !== hashPassword(payload.password || '')) {
            sendJson(res, 401, { success: false, error: 'Invalid email or password.' });
            return;
          }
          const newToken = generateToken();
          user.token = newToken;
          saveData(data);
          sendJson(res, 200, { success: true, token: newToken, user: sanitizeUser(user) });
          return;
        }

        if (pathname === '/api/auth/me' && req.method === 'GET') {
          if (!authUser) {
            sendJson(res, 401, { success: false, error: 'Not authenticated' });
            return;
          }
          sendJson(res, 200, { success: true, user: sanitizeUser(authUser) });
          return;
        }

        if (pathname === '/api/auth/logout' && req.method === 'POST') {
          if (authUser) {
            authUser.token = null;
            saveData(data);
          }
          sendJson(res, 200, { success: true });
          return;
        }

        if (pathname === '/api/orders' && req.method === 'GET') {
          if (!authUser) {
            sendJson(res, 401, { success: false, error: 'Not authenticated' });
            return;
          }
          const visibleOrders = authUser.role === 'admin'
            ? data.orders
            : data.orders.filter((order) => order.customer && order.customer.email === authUser.email);
          sendJson(res, 200, { orders: visibleOrders });
          return;
        }

        if (pathname === '/api/orders' && req.method === 'POST') {
          if (!authUser) {
            sendJson(res, 401, { success: false, error: 'Not authenticated' });
            return;
          }
          const payload = body ? JSON.parse(body) : {};
          const order = {
            id: `FA-${Date.now().toString(36).toUpperCase()}`,
            items: payload.items || [],
            subtotal: payload.subtotal || 0,
            tax: payload.tax || 0,
            total: payload.total || 0,
            customer: payload.customer || {},
            status: 'Confirmed',
            date: new Date().toISOString(),
            userId: authUser.id,
          };
          data.orders.unshift(order);
          saveData(data);
          sendJson(res, 201, { success: true, order });
          return;
        }

        if (pathname.startsWith('/api/orders/') && req.method === 'PATCH') {
          if (!authUser || authUser.role !== 'admin') {
            sendJson(res, 403, { success: false, error: 'Admin access required' });
            return;
          }
          const orderId = pathname.split('/').pop();
          const payload = body ? JSON.parse(body) : {};
          const order = data.orders.find((entry) => entry.id === orderId);
          if (!order) {
            sendJson(res, 404, { success: false, error: 'Order not found' });
            return;
          }
          order.status = payload.status || order.status;
          saveData(data);
          sendJson(res, 200, { success: true, order });
          return;
        }

        sendJson(res, 404, { error: 'Endpoint not found' });
      } catch (error) {
        sendJson(res, 400, { error: 'Invalid request body' });
      }
    });
    return;
  }

  serveStatic(req, res);
});

const port = process.env.PORT || 8000;
server.listen(port, () => {
  console.log(`Fashion Avenue backend running at http://127.0.0.1:${port}`);
});
