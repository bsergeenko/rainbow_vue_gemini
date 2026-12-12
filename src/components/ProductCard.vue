<template>
  <article class="product-card card">
    <div class="product-card-media">
      <RouterLink :to="productLink" class="product-card-image-link">
        <img
          :src="assetUrl(image)"
          :alt="`${product.name} in ${getColorLabel(color)}`"
          class="product-card-image"
          loading="lazy"
        />
      </RouterLink>

      <button
        type="button"
        class="wishlist-btn"
        :class="{ 'is-saved': saved }"
        :disabled="busy"
        :aria-pressed="String(saved)"
        :aria-label="saved ? 'Von der Wunschliste entfernen' : 'Zur Wunschliste hinzufügen'"
        @click="handleWishlistClick"
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          :fill="saved ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M12 20.4 4.7 13.4a4.8 4.8 0 0 1 6.8-6.8L12 7.2l.5-.6a4.8 4.8 0 0 1 6.8 6.8L12 20.4Z" />
        </svg>
      </button>
    </div>

    <div class="product-card-body">
      <RouterLink :to="productLink" class="product-card-name">
        {{ product.name }}
      </RouterLink>

      <div class="product-card-color">
        <span class="color-dot" :style="{ backgroundColor: getColorSwatch(color) }"></span>
        <span>{{ getColorLabel(color) }}</span>
        <span v-if="product.category === 'kids' && product.subcategory" class="product-card-sub">
          · {{ getSubcategoryLabel(product.subcategory) }}
        </span>
      </div>

      <div class="product-card-price">
        {{ formatProductListPrice(product) }}
      </div>
    </div>
  </article>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { assetUrl } from '../api/client';
import { isLoggedIn } from '../stores/auth';
import {
  findWishlistItem,
  addToWishlist,
  removeWishlistItem,
} from '../stores/wishlist';
import { notify } from '../stores/notifications';
import {
  getColorLabel,
  getColorSwatch,
  getSubcategoryLabel,
  formatProductListPrice,
} from '../utils/labels';

const props = defineProps({
  product: { type: Object, required: true },
  color: { type: String, required: true },
  image: { type: String, required: true },
});

const router = useRouter();
const busy = ref(false);

const productLink = computed(() => ({
  name: 'product-detail',
  params: { id: props.product.id },
  query: { color: props.color },
}));

const wishlistEntry = computed(() =>
  findWishlistItem(props.product.id, props.color)
);
const saved = computed(() => Boolean(wishlistEntry.value));

async function handleWishlistClick() {
  if (!isLoggedIn.value) {
    router.push({ name: 'login' });
    return;
  }

  busy.value = true;
  try {
    if (wishlistEntry.value) {
      await removeWishlistItem(wishlistEntry.value.itemId);
      notify('Artikel wurde von der Wunschliste entfernt.', 'info');
    } else {
      await addToWishlist(props.product.id, props.color);
      notify('Artikel wurde zur Wunschliste hinzugefügt.', 'success');
    }
  } catch (err) {
    notify(err.message || 'Wunschliste konnte nicht aktualisiert werden.', 'error');
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.product-card-media {
  position: relative;
  aspect-ratio: 3 / 4;
  background-color: var(--bg-subtle);
  overflow: hidden;
}

.product-card-image-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.product-card-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 320ms ease;
}

.product-card:hover .product-card-image {
  transform: scale(1.03);
}

.wishlist-btn {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(27, 27, 31, 0.12);
  background-color: rgba(255, 255, 255, 0.94);
  color: var(--ink-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-xs);
  transition: transform var(--transition-fast), color var(--transition-fast),
    background-color var(--transition-fast);
}

.wishlist-btn:hover:not(:disabled) {
  transform: scale(1.06);
  color: var(--accent-warm);
}

.wishlist-btn.is-saved {
  color: var(--accent-warm);
  border-color: rgba(201, 74, 74, 0.3);
}

.product-card-body {
  padding: 1rem 1.1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  flex: 1;
}

.product-card-name {
  font-weight: 600;
  font-size: 1rem;
  line-height: 1.3;
  color: var(--ink-primary);
}

.product-card-name:hover {
  color: var(--accent);
  text-decoration: underline;
}

.product-card-color {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.88rem;
  color: var(--ink-secondary);
}

.product-card-sub {
  color: var(--ink-muted);
}

.product-card-price {
  margin-top: auto;
  padding-top: 0.35rem;
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--ink-primary);
}
</style>
