export const API_BASE = 'http://localhost:3000';

export function assetUrl(path) {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {} } = options;
  const fetchOptions = {
    method,
    credentials: 'include',
    headers: { ...headers },
  };

  if (body !== undefined) {
    fetchOptions.headers['Content-Type'] = 'application/json';
    fetchOptions.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, fetchOptions);
  } catch {
    throw new ApiError(
      'Die Verbindung zum Server konnte nicht hergestellt werden. Bitte versuche es später erneut.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const fallback =
      response.status === 401
        ? 'Bitte melde dich an, um fortzufahren.'
        : response.status === 403
          ? 'Für diese Aktion besteht keine Berechtigung.'
          : response.status === 404
            ? 'Der angeforderte Inhalt wurde nicht gefunden.'
            : 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.';
    const message = (data && data.message) || fallback;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  // Produkte & Katalog
  getProducts: () => apiRequest('/products'),
  getProduct: (id) => apiRequest(`/products/${encodeURIComponent(id)}`),
  updateProduct: (id, payload) =>
    apiRequest(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  getCustomColors: () => apiRequest('/custom-colors'),
  getDesigns: () => apiRequest('/designs'),
  getShippingOptions: () => apiRequest('/shipping-options'),

  // Authentifizierung & Konto
  register: (payload) => apiRequest('/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/login', { method: 'POST', body: payload }),
  logout: () => apiRequest('/logout', { method: 'POST' }),
  getMe: () => apiRequest('/me'),
  updateMe: (payload) => apiRequest('/me', { method: 'PUT', body: payload }),
  updatePassword: (payload) => apiRequest('/me/password', { method: 'PUT', body: payload }),
  deleteMe: () => apiRequest('/me', { method: 'DELETE' }),

  // Wunschliste
  getWishlist: () => apiRequest('/wishlist'),
  addToWishlist: (payload) => apiRequest('/wishlist', { method: 'POST', body: payload }),
  removeFromWishlist: (itemId) =>
    apiRequest(`/wishlist/${encodeURIComponent(itemId)}`, { method: 'DELETE' }),

  // Warenkorb
  getCart: () => apiRequest('/cart'),
  addToCart: (payload) => apiRequest('/cart', { method: 'POST', body: payload }),
  updateCartItem: (itemId, payload) =>
    apiRequest(`/cart/${encodeURIComponent(itemId)}`, { method: 'PUT', body: payload }),
  removeCartItem: (itemId) =>
    apiRequest(`/cart/${encodeURIComponent(itemId)}`, { method: 'DELETE' }),

  // Bestellungen
  createOrder: (payload) => apiRequest('/orders', { method: 'POST', body: payload }),
  getOrders: () => apiRequest('/orders'),
  cancelOrder: (id) =>
    apiRequest(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'PUT' }),
  updateOrderStatus: (id, status) =>
    apiRequest(`/orders/${encodeURIComponent(id)}/status`, {
      method: 'PUT',
      body: { status },
    }),

  // Kontakt
  sendContact: (payload) => apiRequest('/contact', { method: 'POST', body: payload }),

  // Admin
  getUsers: () => apiRequest('/users'),
  getAdmins: () => apiRequest('/admins'),
  createAdmin: (payload) => apiRequest('/admins', { method: 'POST', body: payload }),
  updateAdmin: (id, payload) =>
    apiRequest(`/admins/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteAdmin: (id) =>
    apiRequest(`/admins/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
