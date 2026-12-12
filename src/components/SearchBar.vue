<template>
  <div class="search-panel" ref="panelRef" @keydown.esc="close">
    <div class="container">
      <div class="search-input-wrapper">
        <span class="search-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </span>

        <label for="global-search-input" class="sr-only">Produkte suchen</label>
        <input
          id="global-search-input"
          ref="inputRef"
          v-model="query"
          type="text"
          class="search-input"
          placeholder="Nach Produkt, Kategorie oder Farbe suchen …"
          autocomplete="off"
        />

        <button
          v-if="query"
          type="button"
          class="search-action-btn"
          aria-label="Sucheingabe leeren"
          @click="clearQuery"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <button
          type="button"
          class="search-close-btn"
          aria-label="Suche schließen"
          @click="close"
        >
          Schließen
        </button>
      </div>

      <div v-if="trimmedQuery" class="search-results-box">
        <LoadingState v-if="catalogStore.productsLoading" text="Produkte werden geladen …" />

        <ErrorState
          v-else-if="catalogStore.productsError"
          :message="catalogStore.productsError"
          @retry="loadProducts(true)"
        />

        <div v-else-if="results.length === 0" class="search-empty">
          Keine Produkte gefunden.
        </div>

        <ul v-else class="search-results-list" role="listbox" aria-label="Suchergebnisse">
          <li v-for="entry in results" :key="`${entry.product.id}-${entry.color}`">
            <RouterLink
              :to="{ name: 'product-detail', params: { id: entry.product.id }, query: { color: entry.color } }"
              class="search-result-item"
              @click="close"
            >
              <div class="search-result-thumb">
                <img
                  :src="assetUrl(entry.image)"
                  :alt="`${entry.product.name} in ${getColorLabel(entry.color)}`"
                  loading="lazy"
                />
              </div>
              <div class="search-result-info">
                <span class="search-result-name">{{ entry.product.name }}</span>
                <span class="search-result-meta">
                  {{ formatAudienceLabel(entry.product.category, entry.product.subcategory) }}
                  ·
                  <span class="color-dot" :style="{ backgroundColor: getColorSwatch(entry.color) }"></span>
                  {{ getColorLabel(entry.color) }}
                </span>
              </div>
              <span class="search-result-price">
                {{ formatProductListPrice(entry.product) }}
              </span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { catalogStore, loadProducts } from '../stores/catalog';
import { assetUrl } from '../api/client';
import {
  getColorLabel,
  getColorSwatch,
  getAvailableColors,
  formatProductListPrice,
  formatAudienceLabel,
} from '../utils/labels';
import LoadingState from './LoadingState.vue';
import ErrorState from './ErrorState.vue';

const emit = defineEmits(['close']);

const query = ref('');
const inputRef = ref(null);
const panelRef = ref(null);

const trimmedQuery = computed(() => query.value.trim());

const CATEGORY_SYNONYMS = {
  women: ['damen', 'dame', 'frau', 'frauen'],
  men: ['herren', 'herr', 'mann', 'männer'],
  kids: ['kinder', 'kind', 'mädchen', 'jungen', 'junge'],
  dogs: ['hunde', 'hund'],
};

const SUBCATEGORY_SYNONYMS = {
  girls: ['mädchen'],
  boys: ['jungen', 'junge'],
};

function getProductSearchTerms(product) {
  const terms = [product.name.toLowerCase()];
  const catSyns = CATEGORY_SYNONYMS[product.category] || [];
  if (product.category === 'kids') {
    terms.push('kinder', 'kind');
    const subSyns = SUBCATEGORY_SYNONYMS[product.subcategory] || [];
    terms.push(...subSyns);
  } else {
    terms.push(...catSyns);
  }
  return terms;
}

function tokenMatchesText(token, terms) {
  return terms.some((t) => t.includes(token));
}

function tokenMatchesColor(token, colorCode) {
  const german = getColorLabel(colorCode).toLowerCase();
  return german.includes(token);
}

const results = computed(() => {
  const q = trimmedQuery.value.toLowerCase();
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const entries = [];

  for (const product of catalogStore.products) {
    const availableColors = getAvailableColors(product);
    if (availableColors.length === 0) continue;

    const baseTerms = getProductSearchTerms(product);

    // Prüfen, ob bestimmte Tokens direkt Farben entsprechen
    const colorMatchingTokens = tokens.filter((token) =>
      availableColors.some((c) => tokenMatchesColor(token, c))
    );
    const nonColorTokens = tokens.filter((token) => !tokenMatchesText(token, baseTerms));

    if (colorMatchingTokens.length > 0) {
      // Alle Nicht-Farb-Tokens müssen zum Produkt (Name/Kategorie) passen
      // und für eine bestimmte Farbe müssen alle verbleibenden Tokens zur Farbe passen
      const matchingColors = availableColors.filter((colorCode) =>
        tokens.every(
          (token) =>
            tokenMatchesText(token, baseTerms) || tokenMatchesColor(token, colorCode)
        )
      );

      // Prüfen ob tatsächlich mindestens ein Token eine Farbe getroffen hat,
      // die sonst nicht durch Produktname/Kategorie abgedeckt war, ODER ob es ein Farbtreffer ist
      if (matchingColors.length > 0) {
        const specificColorHits = matchingColors.filter((colorCode) =>
          colorMatchingTokens.some((token) => tokenMatchesColor(token, colorCode))
        );
        const colorsToShow =
          nonColorTokens.length > 0 || specificColorHits.length > 0
            ? specificColorHits
            : [availableColors[0]];

        for (const color of colorsToShow) {
          entries.push({
            product,
            color,
            image: product.imagesByColor[color][0],
          });
        }
      }
    } else if (tokens.every((token) => tokenMatchesText(token, baseTerms))) {
      const defaultColor = availableColors[0];
      entries.push({
        product,
        color: defaultColor,
        image: product.imagesByColor[defaultColor][0],
      });
    }
  }

  return entries;
});

function clearQuery() {
  query.value = '';
  inputRef.value?.focus();
}

function close() {
  emit('close');
}

function handleOutsideClick(event) {
  if (panelRef.value && !panelRef.value.contains(event.target)) {
    const toggleBtn = event.target.closest?.('[data-search-toggle]');
    if (!toggleBtn) {
      close();
    }
  }
}

onMounted(async () => {
  loadProducts().catch(() => {});
  await nextTick();
  inputRef.value?.focus();
  document.addEventListener('mousedown', handleOutsideClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleOutsideClick);
});
</script>

<style scoped>
.search-panel {
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border-light);
  box-shadow: var(--shadow-md);
  padding: 1rem 0 1.25rem;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-md);
  background-color: var(--bg-surface);
  padding: 0.35rem 0.5rem 0.35rem 0.9rem;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}

.search-input-wrapper:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(29, 53, 87, 0.14);
}

.search-icon {
  display: inline-flex;
  align-items: center;
  color: var(--ink-secondary);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  padding: 0.5rem 0.25rem;
  font-size: 1rem;
  color: var(--ink-primary);
}

.search-input:focus {
  outline: none;
}

.search-input::placeholder {
  color: var(--ink-muted);
  opacity: 1;
}

.search-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: var(--ink-secondary);
  flex-shrink: 0;
}

.search-action-btn:hover {
  background-color: var(--bg-subtle);
  color: var(--ink-primary);
}

.search-close-btn {
  border: 1px solid var(--border-light);
  background-color: var(--bg-subtle);
  color: var(--ink-primary);
  border-radius: var(--radius-sm);
  padding: 0.45rem 0.8rem;
  font-size: 0.88rem;
  font-weight: 600;
  flex-shrink: 0;
}

.search-close-btn:hover {
  background-color: var(--bg-muted);
}

.search-results-box {
  margin-top: 0.85rem;
  max-height: 420px;
  overflow-y: auto;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  background-color: var(--bg-surface);
}

.search-empty {
  padding: 1.5rem 1rem;
  text-align: center;
  color: var(--ink-secondary);
  font-weight: 500;
}

.search-results-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.search-results-list li + li {
  border-top: 1px solid var(--border-light);
}

.search-result-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  transition: background-color var(--transition-fast);
}

.search-result-item:hover {
  background-color: var(--bg-subtle);
}

.search-result-thumb {
  width: 52px;
  height: 68px;
  border-radius: var(--radius-sm);
  background-color: var(--bg-subtle);
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-result-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.search-result-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.search-result-name {
  font-weight: 600;
  color: var(--ink-primary);
}

.search-result-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.86rem;
  color: var(--ink-secondary);
  flex-wrap: wrap;
}

.search-result-price {
  font-weight: 700;
  color: var(--ink-primary);
  white-space: nowrap;
}

@media (max-width: 540px) {
  .search-close-btn {
    padding: 0.4rem 0.6rem;
    font-size: 0.82rem;
  }
}
</style>
