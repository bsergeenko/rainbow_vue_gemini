import { reactive, computed } from 'vue';
import { api } from '../api/client';
import { loadCart } from './cart';
import { loadWishlist, clearLocalWishlist } from './wishlist';

export const authStore = reactive({
  user: null,
  initialized: false,
  loading: false,
});

export const isLoggedIn = computed(() => Boolean(authStore.user));
export const isAdmin = computed(
  () => authStore.user?.role === 'admin' || authStore.user?.role === 'main_admin'
);
export const isMainAdmin = computed(() => authStore.user?.role === 'main_admin');
export const isCustomer = computed(() => authStore.user?.role === 'user');

export async function initAuth() {
  if (authStore.initialized) return authStore.user;
  authStore.loading = true;
  try {
    const user = await api.getMe();
    authStore.user = user;
  } catch {
    authStore.user = null;
  } finally {
    authStore.initialized = true;
    authStore.loading = false;
  }

  if (authStore.user && authStore.user.role === 'user') {
    await Promise.all([loadCart(), loadWishlist()]);
  } else if (!authStore.user) {
    await loadCart();
  }

  return authStore.user;
}

export async function refreshMe() {
  try {
    const user = await api.getMe();
    authStore.user = user;
    return user;
  } catch (err) {
    if (err.status === 401) {
      authStore.user = null;
      clearLocalWishlist();
    }
    throw err;
  }
}

export async function login(email, password) {
  await api.login({ email, password });
  const user = await api.getMe();
  authStore.user = user;
  authStore.initialized = true;

  if (user.role === 'user') {
    await Promise.all([loadCart(), loadWishlist()]);
  } else {
    clearLocalWishlist();
  }
  return user;
}

export async function logout() {
  try {
    await api.logout();
  } finally {
    authStore.user = null;
    clearLocalWishlist();
    await loadCart();
  }
}

export async function deleteOwnAccount() {
  await api.deleteMe();
  authStore.user = null;
  clearLocalWishlist();
  await loadCart();
}
