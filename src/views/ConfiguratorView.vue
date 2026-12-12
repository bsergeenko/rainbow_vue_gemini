<template>
  <section class="page-section">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">Dein Design</h1>
        <p class="page-subtitle">
          Wähle zuerst ein Rückenmotiv aus und konfiguriere deinen Regenmantel anschließend für Damen, Herren, Kinder oder Hund.
        </p>
      </div>

      <LoadingState v-if="loading" text="Konfigurator wird geladen …" />

      <ErrorState
        v-else-if="loadError"
        :message="loadError"
        @retry="loadAllData"
      />

      <!-- Schritt 1: Motivkatalog (6.1, 6.2) -->
      <div v-else-if="showCatalog" class="catalog-stage">
        <div class="catalog-toolbar">
          <div class="chip-group" role="group" aria-label="Motive filtern">
            <button
              v-for="tab in motifFilters"
              :key="tab.value"
              type="button"
              class="chip"
              :class="{ 'is-selected': motifFilter === tab.value }"
              :aria-pressed="String(motifFilter === tab.value)"
              @click="motifFilter = tab.value"
            >
              {{ tab.label }}
            </button>
          </div>

          <button
            v-if="selectedDesign && changingMotif"
            type="button"
            class="btn btn-secondary btn-sm"
            @click="changingMotif = false"
          >
            Zurück zur Konfiguration
          </button>
        </div>

        <div class="motif-grid">
          <button
            v-for="motif in filteredMotifs"
            :key="motif.id"
            type="button"
            class="motif-card card"
            :class="{ 'is-selected': selectedDesign?.id === motif.id }"
            :aria-pressed="String(selectedDesign?.id === motif.id)"
            @click="selectMotif(motif)"
          >
            <div class="motif-card-media">
              <img
                :src="assetUrl(motif.image)"
                :alt="formatDesignLabel(motif.id)"
                loading="lazy"
              />
            </div>
            <div class="motif-card-label">
              <span>{{ formatDesignLabel(motif.id) }}</span>
              <span v-if="selectedDesign?.id === motif.id" class="motif-selected-tag">
                Ausgewählt
              </span>
            </div>
          </button>
        </div>
      </div>

      <!-- Schritt 2: Konfiguration mit ausgewähltem Motiv (6.2–6.11) -->
      <div v-else class="config-layout">
        <!-- Linke Spalte: Ausgewähltes Motiv & Farbvorschau -->
        <div class="preview-column">
          <div class="selected-motif-panel card">
            <div class="panel-header-row">
              <div>
                <span class="panel-eyebrow">Ausgewähltes Rückenmotiv</span>
                <h2 class="panel-title">{{ formatDesignLabel(selectedDesign.id) }}</h2>
              </div>
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                @click="openMotifChange"
              >
                Motiv ändern
              </button>
            </div>
            <div class="selected-motif-frame">
              <img
                :src="assetUrl(selectedDesign.image)"
                :alt="formatDesignLabel(selectedDesign.id)"
              />
            </div>
          </div>

          <!-- Farbvorschau (6.6) -->
          <div v-if="selectedColor && resolvedProduct" class="color-preview-panel card">
            <div class="panel-header-row">
              <div>
                <span class="panel-eyebrow">Farbvorschau</span>
                <h3 class="panel-subtitle">
                  {{ audienceSummaryLabel }} · {{ getColorLabel(selectedColor) }}
                </h3>
              </div>
            </div>

            <div v-if="colorPreviewImage" class="color-preview-frame">
              <img
                :src="assetUrl(colorPreviewImage)"
                :alt="`${resolvedProduct.name} in ${getColorLabel(selectedColor)}`"
              />
            </div>
            <div v-else class="alert alert-info color-preview-fallback">
              Für diese Farbe ist kein Vorschaubild vorhanden. Der Mantel kann trotzdem in dieser Farbe bestellt werden.
            </div>
          </div>
        </div>

        <!-- Rechte Spalte: Konfigurationsschritte & Zusammenfassung -->
        <div class="controls-column">
          <!-- 6.3 Für wen? -->
          <div class="config-step card">
            <h2 class="step-title">1. Für wen?</h2>
            <div class="chip-group" role="group" aria-label="Für wen?">
              <button
                v-for="opt in audienceOptions"
                :key="opt.value"
                type="button"
                class="chip"
                :class="{ 'is-selected': selectedAudience === opt.value }"
                :aria-pressed="String(selectedAudience === opt.value)"
                @click="selectAudience(opt.value)"
              >
                {{ opt.label }}
              </button>
            </div>
            <p v-if="showValidation && !selectedAudience" class="form-error" role="alert">
              Bitte wähle aus, für wen der Regenmantel gedacht ist.
            </p>

            <!-- 6.4 Kinder-Auswahl -->
            <div v-if="selectedAudience === 'kids'" class="sub-step">
              <div class="sub-step-label">Auswahl für Kinder</div>
              <div class="chip-group" role="group" aria-label="Mädchen oder Jungen">
                <button
                  type="button"
                  class="chip"
                  :class="{ 'is-selected': kidsSubcategory === 'girls' }"
                  :aria-pressed="String(kidsSubcategory === 'girls')"
                  @click="selectKidsSubcategory('girls')"
                >
                  Mädchen
                </button>
                <button
                  type="button"
                  class="chip"
                  :class="{ 'is-selected': kidsSubcategory === 'boys' }"
                  :aria-pressed="String(kidsSubcategory === 'boys')"
                  @click="selectKidsSubcategory('boys')"
                >
                  Jungen
                </button>
              </div>
              <p v-if="showValidation && !kidsSubcategory" class="form-error" role="alert">
                Bitte wähle zwischen Mädchen und Jungen.
              </p>
            </div>
          </div>

          <!-- 6.6 Farbauswahl -->
          <div class="config-step card">
            <h2 class="step-title">2. Mantelfarbe</h2>
            <div class="chip-group" role="group" aria-label="Mantelfarbe auswählen">
              <button
                v-for="color in catalogStore.customColors"
                :key="color"
                type="button"
                class="chip"
                :class="{ 'is-selected': selectedColor === color }"
                :aria-pressed="String(selectedColor === color)"
                @click="selectedColor = color"
              >
                <span class="color-dot" :style="{ backgroundColor: getColorSwatch(color) }"></span>
                {{ getColorLabel(color) }}
              </button>
            </div>
            <p v-if="showValidation && !selectedColor" class="form-error" role="alert">
              Bitte wähle eine Mantelfarbe aus.
            </p>
          </div>

          <!-- 6.7 Größe -->
          <div class="config-step card">
            <h2 class="step-title">3. Größe</h2>
            <p v-if="!resolvedProduct" class="form-hint">
              Bitte wähle zuerst unter „Für wen?“ deine Zielgruppe aus, um die verfügbaren Größen anzuzeigen.
            </p>
            <div v-else class="chip-group" role="group" aria-label="Größe auswählen">
              <button
                v-for="size in resolvedProduct.sizes"
                :key="size"
                type="button"
                class="chip"
                :class="{ 'is-selected': selectedSize === size }"
                :aria-pressed="String(selectedSize === size)"
                @click="selectedSize = size"
              >
                {{ formatSize(size) }}
              </button>
            </div>
            <p v-if="showValidation && resolvedProduct && !selectedSize" class="form-error" role="alert">
              Bitte wähle eine Größe aus.
            </p>
          </div>

          <!-- 6.8 Taschendesign -->
          <div class="config-step card">
            <h2 class="step-title">4. Taschendesign</h2>
            <div class="form-field">
              <label for="pocket-request-input" class="form-label">
                Taschenwunsch (optional)
              </label>
              <textarea
                id="pocket-request-input"
                v-model="pocketRequest"
                class="form-textarea"
                rows="3"
                placeholder="z. B. Farbwunsch oder besonderes Detail für die Taschen"
              ></textarea>
              <p class="form-hint">
                Die Taschen werden von der Designerin passend zu Mantelfarbe und Rückenmotiv gestaltet.
              </p>
            </div>
          </div>

          <!-- 6.10 Zusammenfassung & 6.11 In den Warenkorb -->
          <div class="summary-card card">
            <h2 class="step-title">Zusammenfassung</h2>
            <dl class="summary-dl">
              <div>
                <dt>Rückenmotiv</dt>
                <dd>{{ formatDesignLabel(selectedDesign.id) }}</dd>
              </div>
              <div>
                <dt>Für wen?</dt>
                <dd>{{ audienceSummaryLabel || 'Noch nicht gewählt' }}</dd>
              </div>
              <div v-if="selectedAudience === 'kids'">
                <dt>Auswahl</dt>
                <dd>{{ kidsSubcategory ? getSubcategoryLabel(kidsSubcategory) : 'Noch nicht gewählt' }}</dd>
              </div>
              <div>
                <dt>Farbe</dt>
                <dd>{{ selectedColor ? getColorLabel(selectedColor) : 'Noch nicht gewählt' }}</dd>
              </div>
              <div>
                <dt>Größe</dt>
                <dd>{{ selectedSize ? formatSize(selectedSize) : 'Noch nicht gewählt' }}</dd>
              </div>
              <div>
                <dt>Taschenwunsch</dt>
                <dd>{{ pocketRequest.trim() ? pocketRequest.trim() : 'Keine Angabe' }}</dd>
              </div>
              <div class="summary-price-row">
                <dt>Preis</dt>
                <dd>{{ formattedPrice }}</dd>
              </div>
            </dl>

            <button
              type="button"
              class="btn btn-primary btn-lg btn-block"
              :disabled="submitting"
              @click="handleAddToCart"
            >
              {{ submitting ? 'Wird hinzugefügt …' : 'In den Warenkorb' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { assetUrl } from '../api/client';
import {
  catalogStore,
  loadProducts,
  loadDesigns,
  loadCustomColors,
  findDesignById,
} from '../stores/catalog';
import { addToCart } from '../stores/cart';
import { notify } from '../stores/notifications';
import { configuratorResetCounter } from '../stores/configuratorReset';
import {
  getColorLabel,
  getColorSwatch,
  getSubcategoryLabel,
  formatSize,
  formatPrice,
  formatDesignLabel,
  getProductMinPrice,
} from '../utils/labels';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';

const route = useRoute();

const loading = ref(true);
const loadError = ref('');

const motifFilter = ref('all');
const selectedDesign = ref(null);
const changingMotif = ref(false);

const selectedAudience = ref('');
const kidsSubcategory = ref('');
const selectedColor = ref('');
const selectedSize = ref('');
const pocketRequest = ref('');
const showValidation = ref(false);
const submitting = ref(false);

const motifFilters = [
  { value: 'all', label: 'Alle' },
  { value: 'adult', label: 'Erwachsene' },
  { value: 'kids', label: 'Kinder' },
];

const audienceOptions = [
  { value: 'women', label: 'Damen' },
  { value: 'men', label: 'Herren' },
  { value: 'kids', label: 'Kinder' },
  { value: 'dogs', label: 'Hund' },
];

const showCatalog = computed(() => !selectedDesign.value || changingMotif.value);

const filteredMotifs = computed(() => {
  if (motifFilter.value === 'adult') return catalogStore.designs.adult;
  if (motifFilter.value === 'kids') return catalogStore.designs.kids;
  return [...catalogStore.designs.adult, ...catalogStore.designs.kids];
});

const resolvedProduct = computed(() => {
  if (!selectedAudience.value) return null;
  if (selectedAudience.value === 'kids') {
    if (!kidsSubcategory.value) return null;
    return (
      catalogStore.products.find(
        (p) =>
          p.customizable &&
          p.category === 'kids' &&
          p.subcategory === kidsSubcategory.value
      ) || null
    );
  }
  return (
    catalogStore.products.find(
      (p) => p.customizable && p.category === selectedAudience.value
    ) || null
  );
});

const colorPreviewImage = computed(() => {
  if (!resolvedProduct.value || !selectedColor.value) return '';
  const imgs = resolvedProduct.value.imagesByColor?.[selectedColor.value];
  return Array.isArray(imgs) && imgs.length > 0 ? imgs[0] : '';
});

const audienceSummaryLabel = computed(() => {
  const found = audienceOptions.find((o) => o.value === selectedAudience.value);
  return found ? found.label : '';
});

const calculatedPrice = computed(() => {
  const prod = resolvedProduct.value;
  if (!prod) return null;
  if (prod.pricesBySize) {
    if (selectedSize.value && prod.pricesBySize[selectedSize.value] !== undefined) {
      return Number(prod.pricesBySize[selectedSize.value]);
    }
    return null;
  }
  return Number(prod.price);
});

const formattedPrice = computed(() => {
  const prod = resolvedProduct.value;
  if (!prod) return '–';
  if (calculatedPrice.value !== null) {
    return formatPrice(calculatedPrice.value);
  }
  if (prod.pricesBySize) {
    return `ab ${formatPrice(getProductMinPrice(prod))}`;
  }
  return '–';
});

function resetState(preselectedDesignId = '') {
  motifFilter.value = 'all';
  selectedAudience.value = '';
  kidsSubcategory.value = '';
  selectedColor.value = '';
  selectedSize.value = '';
  pocketRequest.value = '';
  showValidation.value = false;
  changingMotif.value = false;

  if (preselectedDesignId) {
    const found = findDesignById(preselectedDesignId);
    selectedDesign.value = found || null;
  } else {
    selectedDesign.value = null;
  }
}

function selectMotif(motif) {
  selectedDesign.value = motif;
  changingMotif.value = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openMotifChange() {
  changingMotif.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectAudience(audience) {
  selectedAudience.value = audience;
  if (audience !== 'kids') {
    kidsSubcategory.value = '';
  }
  // Größe zurücksetzen, wenn sie beim neuen Produkt nicht existiert
  const nextProd = resolvedProduct.value;
  if (!nextProd || !nextProd.sizes.includes(selectedSize.value)) {
    selectedSize.value = '';
  }
}

function selectKidsSubcategory(sub) {
  kidsSubcategory.value = sub;
  const nextProd = resolvedProduct.value;
  if (!nextProd || !nextProd.sizes.includes(selectedSize.value)) {
    selectedSize.value = '';
  }
}

async function handleAddToCart() {
  showValidation.value = true;
  if (
    !selectedDesign.value ||
    !selectedAudience.value ||
    (selectedAudience.value === 'kids' && !kidsSubcategory.value) ||
    !resolvedProduct.value ||
    !selectedColor.value ||
    !selectedSize.value
  ) {
    notify('Bitte vervollständige alle Pflichtauswahlen für deinen Regenmantel.', 'error');
    return;
  }

  submitting.value = true;
  try {
    await addToCart({
      productId: resolvedProduct.value.id,
      color: selectedColor.value,
      size: selectedSize.value,
      designId: selectedDesign.value.id,
      pocketRequest: pocketRequest.value.trim(),
      quantity: 1,
    });
    notify('Dein individueller Regenmantel wurde zum Warenkorb hinzugefügt.', 'success');
  } catch (err) {
    notify(err.message || 'Konfiguration konnte nicht zum Warenkorb hinzugefügt werden.', 'error');
  } finally {
    submitting.value = false;
  }
}

async function loadAllData() {
  loading.value = true;
  loadError.value = '';
  try {
    await Promise.all([loadProducts(), loadDesigns(), loadCustomColors()]);
    const designId = typeof route.query.designId === 'string' ? route.query.designId : '';
    resetState(designId);
  } catch (err) {
    loadError.value =
      err.message || 'Die Daten für den Konfigurator konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

// 6.12 Neuer Einstieg setzt Auswahlzustand komplett zurück
watch(configuratorResetCounter, () => {
  if (!loading.value) {
    resetState('');
  }
});

watch(
  () => route.query.designId,
  (newId) => {
    if (!loading.value) {
      resetState(typeof newId === 'string' ? newId : '');
    }
  }
);

onMounted(() => {
  loadAllData();
});
</script>

<style scoped>
.catalog-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.motif-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 1.1rem;
}

.motif-card {
  display: flex;
  flex-direction: column;
  padding: 0;
  text-align: left;
  overflow: hidden;
  border: 2px solid var(--border-light);
  transition: transform var(--transition-fast), border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.motif-card:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
  box-shadow: var(--shadow-sm);
}

.motif-card.is-selected {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(29, 53, 87, 0.2);
}

.motif-card-media {
  width: 100%;
  aspect-ratio: 3 / 4;
  background-color: var(--bg-subtle);
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.motif-card-media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.motif-card-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.65rem 0.75rem;
  font-size: 0.85rem;
  font-weight: 600;
  border-top: 1px solid var(--border-light);
  background-color: var(--bg-surface);
}

.motif-selected-tag {
  font-size: 0.74rem;
  color: #ffffff;
  background-color: var(--accent);
  padding: 0.15rem 0.45rem;
  border-radius: var(--radius-pill);
}

/* Konfigurationsansicht */
.config-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 2rem;
  align-items: start;
}

.preview-column {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  position: sticky;
  top: calc(var(--header-height) + 1.25rem);
}

.selected-motif-panel {
  padding: 1.35rem;
  border: 2px solid var(--accent);
  box-shadow: var(--shadow-sm);
}

.color-preview-panel {
  padding: 1.35rem;
}

.panel-header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.panel-eyebrow {
  display: block;
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--accent);
  margin-bottom: 0.2rem;
}

.panel-title {
  margin: 0;
  font-size: 1.2rem;
}

.panel-subtitle {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
}

.selected-motif-frame,
.color-preview-frame {
  aspect-ratio: 3 / 4;
  max-height: 460px;
  width: 100%;
  background-color: var(--bg-subtle);
  border-radius: var(--radius-sm);
  padding: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.selected-motif-frame img,
.color-preview-frame img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.color-preview-fallback {
  margin: 0;
}

.controls-column {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.config-step,
.summary-card {
  padding: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.step-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
}

.sub-step {
  margin-top: 0.4rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.sub-step-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ink-secondary);
}

.summary-card {
  background-color: var(--bg-surface);
  border: 1.5px solid var(--border-strong);
}

.summary-dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.summary-dl > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.95rem;
}

.summary-dl dt {
  color: var(--ink-secondary);
}

.summary-dl dd {
  margin: 0;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
}

.summary-price-row {
  margin-top: 0.35rem;
  padding-top: 0.75rem;
  border-top: 1.5px solid var(--border-light);
  font-size: 1.15rem !important;
}

.summary-price-row dd {
  font-weight: 700;
  color: var(--ink-primary);
}

@media (max-width: 1080px) {
  .motif-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .config-layout {
    grid-template-columns: 1fr;
  }

  .preview-column {
    position: static;
  }

  .motif-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .motif-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
}
</style>
