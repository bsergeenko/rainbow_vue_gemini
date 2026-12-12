import { reactive, computed } from 'vue';
import { api } from '../api/client';

export const cartStore = reactive({
  items: [],
  loading: false,
  loaded: false,
  error: '',
});

export const cartTotalCount = computed(() =>
  cartStore.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
);

export async function loadCart() {
  cartStore.loading = true;
  cartStore.error = '';
  try {
    const data = await api.getCart();
    cartStore.items = Array.isArray(data) ? data : [];
    cartStore.loaded = true;
    return cartStore.items;
  } catch (err) {
    cartStore.error = err.message || 'Warenkorb konnte nicht geladen werden.';
    return cartStore.items;
  } finally {
    cartStore.loading = false;
  }
}

export async function addToCart(payload) {
  await api.addToCart(payload);
  await loadCart();
}

export async function updateCartQuantity(itemId, quantity) {
  const safeQty = Math.max(1, Number(quantity) || 1);
  await api.updateCartItem(itemId, { quantity: safeQty });
  await loadCart();
}

export async function removeCartItem(itemId) {
  await api.removeCartItem(itemId);
  await loadCart();
}

export function clearLocalCart() {
  cartStore.items = [];
}
