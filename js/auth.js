/* ===== Fashion Avenue - Authentication System ===== */

const FA_AUTH = (() => {
  function getSessionToken() {
    try {
      const session = JSON.parse(sessionStorage.getItem('fa_session'));
      return session && session.token ? session.token : null;
    } catch {
      return null;
    }
  }

  function getSession() {
    try { return JSON.parse(sessionStorage.getItem('fa_session')); }
    catch { return null; }
  }

  function setSession(user) {
    sessionStorage.setItem('fa_session', JSON.stringify({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      token: user.token || null,
    }));
  }

  function clearSession() {
    sessionStorage.removeItem('fa_session');
  }

  async function api(path, options = {}) {
    const token = getSessionToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) {
      headers.Authorization = 'Bearer ' + token;
    }
    const response = await fetch(path, {
      headers,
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

  function getCurrentUser() {
    return getSession();
  }

  function isLoggedIn() {
    return getSession() !== null;
  }

  function isAdmin() {
    const s = getSession();
    return s && s.role === 'admin';
  }

  async function register(email, password, name) {
    try {
      const data = await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
      });
      if (data.success) {
        const user = { ...data.user, token: data.token };
        setSession(user);
        return { success: true, user };
      }
      return { success: false, error: data.error || 'Registration failed.' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async function login(email, password) {
    try {
      const data = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data.success) {
        const user = { ...data.user, token: data.token };
        setSession(user);
        return { success: true, user };
      }
      return { success: false, error: data.error || 'Invalid email or password.' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async function logout() {
    const session = getSession();
    if (session && session.token) {
      try {
        await api('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + session.token },
        });
      } catch (error) {
        // Ignore network issues and clear the local session.
      }
    }
    clearSession();
  }

  function getLoginRedirect() {
    const currentPath = window.location.pathname + window.location.search;
    const loginPath = window.location.pathname.includes('/admin/') ? '../login.html' : 'login.html';
    return loginPath + '?redirect=' + encodeURIComponent(currentPath);
  }

  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = getLoginRedirect();
      return false;
    }
    return true;
  }

  function requireAdmin() {
    if (!requireAuth()) return false;
    if (!isAdmin()) {
      window.location.href = '../index.html';
      return false;
    }
    return true;
  }

  function init() {
    const user = getCurrentUser();
    const navUserEls = document.querySelectorAll('.nav-user-name');
    navUserEls.forEach(el => {
      if (user) {
        el.textContent = user.name;
        el.style.display = 'inline';
      } else {
        el.style.display = 'none';
      }
    });
    const logoutBtns = document.querySelectorAll('.logout-btn');
    logoutBtns.forEach(btn => {
      btn.style.display = user ? 'inline' : 'none';
    });
  }

  return {
    register,
    login,
    logout,
    getCurrentUser,
    isLoggedIn,
    isAdmin,
    requireAuth,
    requireAdmin,
    init,
  };
})();

document.addEventListener('DOMContentLoaded', () => FA_AUTH.init());
