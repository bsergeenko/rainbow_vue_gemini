<template>
  <section class="page-section">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">Warenkorb</h1>
      </div>

      <LoadingState v-if="initialLoading" text="Warenkorb wird geladen …" />

      <ErrorState
        v-else-if="loadError"
        :message="loadError"
        @retry="fetchAll"
      />

      <div v-else-if="enrichedItems.length === 0" class="empty-state">
        <p>Dein Warenkorb ist leer.</p>
        <RouterLink to="/" class="btn btn-primary">
          Zur Startseite
        </RouterLink>
      </div>

      <div v-else class="cart-layout">
        <!-- Artikelliste -->
        <div class="cart-items-col">
          <ul class="cart-list">
            <li
              v-for="item in enrichedItems"
              :key="item.itemId"
              class="cart-item card"
            >
              <div class="cart-item-image">
                <img
                  v-if="item.displayImage"
                  :src="assetUrl(item.displayImage)"
                  :alt="item.productName"
                />
              </div>

              <div class="cart-item-content">
                <div class="cart-item-header">
                  <div>
                    <RouterLink
                      :to="{ name: 'product-detail', params: { id: item.productId }, query: item.hasProductColorImage ? { color: item.color } : {} }"
                      class="cart-item-title"
                    >
                      {{ item.productName }}
                    </RouterLink>
                    <div class="cart-item-meta">
                      <span>
                        Farbe:
                        <span class="color-dot" :style="{ backgroundColor: getColorSwatch(item.color) }"></span>
                        <strong>{{ getColorLabel(item.color) }}</strong>
                      </span>
                      <span>
                        Größe: <strong>{{ formatSize(item.size) }}</strong>
                      </span>
                      <span>
                        Einzelpreis: <strong>{{ formatPrice(item.unitPrice) }}</strong>
                      </span>
                    </div>
                  </div>
                  <div class="cart-item-line-price">
                    {{ formatPrice(item.lineTotal) }}
                  </div>
                </div>

                <!-- 9.5 Produkte aus „Dein Design“ -->
                <div v-if="item.designId" class="cart-custom-box">
                  <span class="cart-custom-badge">Dein Design</span>
                  <div class="cart-custom-grid">
                    <div>
                      <span class="meta-label">Für wen?:</span>
                      <strong>{{ item.audienceLabel }}</strong>
                    </div>
                    <div class="motif-inline">
                      <span class="meta-label">Rückenmotiv:</span>
                      <img
                        v-if="item.designImage"
                        :src="assetUrl(item.designImage)"
                        :alt="formatDesignLabel(item.designId)"
                        class="cart-mini-motif"
                      />
                      <strong>{{ formatDesignLabel(item.designId) }}</strong>
                    </div>
                    <div>
                      <span class="meta-label">Taschenwunsch:</span>
                      <strong>{{ item.pocketRequest && item.pocketRequest.trim() ? item.pocketRequest : 'Keine Angabe' }}</strong>
                    </div>
                  </div>
                </div>

                <!-- 9.6 Menge ändern & Löschen -->
                <div class="cart-item-controls">
                  <div class="qty-control" aria-label="Menge ändern">
                    <button
                      type="button"
                      class="qty-btn"
                      :disabled="item.quantity <= 1 || busyItemId === item.itemId"
                      aria-label="Menge verringern"
                      @click="changeQty(item, item.quantity - 1)"
                    >
                      −
                    </button>
                    <span class="qty-value" aria-live="polite">{{ item.quantity }}</span>
                    <button
                      type="button"
                      class="qty-btn"
                      :disabled="busyItemId === item.itemId"
                      aria-label="Menge erhöhen"
                      @click="changeQty(item, item.quantity + 1)"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    class="btn btn-danger-outline btn-sm"
                    :disabled="busyItemId === item.itemId"
                    @click="handleRemove(item.itemId)"
                  >
                    Löschen
                  </button>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- Zusammenfassung & Gast-Anmeldung (9.7, 9.8, 9.9) -->
        <aside class="cart-summary-col">
          <div class="cart-summary card">
            <h2 class="summary-heading">Übersicht</h2>
            <div class="summary-row">
              <span>Zwischensumme</span>
              <strong>{{ formatPrice(subtotal) }}</strong>
            </div>
            <p class="shipping-note">
              Versandkosten werden im nächsten Schritt im Checkout berechnet.
            </p>
            <RouterLink to="/checkout" class="btn btn-primary btn-lg btn-block">
              Zur Kasse
            </RouterLink>
          </div>

          <div v-if="!isLoggedIn" class="guest-auth-card card">
            <h3 class="guest-auth-title">Du hast schon ein Konto?</h3>
            <p class="guest-auth-text">
              Melde dich an oder registriere dich, um deinen Warenkorb in dein Benutzerkonto zu übernehmen. Du kannst den Checkout aber auch direkt als Gast fortsetzen.
            </p>
            <div class="guest-auth-actions">
              <RouterLink
                :to="{ name: 'login', query: { redirect: '/warenkorb' } }"
                class="btn btn-secondary btn-sm"
              >
                Anmelden
              </RouterLink>
              <RouterLink
                :to="{ name: 'register', query: { redirect: '/warenkorb' } }"
                class="btn btn-ghost btn-sm"
              >
                Registrieren
              </RouterLink>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { assetUrl } from '../api/client';
import { isLoggedIn } from '../stores/auth';
import {
  cartStore,
  loadCart,
  updateCartQuantity,
  removeCartItem,
} from '../stores/cart';
import {
  loadProducts,
  loadDesigns,
  findProductById,
  findDesignById,
} from '../stores/catalog';
import { notify } from '../stores/notifications';
import {
  getColorLabel,
  getColorSwatch,
  formatSize,
  formatPrice,
  formatAudienceLabel,
  formatDesignLabel,
  getProductUnitPrice,
} from '../utils/labels';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';

const initialLoading = ref(true);
const loadError = ref('');
const busyItemId = ref('');

const enrichedItems = computed(() =>
  cartStore.items.map((item) => {
    const product = findProductById(item.productId);
    const design = item.designId ? findDesignById(item.designId) : null;
    const colorImgs = product?.imagesByColor?.[item.color];
    const hasProductColorImage = Array.isArray(colorImgs) && colorImgs.length > 0;
    const displayImage = hasProductColorImage
      ? colorImgs[0]
      : design?.image || '';
    const unitPrice = getProductUnitPrice(product, item.size);
    const quantity = Number(item.quantity) || 1;
    return {
      ...item,
      productName: product?.name || 'Produkt',
      audienceLabel: product
        ? formatAudienceLabel(product.category, product.subcategory)
        : '',
      hasProductColorImage,
      displayImage,
      designImage: design?.image || '',
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity,
    };
  })
);

const subtotal = computed(() =>
  enrichedItems.value.reduce((sum, item) => sum + item.lineTotal, 0)
);

async function fetchAll() {
  initialLoading.value = true;
  loadError.value = '';
  try {
    await Promise.all([loadCart(), loadProducts(), loadDesigns()]);
  } catch (err) {
    loadError.value = err.message || 'Warenkorb konnte nicht geladen werden.';
  } finally {
    initialLoading.value = false;
  }
}

async function changeQty(item, newQty) {
  if (newQty < 1) return;
  busyItemId.value = item.itemId;
  try {
    await updateCartQuantity(item.itemId, newQty);
  } catch (err) {
    notify(err.message || 'Menge konnte nicht aktualisiert werden.', 'error');
  } finally {
    busyItemId.value = '';
  }
}

async function handleRemove(itemId) {
  busyItemId.value = itemId;
  try {
    await removeCartItem(itemId);
    notify('Artikel wurde aus dem Warenkorb entfernt.', 'info');
  } catch (err) {
    notify(err.message || 'Artikel konnte nicht entfernt werden.', 'error');
  } finally {
    busyItemId.value = '';
  }
}

onMounted(() => {
  fetchAll();
});
</script>

<style scoped>
.cart-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 0.85fr);
  gap: 2rem;
  align-items: start;
}

.cart-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.cart-item {
  display: flex;
  gap: 1.25rem;
  padding: 1.25rem;
}

.cart-item-image {
  width: 112px;
  aspect-ratio: 3 / 4;
  border-radius: var(--radius-sm);
  background-color: var(--bg-subtle);
  flex-shrink: 0;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-item-image img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.cart-item-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.cart-item-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.cart-item-title {
  font-weight: 700;
  font-size: 1.08rem;
  color: var(--ink-primary);
}

.cart-item-title:hover {
  color: var(--accent);
  text-decoration: underline;
}

.cart-item-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem 1.1rem;
  margin-top: 0.35rem;
  font-size: 0.9rem;
  color: var(--ink-secondary);
}

.cart-item-meta > span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.cart-item-line-price {
  font-weight: 700;
  font-size: 1.12rem;
  white-space: nowrap;
}

.cart-custom-box {
  padding: 0.85rem 1rem;
  border-radius: var(--radius-sm);
  background-color: var(--bg-page);
  border: 1px solid var(--border-light);
}

.cart-custom-badge {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--accent);
  margin-bottom: 0.45rem;
}

.cart-custom-grid {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.89rem;
  color: var(--ink-secondary);
}

.meta-label {
  margin-right: 0.35rem;
}

.motif-inline {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.cart-mini-motif {
  width: 34px;
  height: 44px;
  object-fit: contain;
  border-radius: 4px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-light);
}

.cart-item-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-top: auto;
}

.qty-control {
  display: inline-flex;
  align-items: center;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background-color: var(--bg-surface);
}

.qty-btn {
  width: 36px;
  height: 36px;
  border: none;
  background-color: transparent;
  font-size: 1.15rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--transition-fast);
}

.qty-btn:hover:not(:disabled) {
  background-color: var(--bg-subtle);
}

.qty-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qty-value {
  min-width: 40px;
  text-align: center;
  font-weight: 700;
  font-size: 0.96rem;
  border-left: 1px solid var(--border-light);
  border-right: 1px solid var(--border-light);
  line-height: 36px;
}

.cart-summary-col {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  position: sticky;
  top: calc(var(--header-height) + 1.25rem);
}

.cart-summary,
.guest-auth-card {
  padding: 1.45rem;
}

.summary-heading {
  margin: 0 0 1.1rem;
  font-size: 1.2rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 1.12rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--border-light);
}

.shipping-note {
  margin: 0.85rem 0 1.25rem;
  font-size: 0.88rem;
  color: var(--ink-secondary);
}

.guest-auth-title {
  margin: 0 0 0.45rem;
  font-size: 1rem;
}

.guest-auth-text {
  margin: 0 0 1rem;
  font-size: 0.9rem;
  color: var(--ink-secondary);
}

.guest-auth-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

@media (max-width: 900px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }

  .cart-summary-col {
    position: static;
  }
}

@media (max-width: 560px) {
  .cart-item {
    flex-direction: column;
  }

  .cart-item-image {
    width: 100%;
    max-height: 240px;
  }
}
</style>
