<template>
  <section class="page-section">
    <div class="container">
      <div v-if="fromAccount" class="back-bar">
        <RouterLink to="/konto" class="btn btn-secondary btn-sm">
          ← Zurück zum Benutzerkonto
        </RouterLink>
      </div>

      <div class="page-header">
        <h1 class="page-title">Meine Wunschliste</h1>
        <p class="page-subtitle">
          Deine gespeicherten Lieblingsmodelle auf einen Blick.
        </p>
      </div>

      <LoadingState v-if="wishlistStore.loading" text="Wunschliste wird geladen …" />

      <ErrorState
        v-else-if="wishlistStore.error"
        :message="wishlistStore.error"
        @retry="loadWishlist"
      />

      <div v-else-if="wishlistStore.items.length === 0" class="empty-state">
        <p>Deine Wunschliste ist leer.</p>
        <RouterLink to="/" class="btn btn-primary">
          Produkte entdecken
        </RouterLink>
      </div>

      <div v-else class="product-grid">
        <article
          v-for="item in wishlistStore.items"
          :key="item.itemId"
          class="wishlist-card card"
        >
          <div class="wishlist-card-media">
            <RouterLink :to="getProductLink(item)" class="wishlist-image-link">
              <img
                v-if="getItemImage(item)"
                :src="assetUrl(getItemImage(item))"
                :alt="`${getProductName(item)} in ${getColorLabel(item.color)}`"
              />
            </RouterLink>

            <button
              type="button"
              class="wishlist-remove-btn"
              :disabled="removingId === item.itemId"
              aria-pressed="true"
              aria-label="Von der Wunschliste entfernen"
              @click="handleRemove(item.itemId)"
            >
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="currentColor"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 20.4 4.7 13.4a4.8 4.8 0 0 1 6.8-6.8L12 7.2l.5-.6a4.8 4.8 0 0 1 6.8 6.8L12 20.4Z" />
              </svg>
            </button>
          </div>

          <div class="wishlist-card-body">
            <RouterLink :to="getProductLink(item)" class="wishlist-card-name">
              {{ getProductName(item) }}
            </RouterLink>

            <div class="wishlist-card-color">
              <span class="color-dot" :style="{ backgroundColor: getColorSwatch(item.color) }"></span>
              <span>{{ getColorLabel(item.color) }}</span>
            </div>

            <div class="wishlist-card-price">
              {{ formatProductListPrice(getProduct(item)) }}
            </div>

            <RouterLink :to="getProductLink(item)" class="btn btn-secondary btn-sm btn-block">
              Größe wählen
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { assetUrl } from '../api/client';
import { wishlistStore, loadWishlist, removeWishlistItem } from '../stores/wishlist';
import { loadProducts, findProductById } from '../stores/catalog';
import { notify } from '../stores/notifications';
import {
  getColorLabel,
  getColorSwatch,
  formatProductListPrice,
} from '../utils/labels';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';

const route = useRoute();
const removingId = ref('');

const fromAccount = computed(() => route.query.from === 'account');

function getProduct(item) {
  return item.product || findProductById(item.productId);
}

function getProductName(item) {
  return getProduct(item)?.name || 'Produkt';
}

function getItemImage(item) {
  const prod = getProduct(item);
  const imgs = prod?.imagesByColor?.[item.color];
  if (Array.isArray(imgs) && imgs.length > 0) return imgs[0];
  const fallbackList = prod?.imagesByColor ? Object.values(prod.imagesByColor)[0] : null;
  return Array.isArray(fallbackList) && fallbackList.length > 0 ? fallbackList[0] : '';
}

function getProductLink(item) {
  return {
    name: 'product-detail',
    params: { id: item.productId },
    query: { color: item.color },
  };
}

async function handleRemove(itemId) {
  removingId.value = itemId;
  try {
    await removeWishlistItem(itemId);
    notify('Artikel wurde von der Wunschliste entfernt.', 'info');
  } catch (err) {
    notify(err.message || 'Artikel konnte nicht entfernt werden.', 'error');
  } finally {
    removingId.value = '';
  }
}

onMounted(async () => {
  await Promise.all([loadWishlist(), loadProducts().catch(() => {})]);
});
</script>

<style scoped>
.back-bar {
  margin-bottom: 1.25rem;
}

.wishlist-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.wishlist-card-media {
  position: relative;
  aspect-ratio: 3 / 4;
  background-color: var(--bg-subtle);
  overflow: hidden;
}

.wishlist-image-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.wishlist-image-link img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.wishlist-remove-btn {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(201, 74, 74, 0.3);
  background-color: rgba(255, 255, 255, 0.94);
  color: var(--accent-warm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-xs);
}

.wishlist-remove-btn:hover:not(:disabled) {
  background-color: var(--error-bg);
}

.wishlist-card-body {
  padding: 1rem 1.1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.wishlist-card-name {
  font-weight: 600;
  font-size: 1rem;
  color: var(--ink-primary);
}

.wishlist-card-name:hover {
  color: var(--accent);
  text-decoration: underline;
}

.wishlist-card-color {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.88rem;
  color: var(--ink-secondary);
}

.wishlist-card-price {
  font-weight: 700;
  font-size: 1.05rem;
  margin-bottom: 0.35rem;
}
</style>
