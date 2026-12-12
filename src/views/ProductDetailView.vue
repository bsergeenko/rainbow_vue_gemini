<template>
  <NotFoundView v-if="notFound" />

  <section v-else class="page-section">
    <div class="container">
      <LoadingState v-if="loading" text="Produktdetails werden geladen …" />

      <ErrorState
        v-else-if="error"
        :message="error"
        @retry="fetchProduct"
      />

      <div v-else-if="product" class="product-detail-layout">
        <!-- Produktbilder (5.3) -->
        <div class="gallery-column">
          <div class="main-image-frame card">
            <img
              v-if="activeImage"
              :src="assetUrl(activeImage)"
              :alt="`${product.name} in ${getColorLabel(selectedColor)}`"
              class="main-image"
            />
          </div>

          <div
            v-if="currentColorImages.length > 1"
            class="thumbnail-strip"
            role="list"
            aria-label="Produktansichten"
          >
            <button
              v-for="(img, idx) in currentColorImages"
              :key="img"
              type="button"
              class="thumbnail-btn"
              :class="{ 'is-selected': idx === activeImageIndex }"
              :aria-pressed="String(idx === activeImageIndex)"
              :aria-label="`Ansicht ${idx + 1} anzeigen`"
              @click="activeImageIndex = idx"
            >
              <img :src="assetUrl(img)" :alt="`${product.name} Ansicht ${idx + 1}`" />
            </button>
          </div>
        </div>

        <!-- Produktinformationen (5.2, 5.4, 5.5, 5.6, 5.7) -->
        <div class="info-column">
          <div class="breadcrumb">
            <RouterLink :to="`/kategorie/${product.category}`" class="breadcrumb-link">
              {{ getCategoryLabel(product.category) }}
            </RouterLink>
            <span v-if="product.subcategory" class="breadcrumb-sep">/</span>
            <span v-if="product.subcategory">{{ getSubcategoryLabel(product.subcategory) }}</span>
          </div>

          <div class="title-row">
            <h1 class="detail-title">{{ product.name }}</h1>
            <button
              type="button"
              class="detail-wishlist-btn"
              :class="{ 'is-saved': isSaved }"
              :disabled="wishlistBusy || !selectedColor"
              :aria-pressed="String(isSaved)"
              :aria-label="isSaved ? 'Von der Wunschliste entfernen' : 'Zur Wunschliste hinzufügen'"
              @click="handleWishlistToggle"
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                :fill="isSaved ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 20.4 4.7 13.4a4.8 4.8 0 0 1 6.8-6.8L12 7.2l.5-.6a4.8 4.8 0 0 1 6.8 6.8L12 20.4Z" />
              </svg>
            </button>
          </div>

          <div class="detail-price">{{ displayPrice }}</div>

          <p class="detail-description">{{ product.description }}</p>

          <!-- Farbauswahl (5.4) -->
          <div class="option-block">
            <div class="option-label">
              Farbe: <strong>{{ getColorLabel(selectedColor) }}</strong>
            </div>
            <div class="chip-group" role="group" aria-label="Farbe auswählen">
              <button
                v-for="color in availableColors"
                :key="color"
                type="button"
                class="chip"
                :class="{ 'is-selected': selectedColor === color }"
                :aria-pressed="String(selectedColor === color)"
                @click="selectColor(color)"
              >
                <span class="color-dot" :style="{ backgroundColor: getColorSwatch(color) }"></span>
                {{ getColorLabel(color) }}
              </button>
            </div>
          </div>

          <!-- Größenauswahl (5.5) -->
          <div class="option-block">
            <div class="option-label">
              Größe:
              <strong v-if="selectedSize">{{ formatSize(selectedSize) }}</strong>
              <span v-else class="option-placeholder">Bitte auswählen</span>
            </div>
            <div class="chip-group" role="group" aria-label="Größe auswählen">
              <button
                v-for="size in product.sizes"
                :key="size"
                type="button"
                class="chip"
                :class="{ 'is-selected': selectedSize === size }"
                :aria-pressed="String(selectedSize === size)"
                @click="selectSize(size)"
              >
                {{ formatSize(size) }}
              </button>
            </div>
            <p v-if="sizeError" class="form-error" role="alert">{{ sizeError }}</p>
          </div>

          <!-- In den Warenkorb (5.6) -->
          <div class="action-block">
            <button
              type="button"
              class="btn btn-primary btn-lg btn-block"
              :disabled="addingToCart"
              @click="handleAddToCart"
            >
              {{ addingToCart ? 'Wird hinzugefügt …' : 'In den Warenkorb' }}
            </button>
          </div>

          <!-- Dein Design Link nur bei customizable: true (5.7) -->
          <div v-if="product.customizable" class="customizable-box card">
            <p class="customizable-text">
              Dieses Modell lässt sich mit eigenem Rückenmotiv, Wunschfarbe und Taschendesign gestalten.
            </p>
            <RouterLink
              to="/dein-design"
              class="btn btn-secondary"
              @click="triggerConfiguratorReset"
            >
              Dein Design
            </RouterLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api, assetUrl } from '../api/client';
import { isLoggedIn } from '../stores/auth';
import { addToCart } from '../stores/cart';
import {
  findWishlistItem,
  addToWishlist,
  removeWishlistItem,
} from '../stores/wishlist';
import { notify } from '../stores/notifications';
import { triggerConfiguratorReset } from '../stores/configuratorReset';
import {
  getCategoryLabel,
  getSubcategoryLabel,
  getColorLabel,
  getColorSwatch,
  getAvailableColors,
  formatSize,
  formatPrice,
  getProductMinPrice,
} from '../utils/labels';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import NotFoundView from './NotFoundView.vue';

const route = useRoute();
const router = useRouter();

const product = ref(null);
const loading = ref(true);
const error = ref('');
const notFound = ref(false);

const selectedColor = ref('');
const selectedSize = ref('');
const activeImageIndex = ref(0);
const sizeError = ref('');
const addingToCart = ref(false);
const wishlistBusy = ref(false);

const availableColors = computed(() => getAvailableColors(product.value));

const currentColorImages = computed(() => {
  if (!product.value || !selectedColor.value) return [];
  return product.value.imagesByColor?.[selectedColor.value] || [];
});

const activeImage = computed(
  () => currentColorImages.value[activeImageIndex.value] || currentColorImages.value[0] || ''
);

const displayPrice = computed(() => {
  if (!product.value) return '';
  if (product.value.pricesBySize) {
    if (selectedSize.value && product.value.pricesBySize[selectedSize.value] !== undefined) {
      return formatPrice(product.value.pricesBySize[selectedSize.value]);
    }
    return `ab ${formatPrice(getProductMinPrice(product.value))}`;
  }
  return formatPrice(product.value.price);
});

const wishlistEntry = computed(() => {
  if (!product.value || !selectedColor.value) return null;
  return findWishlistItem(product.value.id, selectedColor.value);
});
const isSaved = computed(() => Boolean(wishlistEntry.value));

function applyInitialColor() {
  const colors = availableColors.value;
  const queryColor = typeof route.query.color === 'string' ? route.query.color : '';
  if (queryColor && colors.includes(queryColor)) {
    selectedColor.value = queryColor;
  } else {
    selectedColor.value = colors[0] || '';
  }
  activeImageIndex.value = 0;
}

async function fetchProduct() {
  loading.value = true;
  error.value = '';
  notFound.value = false;
  product.value = null;
  selectedSize.value = '';
  sizeError.value = '';

  try {
    const data = await api.getProduct(route.params.id);
    product.value = data;
    applyInitialColor();
  } catch (err) {
    if (err.status === 404) {
      notFound.value = true;
    } else {
      error.value = err.message || 'Produkt konnte nicht geladen werden.';
    }
  } finally {
    loading.value = false;
  }
}

function selectColor(color) {
  selectedColor.value = color;
  activeImageIndex.value = 0;
}

function selectSize(size) {
  selectedSize.value = size;
  sizeError.value = '';
}

async function handleAddToCart() {
  if (!selectedColor.value) {
    notify('Bitte wähle eine Farbe aus.', 'error');
    return;
  }
  if (!selectedSize.value) {
    sizeError.value = 'Bitte wähle eine Größe aus.';
    return;
  }

  addingToCart.value = true;
  try {
    await addToCart({
      productId: product.value.id,
      color: selectedColor.value,
      size: selectedSize.value,
      quantity: 1,
    });
    notify('Das Produkt wurde zum Warenkorb hinzugefügt.', 'success');
  } catch (err) {
    notify(err.message || 'Produkt konnte nicht zum Warenkorb hinzugefügt werden.', 'error');
  } finally {
    addingToCart.value = false;
  }
}

async function handleWishlistToggle() {
  if (!isLoggedIn.value) {
    router.push({ name: 'login' });
    return;
  }
  if (!product.value || !selectedColor.value) return;

  wishlistBusy.value = true;
  try {
    if (wishlistEntry.value) {
      await removeWishlistItem(wishlistEntry.value.itemId);
      notify('Artikel wurde von der Wunschliste entfernt.', 'info');
    } else {
      await addToWishlist(product.value.id, selectedColor.value);
      notify('Artikel wurde zur Wunschliste hinzugefügt.', 'success');
    }
  } catch (err) {
    notify(err.message || 'Wunschliste konnte nicht aktualisiert werden.', 'error');
  } finally {
    wishlistBusy.value = false;
  }
}

watch(
  () => route.params.id,
  () => {
    fetchProduct();
  }
);

watch(
  () => route.query.color,
  (newColor) => {
    if (newColor && availableColors.value.includes(newColor)) {
      selectedColor.value = newColor;
      activeImageIndex.value = 0;
    }
  }
);

onMounted(() => {
  fetchProduct();
});
</script>

<style scoped>
.product-detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 2.5rem;
  align-items: start;
}

.gallery-column {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.main-image-frame {
  aspect-ratio: 3 / 4;
  background-color: var(--bg-subtle);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem;
}

.main-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.thumbnail-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
}

.thumbnail-btn {
  width: 78px;
  aspect-ratio: 3 / 4;
  padding: 0.25rem;
  border-radius: var(--radius-sm);
  border: 2px solid var(--border-light);
  background-color: var(--bg-subtle);
  overflow: hidden;
  transition: border-color var(--transition-fast), transform var(--transition-fast);
}

.thumbnail-btn:hover {
  border-color: var(--ink-secondary);
}

.thumbnail-btn.is-selected {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px rgba(29, 53, 87, 0.16);
}

.thumbnail-btn img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.info-column {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.88rem;
  color: var(--ink-secondary);
}

.breadcrumb-link {
  color: var(--accent);
  font-weight: 600;
}

.breadcrumb-link:hover {
  text-decoration: underline;
}

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.detail-title {
  margin: 0;
  font-size: clamp(1.6rem, 3vw, 2.15rem);
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.detail-wishlist-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1.5px solid var(--border-strong);
  background-color: var(--bg-surface);
  color: var(--ink-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.detail-wishlist-btn:hover:not(:disabled) {
  border-color: var(--accent-warm);
  color: var(--accent-warm);
}

.detail-wishlist-btn.is-saved {
  border-color: var(--accent-warm);
  background-color: var(--error-bg);
  color: var(--accent-warm);
}

.detail-price {
  font-size: 1.55rem;
  font-weight: 700;
  color: var(--ink-primary);
}

.detail-description {
  margin: 0;
  color: var(--ink-secondary);
  font-size: 1rem;
  line-height: 1.65;
}

.option-block {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.option-label {
  font-size: 0.94rem;
  color: var(--ink-secondary);
}

.option-label strong {
  color: var(--ink-primary);
}

.option-placeholder {
  color: var(--ink-muted);
}

.action-block {
  padding-top: 0.35rem;
}

.customizable-box {
  padding: 1.25rem;
  background-color: var(--bg-page);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.85rem;
}

.customizable-text {
  margin: 0;
  font-size: 0.93rem;
  color: var(--ink-secondary);
}

@media (max-width: 860px) {
  .product-detail-layout {
    grid-template-columns: 1fr;
    gap: 1.75rem;
  }

  .main-image-frame {
    max-height: 520px;
  }
}
</style>
