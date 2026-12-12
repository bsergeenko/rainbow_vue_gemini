<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Produkte</h1>
      <p class="page-subtitle">
        Alle Produkte im Überblick. Name, Beschreibung und Preise können direkt bearbeitet werden.
      </p>
    </div>

    <LoadingState v-if="loading" text="Produkte werden geladen …" />

    <ErrorState
      v-else-if="error"
      :message="error"
      @retry="fetchProducts"
    />

    <div v-else class="admin-products-list">
      <article
        v-for="product in products"
        :key="product.id"
        class="card admin-product-card"
      >
        <div class="admin-product-top">
          <div class="admin-product-thumb">
            <img
              v-if="getFirstImage(product)"
              :src="assetUrl(getFirstImage(product))"
              :alt="product.name"
            />
          </div>

          <div class="admin-product-info">
            <div class="admin-product-meta">
              {{ formatAudienceLabel(product.category, product.subcategory) }}
            </div>
            <h2 class="admin-product-name">{{ product.name }}</h2>
            <p class="admin-product-desc">{{ product.description }}</p>

            <div v-if="product.pricesBySize" class="admin-price-tags">
              <span
                v-for="(val, sizeKey) in product.pricesBySize"
                :key="sizeKey"
                class="price-tag"
              >
                {{ formatSize(sizeKey) }}: <strong>{{ formatPrice(val) }}</strong>
              </span>
            </div>
            <div v-else class="admin-single-price">
              Preis: <strong>{{ formatPrice(product.price) }}</strong>
            </div>
          </div>

          <div class="admin-product-actions">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              @click="editingId === product.id ? cancelEdit() : startEdit(product)"
            >
              {{ editingId === product.id ? 'Schließen' : 'Bearbeiten' }}
            </button>
          </div>
        </div>

        <!-- Bearbeitungsformular (14.5, 14.6) -->
        <form
          v-if="editingId === product.id"
          class="admin-edit-form"
          novalidate
          @submit.prevent="saveProduct(product)"
        >
          <div class="form-field">
            <label :for="`edit-name-${product.id}`" class="form-label">
              Produktname<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              :id="`edit-name-${product.id}`"
              v-model="editForm.name"
              type="text"
              class="form-input"
              :class="{ 'is-invalid': editErrorField('name') }"
              @blur="editTouched.name = true"
            />
            <span v-if="editErrorField('name')" class="form-error">
              {{ editErrorField('name') }}
            </span>
          </div>

          <div class="form-field">
            <label :for="`edit-desc-${product.id}`" class="form-label">
              Beschreibung<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <textarea
              :id="`edit-desc-${product.id}`"
              v-model="editForm.description"
              class="form-textarea"
              :class="{ 'is-invalid': editErrorField('description') }"
              rows="3"
              @blur="editTouched.description = true"
            ></textarea>
            <span v-if="editErrorField('description')" class="form-error">
              {{ editErrorField('description') }}
            </span>
          </div>

          <div v-if="product.pricesBySize" class="kids-prices-grid">
            <div
              v-for="sizeKey in Object.keys(product.pricesBySize)"
              :key="sizeKey"
              class="form-field"
            >
              <label :for="`edit-price-${product.id}-${sizeKey}`" class="form-label">
                Preis ({{ formatSize(sizeKey) }}) in €<span class="required-mark" aria-hidden="true">*</span>
              </label>
              <input
                :id="`edit-price-${product.id}-${sizeKey}`"
                v-model="editForm.pricesBySize[sizeKey]"
                type="number"
                step="0.01"
                min="0.01"
                class="form-input"
                :class="{ 'is-invalid': editErrorField(`size_${sizeKey}`) }"
                @blur="editTouched[`size_${sizeKey}`] = true"
              />
              <span v-if="editErrorField(`size_${sizeKey}`)" class="form-error">
                {{ editErrorField(`size_${sizeKey}`) }}
              </span>
            </div>
          </div>

          <div v-else class="form-field single-price-field">
            <label :for="`edit-price-${product.id}`" class="form-label">
              Preis in €<span class="required-mark" aria-hidden="true">*</span>
            </label>
            <input
              :id="`edit-price-${product.id}`"
              v-model="editForm.price"
              type="number"
              step="0.01"
              min="0.01"
              class="form-input"
              :class="{ 'is-invalid': editErrorField('price') }"
              @blur="editTouched.price = true"
            />
            <span v-if="editErrorField('price')" class="form-error">
              {{ editErrorField('price') }}
            </span>
          </div>

          <div v-if="saveError" class="alert alert-error form-alert" role="alert">
            {{ saveError }}
          </div>

          <div class="edit-actions">
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'Wird gespeichert …' : 'Änderungen speichern' }}
            </button>
            <button
              type="button"
              class="btn btn-secondary"
              :disabled="saving"
              @click="cancelEdit"
            >
              Abbrechen
            </button>
          </div>
        </form>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { api, assetUrl } from '../../api/client';
import { catalogStore, loadProducts } from '../../stores/catalog';
import { notify } from '../../stores/notifications';
import { isRequired } from '../../utils/validators';
import {
  formatPrice,
  formatSize,
  formatAudienceLabel,
  getAvailableColors,
} from '../../utils/labels';
import LoadingState from '../../components/LoadingState.vue';
import ErrorState from '../../components/ErrorState.vue';

const loading = ref(true);
const error = ref('');
const editingId = ref('');
const saving = ref(false);
const saveError = ref('');
const editSubmitted = ref(false);
const editTouched = reactive({});

const editForm = reactive({
  name: '',
  description: '',
  price: '',
  pricesBySize: {},
  isKids: false,
});

const products = computed(() => catalogStore.products);

function getFirstImage(product) {
  const colors = getAvailableColors(product);
  if (colors.length === 0) return '';
  return product.imagesByColor[colors[0]][0] || '';
}

const editErrors = computed(() => {
  const e = {};
  if (!isRequired(editForm.name)) e.name = 'Bitte gib einen Produktnamen ein.';
  if (!isRequired(editForm.description)) {
    e.description = 'Bitte gib eine Beschreibung ein.';
  }
  if (editForm.isKids) {
    for (const [k, val] of Object.entries(editForm.pricesBySize)) {
      const num = Number(val);
      if (val === '' || !Number.isFinite(num) || num <= 0) {
        e[`size_${k}`] = 'Bitte gib einen gültigen Preis größer als 0 ein.';
      }
    }
  } else {
    const num = Number(editForm.price);
    if (editForm.price === '' || !Number.isFinite(num) || num <= 0) {
      e.price = 'Bitte gib einen gültigen Preis größer als 0 ein.';
    }
  }
  return e;
});

function editErrorField(field) {
  if (!editSubmitted.value && !editTouched[field]) return '';
  return editErrors.value[field] || '';
}

function startEdit(product) {
  editingId.value = product.id;
  saveError.value = '';
  editSubmitted.value = false;
  Object.keys(editTouched).forEach((k) => delete editTouched[k]);

  editForm.name = product.name || '';
  editForm.description = product.description || '';
  editForm.isKids = Boolean(product.pricesBySize);
  editForm.price = product.price !== undefined ? String(product.price) : '';
  editForm.pricesBySize = product.pricesBySize
    ? Object.fromEntries(
        Object.entries(product.pricesBySize).map(([k, v]) => [k, String(v)])
      )
    : {};
}

function cancelEdit() {
  editingId.value = '';
  saveError.value = '';
}

async function saveProduct(product) {
  editSubmitted.value = true;
  saveError.value = '';
  if (Object.keys(editErrors.value).length > 0) return;

  saving.value = true;
  try {
    const payload = {
      name: editForm.name.trim(),
      description: editForm.description.trim(),
    };
    if (product.pricesBySize) {
      payload.pricesBySize = Object.fromEntries(
        Object.entries(editForm.pricesBySize).map(([k, v]) => [k, Number(v)])
      );
    } else {
      payload.price = Number(editForm.price);
    }

    await api.updateProduct(product.id, payload);
    await loadProducts(true);
    editingId.value = '';
    notify('Produktänderungen wurden gespeichert.', 'success');
  } catch (err) {
    saveError.value = err.message || 'Produkt konnte nicht gespeichert werden.';
  } finally {
    saving.value = false;
  }
}

async function fetchProducts() {
  loading.value = true;
  error.value = '';
  try {
    await loadProducts(true);
  } catch (err) {
    error.value = err.message || 'Produkte konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchProducts();
});
</script>

<style scoped>
.admin-products-list {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.admin-product-card {
  padding: 1.35rem;
}

.admin-product-top {
  display: flex;
  align-items: flex-start;
  gap: 1.25rem;
}

.admin-product-thumb {
  width: 82px;
  aspect-ratio: 3 / 4;
  border-radius: var(--radius-sm);
  background-color: var(--bg-subtle);
  overflow: hidden;
  flex-shrink: 0;
}

.admin-product-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.admin-product-info {
  flex: 1;
  min-width: 0;
}

.admin-product-meta {
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--accent);
}

.admin-product-name {
  margin: 0.2rem 0 0.4rem;
  font-size: 1.15rem;
}

.admin-product-desc {
  margin: 0 0 0.75rem;
  font-size: 0.93rem;
  color: var(--ink-secondary);
}

.admin-price-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.price-tag {
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-sm);
  background-color: var(--bg-subtle);
  font-size: 0.88rem;
}

.admin-single-price {
  font-size: 0.96rem;
}

.admin-edit-form {
  margin-top: 1.35rem;
  padding-top: 1.35rem;
  border-top: 1px solid var(--border-light);
}

.kids-prices-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.single-price-field {
  max-width: 240px;
}

.form-alert {
  margin-bottom: 1rem;
}

.edit-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (max-width: 680px) {
  .admin-product-top {
    flex-direction: column;
  }

  .kids-prices-grid {
    grid-template-columns: 1fr;
  }
}
</style>
