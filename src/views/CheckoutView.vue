<template>
  <section class="page-section">
    <div class="container">
      <!-- Bestellbestätigung (12.8) -->
      <div v-if="confirmedOrder" class="confirmation-wrapper">
        <div class="confirmation-header card">
          <span class="confirm-icon" aria-hidden="true">✓</span>
          <h1 class="page-title">Vielen Dank für deine Bestellung!</h1>
          <p class="confirm-subtitle">
            Deine Bestellung wurde erfolgreich übermittelt.
          </p>
          <div class="order-number-pill">
            Bestellnummer: <strong>{{ confirmedOrder.orderNumber || confirmedOrder.id }}</strong>
          </div>
          <div class="confirm-actions">
            <RouterLink v-if="isLoggedIn" to="/konto" class="btn btn-primary">
              Zu meinen Bestellungen
            </RouterLink>
            <RouterLink to="/" class="btn btn-secondary">
              Zur Startseite
            </RouterLink>
          </div>
        </div>

        <div class="card card-body confirmation-details">
          <h2 class="section-heading">Bestellzusammenfassung</h2>
          <OrderDetailsContent :order="confirmedOrder" />
        </div>
      </div>

      <!-- Checkout-Formular -->
      <template v-else>
        <div class="page-header">
          <h1 class="page-title">Checkout</h1>
          <p class="page-subtitle">
            Prüfe deine Angaben, wähle eine Versandart und schließe deine Bestellung ab.
          </p>
        </div>

        <LoadingState v-if="loading" text="Checkout wird geladen …" />

        <ErrorState
          v-else-if="loadError"
          :message="loadError"
          @retry="initCheckout"
        />

        <form v-else class="checkout-layout" novalidate @submit.prevent="handleSubmit">
          <div class="checkout-forms-col">
            <!-- 12.2 Kundendaten -->
            <div class="card card-body form-section">
              <h2 class="form-section-title">1. Kundendaten & Lieferadresse</h2>

              <div class="form-grid">
                <div class="form-field">
                  <label for="co-firstName" class="form-label">
                    Vorname<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-firstName"
                    v-model="form.firstName"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('firstName') }"
                    autocomplete="given-name"
                    @blur="touch('firstName')"
                  />
                  <span v-if="fieldError('firstName')" class="form-error">{{ fieldError('firstName') }}</span>
                </div>

                <div class="form-field">
                  <label for="co-lastName" class="form-label">
                    Nachname<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-lastName"
                    v-model="form.lastName"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('lastName') }"
                    autocomplete="family-name"
                    @blur="touch('lastName')"
                  />
                  <span v-if="fieldError('lastName')" class="form-error">{{ fieldError('lastName') }}</span>
                </div>

                <div class="form-field form-field-full">
                  <label for="co-email" class="form-label">
                    E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-email"
                    v-model="form.email"
                    type="email"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('email') }"
                    autocomplete="email"
                    @blur="touch('email')"
                  />
                  <span v-if="fieldError('email')" class="form-error">{{ fieldError('email') }}</span>
                </div>

                <div class="form-field form-field-full">
                  <label for="co-street" class="form-label">
                    Straße und Hausnummer<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-street"
                    v-model="form.street"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('street') }"
                    autocomplete="street-address"
                    @blur="touch('street')"
                  />
                  <span v-if="fieldError('street')" class="form-error">{{ fieldError('street') }}</span>
                </div>

                <div class="form-field">
                  <label for="co-postalCode" class="form-label">
                    Postleitzahl<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-postalCode"
                    v-model="form.postalCode"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('postalCode') }"
                    autocomplete="postal-code"
                    @blur="touch('postalCode')"
                  />
                  <span v-if="fieldError('postalCode')" class="form-error">{{ fieldError('postalCode') }}</span>
                </div>

                <div class="form-field">
                  <label for="co-city" class="form-label">
                    Ort<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-city"
                    v-model="form.city"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('city') }"
                    autocomplete="address-level2"
                    @blur="touch('city')"
                  />
                  <span v-if="fieldError('city')" class="form-error">{{ fieldError('city') }}</span>
                </div>

                <div class="form-field form-field-full">
                  <label for="co-country" class="form-label">
                    Land<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-country"
                    v-model="form.country"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('country') }"
                    autocomplete="country-name"
                    @blur="touch('country')"
                  />
                  <span v-if="fieldError('country')" class="form-error">{{ fieldError('country') }}</span>
                </div>
              </div>

              <!-- 12.3 Adresse im Konto speichern -->
              <label v-if="isLoggedIn" class="checkbox-row">
                <input v-model="saveAddress" type="checkbox" />
                <span>Diese Adresse in meinem Konto speichern</span>
              </label>
            </div>

            <!-- 12.4 Versandart -->
            <div class="card card-body form-section">
              <h2 class="form-section-title">2. Versandart</h2>
              <div class="shipping-options-list" role="radiogroup" aria-label="Versandart auswählen">
                <label
                  v-for="opt in catalogStore.shippingOptions"
                  :key="opt.id"
                  class="shipping-option"
                  :class="{ 'is-selected': selectedShipping === opt.id }"
                >
                  <input
                    v-model="selectedShipping"
                    type="radio"
                    name="shippingMethod"
                    :value="opt.id"
                    @change="touch('shipping')"
                  />
                  <span class="shipping-option-name">{{ opt.name }}</span>
                  <strong class="shipping-option-price">{{ formatPrice(opt.price) }}</strong>
                </label>
              </div>
              <span v-if="fieldError('shipping')" class="form-error">{{ fieldError('shipping') }}</span>
            </div>

            <!-- 12.5 Zahlung -->
            <div class="card card-body form-section">
              <h2 class="form-section-title">3. Zahlung – Kartenzahlung</h2>
              <div class="form-grid">
                <div class="form-field form-field-full">
                  <label for="co-cardNumber" class="form-label">
                    Kartennummer<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-cardNumber"
                    v-model="card.number"
                    type="text"
                    inputmode="numeric"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('cardNumber') }"
                    placeholder="1234 5678 1234 5678"
                    maxlength="19"
                    autocomplete="off"
                    @blur="touch('cardNumber')"
                  />
                  <span v-if="fieldError('cardNumber')" class="form-error">{{ fieldError('cardNumber') }}</span>
                </div>

                <div class="form-field">
                  <label for="co-cardExpiry" class="form-label">
                    Ablaufdatum (MM/YY)<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-cardExpiry"
                    v-model="card.expiry"
                    type="text"
                    inputmode="numeric"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('cardExpiry') }"
                    placeholder="08/28"
                    maxlength="5"
                    autocomplete="off"
                    @blur="touch('cardExpiry')"
                  />
                  <span v-if="fieldError('cardExpiry')" class="form-error">{{ fieldError('cardExpiry') }}</span>
                </div>

                <div class="form-field">
                  <label for="co-cardCvc" class="form-label">
                    Sicherheitscode<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="co-cardCvc"
                    v-model="card.cvc"
                    type="text"
                    inputmode="numeric"
                    class="form-input"
                    :class="{ 'is-invalid': fieldError('cardCvc') }"
                    placeholder="123"
                    maxlength="3"
                    autocomplete="off"
                    @blur="touch('cardCvc')"
                  />
                  <span v-if="fieldError('cardCvc')" class="form-error">{{ fieldError('cardCvc') }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 12.6 Bestellübersicht -->
          <aside class="checkout-summary-col">
            <div class="card card-body checkout-summary">
              <h2 class="form-section-title">Bestellübersicht</h2>

              <ul class="summary-items">
                <li
                  v-for="item in enrichedItems"
                  :key="item.itemId"
                  class="summary-item"
                >
                  <div class="summary-item-info">
                    <div class="summary-item-name">{{ item.productName }}</div>
                    <div class="summary-item-meta">
                      {{ getColorLabel(item.color) }} · {{ formatSize(item.size) }} · Menge: {{ item.quantity }}
                    </div>
                    <div v-if="item.designId" class="summary-item-custom">
                      Dein Design: {{ formatDesignLabel(item.designId) }}
                      <template v-if="item.pocketRequest && item.pocketRequest.trim()">
                        · Tasche: {{ item.pocketRequest }}
                      </template>
                    </div>
                    <div class="summary-item-unit">
                      Einzelpreis: {{ formatPrice(item.unitPrice) }}
                    </div>
                  </div>
                  <div class="summary-item-total">{{ formatPrice(item.lineTotal) }}</div>
                </li>
              </ul>

              <div class="summary-totals">
                <div class="summary-total-row">
                  <span>Zwischensumme</span>
                  <span>{{ formatPrice(subtotal) }}</span>
                </div>
                <div class="summary-total-row">
                  <span>Versandkosten</span>
                  <span>{{ selectedShippingObj ? formatPrice(selectedShippingObj.price) : '–' }}</span>
                </div>
                <div class="summary-total-row summary-grand-total">
                  <span>Gesamtpreis</span>
                  <span>{{ formatPrice(grandTotal) }}</span>
                </div>
              </div>

              <div v-if="submitError" class="alert alert-error submit-error" role="alert">
                {{ submitError }}
              </div>

              <button
                type="submit"
                class="btn btn-primary btn-lg btn-block"
                :disabled="submitting"
              >
                {{ submitting ? 'Bestellung wird gesendet …' : 'Bestellung abschließen' }}
              </button>
            </div>
          </aside>
        </form>
      </template>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api/client';
import { authStore, isLoggedIn, refreshMe } from '../stores/auth';
import { cartStore, loadCart } from '../stores/cart';
import {
  catalogStore,
  loadProducts,
  loadDesigns,
  loadShippingOptions,
  findProductById,
} from '../stores/catalog';
import {
  isRequired,
  isValidEmail,
  isValidCardNumber,
  isValidExpiry,
  isValidCvc,
} from '../utils/validators';
import {
  getColorLabel,
  formatSize,
  formatPrice,
  formatDesignLabel,
  getProductUnitPrice,
} from '../utils/labels';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import OrderDetailsContent from '../components/OrderDetailsContent.vue';

const router = useRouter();

const loading = ref(true);
const loadError = ref('');
const submitting = ref(false);
const submitError = ref('');
const submittedAttempt = ref(false);
const confirmedOrder = ref(null);

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  street: '',
  postalCode: '',
  city: '',
  country: '',
});

const saveAddress = ref(false);
const selectedShipping = ref('');

const card = reactive({
  number: '',
  expiry: '',
  cvc: '',
});

const touched = reactive({});

function touch(field) {
  touched[field] = true;
}

const enrichedItems = computed(() =>
  cartStore.items.map((item) => {
    const product = findProductById(item.productId);
    const unitPrice = getProductUnitPrice(product, item.size);
    const quantity = Number(item.quantity) || 1;
    return {
      ...item,
      productName: product?.name || 'Produkt',
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity,
    };
  })
);

const subtotal = computed(() =>
  enrichedItems.value.reduce((sum, item) => sum + item.lineTotal, 0)
);

const selectedShippingObj = computed(
  () => catalogStore.shippingOptions.find((o) => o.id === selectedShipping.value) || null
);

const grandTotal = computed(
  () => subtotal.value + (selectedShippingObj.value ? Number(selectedShippingObj.value.price) : 0)
);

const errors = computed(() => {
  const e = {};
  if (!isRequired(form.firstName)) e.firstName = 'Bitte gib deinen Vornamen ein.';
  if (!isRequired(form.lastName)) e.lastName = 'Bitte gib deinen Nachnamen ein.';
  if (!isRequired(form.email)) {
    e.email = 'Bitte gib deine E-Mail-Adresse ein.';
  } else if (!isValidEmail(form.email)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  if (!isRequired(form.street)) e.street = 'Bitte gib Straße und Hausnummer ein.';
  if (!isRequired(form.postalCode)) e.postalCode = 'Bitte gib deine Postleitzahl ein.';
  if (!isRequired(form.city)) e.city = 'Bitte gib deinen Ort ein.';
  if (!isRequired(form.country)) e.country = 'Bitte gib dein Land ein.';
  if (!selectedShipping.value) e.shipping = 'Bitte wähle eine Versandart aus.';

  if (!isRequired(card.number)) {
    e.cardNumber = 'Bitte gib eine Kartennummer ein.';
  } else if (!isValidCardNumber(card.number)) {
    e.cardNumber = 'Die Kartennummer muss genau 16 Ziffern enthalten.';
  }

  if (!isRequired(card.expiry)) {
    e.cardExpiry = 'Bitte gib das Ablaufdatum ein.';
  } else if (!isValidExpiry(card.expiry)) {
    e.cardExpiry = 'Bitte verwende das Format MM/YY (z. B. 08/28).';
  }

  if (!isRequired(card.cvc)) {
    e.cardCvc = 'Bitte gib den Sicherheitscode ein.';
  } else if (!isValidCvc(card.cvc)) {
    e.cardCvc = 'Der Sicherheitscode muss aus genau 3 Ziffern bestehen.';
  }
  return e;
});

function fieldError(name) {
  if (!submittedAttempt.value && !touched[name]) return '';
  return errors.value[name] || '';
}

function prefillFromUser() {
  const user = authStore.user;
  if (!user) return;
  form.firstName = user.firstName || '';
  form.lastName = user.lastName || '';
  form.email = user.email || '';
  form.street = user.address?.street || '';
  form.postalCode = user.address?.postalCode || '';
  form.city = user.address?.city || '';
  form.country = user.address?.country || '';
}

async function initCheckout() {
  loading.value = true;
  loadError.value = '';
  try {
    await Promise.all([
      loadCart(),
      loadProducts(),
      loadDesigns(),
      loadShippingOptions(),
    ]);

    if (cartStore.items.length === 0) {
      router.replace('/warenkorb');
      return;
    }

    if (isLoggedIn.value) {
      try {
        await refreshMe();
      } catch {
        // ignore
      }
      prefillFromUser();
    }
  } catch (err) {
    loadError.value = err.message || 'Checkout-Daten konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  submittedAttempt.value = true;
  submitError.value = '';

  if (Object.keys(errors.value).length > 0) {
    return;
  }

  submitting.value = true;
  try {
    const payload = {
      customer: {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        street: form.street.trim(),
        postalCode: form.postalCode.trim(),
        city: form.city.trim(),
        country: form.country.trim(),
      },
      shippingMethod: selectedShipping.value,
      paymentMethod: 'card',
      items: cartStore.items.map((item) => ({
        productId: item.productId,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        designId: item.designId || null,
        pocketRequest: item.pocketRequest || '',
      })),
    };

    if (isLoggedIn.value) {
      payload.saveAddress = Boolean(saveAddress.value);
    }

    const created = await api.createOrder(payload);
    confirmedOrder.value = created;

    // Kartendaten sofort leeren (werden weder gespeichert noch gesendet)
    card.number = '';
    card.expiry = '';
    card.cvc = '';

    await loadCart();
    if (isLoggedIn.value && saveAddress.value) {
      await refreshMe().catch(() => {});
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    submitError.value = err.message || 'Bestellung konnte nicht abgeschlossen werden.';
  } finally {
    submitting.value = false;
  }
}

onMounted(() => {
  initCheckout();
});
</script>

<style scoped>
.checkout-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
  gap: 2rem;
  align-items: start;
}

.checkout-forms-col {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-section-title {
  margin: 0 0 1.15rem;
  font-size: 1.15rem;
  font-weight: 700;
}

.checkbox-row {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 1.2rem;
  font-size: 0.94rem;
  font-weight: 500;
  cursor: pointer;
}

.checkbox-row input {
  width: 18px;
  height: 18px;
  accent-color: var(--accent);
}

.shipping-options-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.shipping-option {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.95rem 1.1rem;
  border: 1.5px solid var(--border-strong);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.shipping-option:hover {
  border-color: var(--accent);
  background-color: var(--bg-page);
}

.shipping-option.is-selected {
  border-color: var(--accent);
  background-color: var(--accent-soft);
}

.shipping-option input {
  width: 18px;
  height: 18px;
  accent-color: var(--accent);
}

.shipping-option-name {
  flex: 1;
  font-weight: 600;
}

.shipping-option-price {
  white-space: nowrap;
}

.checkout-summary-col {
  position: sticky;
  top: calc(var(--header-height) + 1.25rem);
}

.summary-items {
  list-style: none;
  margin: 0 0 1.2rem;
  padding: 0;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  gap: 0.9rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-light);
}

.summary-item-name {
  font-weight: 600;
  font-size: 0.96rem;
}

.summary-item-meta,
.summary-item-custom,
.summary-item-unit {
  font-size: 0.84rem;
  color: var(--ink-secondary);
  margin-top: 0.15rem;
}

.summary-item-custom {
  color: var(--accent);
}

.summary-item-total {
  font-weight: 700;
  white-space: nowrap;
}

.summary-totals {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.summary-total-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.96rem;
  color: var(--ink-secondary);
}

.summary-grand-total {
  margin-top: 0.35rem;
  padding-top: 0.65rem;
  border-top: 1.5px solid var(--border-strong);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--ink-primary);
}

.submit-error {
  margin-bottom: 1rem;
}

/* Bestätigung */
.confirmation-wrapper {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  max-width: 920px;
  margin: 0 auto;
}

.confirmation-header {
  padding: 2.25rem 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.confirm-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: var(--success-bg);
  color: var(--success-ink);
  border: 2px solid var(--success-border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  font-weight: 700;
}

.confirm-subtitle {
  margin: 0;
  color: var(--ink-secondary);
}

.order-number-pill {
  padding: 0.5rem 1.1rem;
  border-radius: var(--radius-pill);
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-light);
  font-size: 0.98rem;
}

.confirm-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

@media (max-width: 900px) {
  .checkout-layout {
    grid-template-columns: 1fr;
  }

  .checkout-summary-col {
    position: static;
  }
}
</style>
