import { reactive } from 'vue';
import { api } from '../api/client';

export const wishlistStore = reactive({
  items: [],
  loading: false,
  loaded: false,
  error: '',
});

export async function loadWishlist() {
  wishlistStore.loading = true;
  wishlistStore.error = '';
  try {
    const data = await api.getWishlist();
    wishlistStore.items = Array.isArray(data) ? data : [];
    wishlistStore.loaded = true;
    return wishlistStore.items;
  } catch (err) {
    if (err.status === 401) {
      wishlistStore.items = [];
      wishlistStore.loaded = true;
      return [];
    }
    wishlistStore.error = err.message || 'Wunschliste konnte nicht geladen werden.';
    return wishlistStore.items;
  } finally {
    wishlistStore.loading = false;
  }
}

export function findWishlistItem(productId, color) {
  return (
    wishlistStore.items.find(
      (item) => item.productId === productId && item.color === color
    ) || null
  );
}

export function isInWishlist(productId, color) {
  return Boolean(findWishlistItem(productId, color));
}

export async function addToWishlist(productId, color) {
  await api.addToWishlist({ productId, color });
  await loadWishlist();
}

export async function removeWishlistItem(itemId) {
  await api.removeFromWishlist(itemId);
  await loadWishlist();
}

export function clearLocalWishlist() {
  wishlistStore.items = [];
  wishlistStore.loaded = false;
  wishlistStore.error = '';
}
