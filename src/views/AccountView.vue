<template>
  <section class="page-section">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">Mein Benutzerkonto</h1>
        <p v-if="user" class="page-subtitle">
          Willkommen, {{ user.firstName }} {{ user.lastName }}.
        </p>
      </div>

      <LoadingState v-if="pageLoading" text="Kontodaten werden geladen …" />

      <ErrorState
        v-else-if="pageError"
        :message="pageError"
        @retry="loadAccountData"
      />

      <div v-else-if="user" class="account-layout">
        <!-- Konto-Navigation (11.1) -->
        <aside class="account-sidebar card">
          <nav class="account-nav" aria-label="Kontobereiche">
            <button
              type="button"
              class="account-nav-item"
              :class="{ 'is-active': activeTab === 'profile' }"
              :aria-current="activeTab === 'profile' ? 'page' : undefined"
              @click="activeTab = 'profile'"
            >
              Persönliche Daten
            </button>
            <button
              type="button"
              class="account-nav-item"
              :class="{ 'is-active': activeTab === 'orders' }"
              :aria-current="activeTab === 'orders' ? 'page' : undefined"
              @click="activeTab = 'orders'"
            >
              Meine Bestellungen
            </button>
            <RouterLink
              :to="{ name: 'wishlist', query: { from: 'account' } }"
              class="account-nav-item"
            >
              Meine Wunschliste
            </RouterLink>
            <button
              type="button"
              class="account-nav-item"
              :class="{ 'is-active': activeTab === 'password' }"
              :aria-current="activeTab === 'password' ? 'page' : undefined"
              @click="activeTab = 'password'"
            >
              Passwort ändern
            </button>
            <hr class="account-nav-divider" />
            <button
              type="button"
              class="account-nav-item"
              :disabled="loggingOut"
              @click="handleLogout"
            >
              Abmelden
            </button>
            <button
              type="button"
              class="account-nav-item is-danger"
              @click="deleteDialogOpen = true"
            >
              Konto löschen
            </button>
          </nav>
        </aside>

        <!-- Inhaltsbereich -->
        <div class="account-content">
          <!-- 11.2 Persönliche Daten -->
          <div v-if="activeTab === 'profile'" class="card card-body">
            <div class="section-header-row">
              <h2 class="panel-heading">Persönliche Daten</h2>
              <button
                v-if="!editingProfile"
                type="button"
                class="btn btn-secondary btn-sm"
                @click="startEditingProfile"
              >
                Bearbeiten
              </button>
            </div>

            <!-- Ansichtsmodus (11.2: keine Eingabefelder, leere Adressfelder nicht anzeigen) -->
            <div v-if="!editingProfile" class="profile-summary">
              <dl class="profile-dl">
                <div>
                  <dt>Vorname</dt>
                  <dd>{{ user.firstName }}</dd>
                </div>
                <div>
                  <dt>Nachname</dt>
                  <dd>{{ user.lastName }}</dd>
                </div>
                <div>
                  <dt>E-Mail-Adresse</dt>
                  <dd>{{ user.email }}</dd>
                </div>
                <div v-if="savedAddressLines.length > 0">
                  <dt>Adresse</dt>
                  <dd class="address-dd">
                    <span v-for="(line, idx) in savedAddressLines" :key="idx">{{ line }}</span>
                  </dd>
                </div>
              </dl>
            </div>

            <!-- Bearbeitungsmodus -->
            <form v-else novalidate @submit.prevent="saveProfile">
              <div class="form-grid">
                <div class="form-field">
                  <label for="acc-firstName" class="form-label">
                    Vorname<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="acc-firstName"
                    v-model="profileForm.firstName"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': profileFieldError('firstName') }"
                    @blur="profileTouched.firstName = true"
                  />
                  <span v-if="profileFieldError('firstName')" class="form-error">
                    {{ profileFieldError('firstName') }}
                  </span>
                </div>

                <div class="form-field">
                  <label for="acc-lastName" class="form-label">
                    Nachname<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="acc-lastName"
                    v-model="profileForm.lastName"
                    type="text"
                    class="form-input"
                    :class="{ 'is-invalid': profileFieldError('lastName') }"
                    @blur="profileTouched.lastName = true"
                  />
                  <span v-if="profileFieldError('lastName')" class="form-error">
                    {{ profileFieldError('lastName') }}
                  </span>
                </div>

                <div class="form-field form-field-full">
                  <label for="acc-email" class="form-label">
                    E-Mail-Adresse<span class="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="acc-email"
                    v-model="profileForm.email"
                    type="email"
                    class="form-input"
                    :class="{ 'is-invalid': profileFieldError('email') }"
                    @blur="profileTouched.email = true"
                  />
                  <span v-if="profileFieldError('email')" class="form-error">
                    {{ profileFieldError('email') }}
                  </span>
                </div>

                <div class="form-field form-field-full">
                  <label for="acc-street" class="form-label">Straße und Hausnummer</label>
                  <input id="acc-street" v-model="profileForm.street" type="text" class="form-input" />
                </div>

                <div class="form-field">
                  <label for="acc-postalCode" class="form-label">Postleitzahl</label>
                  <input id="acc-postalCode" v-model="profileForm.postalCode" type="text" class="form-input" />
                </div>

                <div class="form-field">
                  <label for="acc-city" class="form-label">Ort</label>
                  <input id="acc-city" v-model="profileForm.city" type="text" class="form-input" />
                </div>

                <div class="form-field form-field-full">
                  <label for="acc-country" class="form-label">Land</label>
                  <input id="acc-country" v-model="profileForm.country" type="text" class="form-input" />
                </div>
              </div>

              <div v-if="profileSaveError" class="alert alert-error form-alert" role="alert">
                {{ profileSaveError }}
              </div>

              <div class="form-actions">
                <button type="submit" class="btn btn-primary" :disabled="savingProfile">
                  {{ savingProfile ? 'Wird gespeichert …' : 'Änderungen speichern' }}
                </button>
                <button
                  type="button"
                  class="btn btn-secondary"
                  :disabled="savingProfile"
                  @click="editingProfile = false"
                >
                  Abbrechen
                </button>
              </div>
            </form>
          </div>

          <!-- 11.4, 11.5, 11.9 Meine Bestellungen -->
          <div v-else-if="activeTab === 'orders'" class="card card-body">
            <h2 class="panel-heading">Meine Bestellungen</h2>

            <LoadingState v-if="ordersLoading" text="Bestellungen werden geladen …" />

            <ErrorState
              v-else-if="ordersError"
              :message="ordersError"
              @retry="loadOrders"
            />

            <div v-else-if="orders.length === 0" class="orders-empty">
              <p>Du hast noch keine Bestellungen.</p>
            </div>

            <div v-else class="orders-list">
              <article
                v-for="order in sortedOrders"
                :key="order.id"
                class="order-card"
              >
                <div class="order-summary-row">
                  <div class="order-summary-main">
                    <div class="order-num">
                      Bestellung {{ order.orderNumber || order.id }}
                    </div>
                    <div class="order-date">
                      {{ formatDate(order.createdAt) }}
                    </div>
                  </div>

                  <div class="order-summary-right">
                    <span class="status-badge" :class="`status-${order.status}`">
                      {{ getOrderStatusLabel(order.status) }}
                    </span>
                    <strong class="order-total">{{ formatPrice(getOrderTotal(order)) }}</strong>
                  </div>
                </div>

                <div class="order-card-actions">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    :aria-expanded="String(expandedOrderId === order.id)"
                    @click="toggleOrderDetails(order.id)"
                  >
                    {{ expandedOrderId === order.id ? 'Details ausblenden' : 'Bestelldetails anzeigen' }}
                  </button>

                  <button
                    v-if="canCancel(order)"
                    type="button"
                    class="btn btn-danger-outline btn-sm"
                    @click="openCancelDialog(order)"
                  >
                    Bestellung stornieren
                  </button>
                </div>

                <div
                  v-if="order.status === 'cancelled' && expandedOrderId !== order.id"
                  class="alert alert-info compact-refund-notice"
                >
                  Der Gesamtbetrag von <strong>{{ formatPrice(getOrderTotal(order)) }}</strong> (einschließlich Versandkosten) wird auf die ursprünglich verwendete Zahlungsmethode zurückerstattet.
                </div>

                <div v-if="expandedOrderId === order.id" class="order-details-wrap">
                  <OrderDetailsContent :order="order" />
                </div>
              </article>
            </div>
          </div>

          <!-- 11.3 Passwort ändern -->
          <div v-else-if="activeTab === 'password'" class="card card-body">
            <h2 class="panel-heading">Passwort ändern</h2>

            <form class="password-form" novalidate @submit.prevent="handlePasswordChange">
              <div class="form-field">
                <label for="pw-current" class="form-label">
                  Aktuelles Passwort<span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="pw-current"
                  v-model="pwForm.currentPassword"
                  type="password"
                  class="form-input"
                  :class="{ 'is-invalid': pwFieldError('currentPassword') }"
                  autocomplete="current-password"
                  @blur="pwTouched.currentPassword = true"
                />
                <span v-if="pwFieldError('currentPassword')" class="form-error">
                  {{ pwFieldError('currentPassword') }}
                </span>
              </div>

              <div class="form-field">
                <label for="pw-new" class="form-label">
                  Neues Passwort<span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="pw-new"
                  v-model="pwForm.newPassword"
                  type="password"
                  class="form-input"
                  :class="{ 'is-invalid': pwFieldError('newPassword') }"
                  autocomplete="new-password"
                  @blur="pwTouched.newPassword = true"
                />
                <span v-if="pwFieldError('newPassword')" class="form-error">
                  {{ pwFieldError('newPassword') }}
                </span>
              </div>

              <div class="form-field">
                <label for="pw-confirm" class="form-label">
                  Neues Passwort bestätigen<span class="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="pw-confirm"
                  v-model="pwForm.confirmPassword"
                  type="password"
                  class="form-input"
                  :class="{ 'is-invalid': pwFieldError('confirmPassword') }"
                  autocomplete="new-password"
                  @blur="pwTouched.confirmPassword = true"
                />
                <span v-if="pwFieldError('confirmPassword')" class="form-error">
                  {{ pwFieldError('confirmPassword') }}
                </span>
              </div>

              <div v-if="pwError" class="alert alert-error form-alert" role="alert">
                {{ pwError }}
              </div>

              <button type="submit" class="btn btn-primary" :disabled="savingPassword">
                {{ savingPassword ? 'Wird gespeichert …' : 'Passwort speichern' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Bestätigungsdialog: Bestellung stornieren (11.5) -->
    <ConfirmDialog
      :open="Boolean(orderToCancel)"
      title="Bestellung stornieren"
      :message="cancelDialogMessage"
      confirm-text="Ja, Bestellung stornieren"
      cancel-text="Abbrechen"
      :danger="true"
      :loading="cancellingOrder"
      @confirm="confirmCancelOrder"
      @cancel="orderToCancel = null"
    />

    <!-- Bestätigungsdialog: Konto löschen (11.8) -->
    <ConfirmDialog
      :open="deleteDialogOpen"
      title="Konto löschen"
      message="Möchtest du dein Benutzerkonto wirklich dauerhaft löschen? Diese Aktion kann nicht rückgängig gemacht werden."
      confirm-text="Konto dauerhaft löschen"
      cancel-text="Abbrechen"
      :danger="true"
      :loading="deletingAccount"
      @confirm="confirmDeleteAccount"
      @cancel="deleteDialogOpen = false"
    />
  </section>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '../api/client';
import { authStore, refreshMe, logout, deleteOwnAccount } from '../stores/auth';
import { loadProducts, loadDesigns, loadShippingOptions } from '../stores/catalog';
import { notify } from '../stores/notifications';
import { isRequired, isValidEmail } from '../utils/validators';
import {
  formatPrice,
  formatDate,
  getOrderStatusLabel,
  formatAddressLines,
} from '../utils/labels';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import ConfirmDialog from '../components/ConfirmDialog.vue';
import OrderDetailsContent from '../components/OrderDetailsContent.vue';

const router = useRouter();

const activeTab = ref('profile');
const pageLoading = ref(true);
const pageError = ref('');

const user = computed(() => authStore.user);
const savedAddressLines = computed(() => formatAddressLines(user.value?.address));

// Persönliche Daten bearbeiten
const editingProfile = ref(false);
const savingProfile = ref(false);
const profileSaveError = ref('');
const profileSubmitted = ref(false);
const profileTouched = reactive({ firstName: false, lastName: false, email: false });
const profileForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  street: '',
  postalCode: '',
  city: '',
  country: '',
});

const profileErrors = computed(() => {
  const e = {};
  if (!isRequired(profileForm.firstName)) e.firstName = 'Bitte gib deinen Vornamen ein.';
  if (!isRequired(profileForm.lastName)) e.lastName = 'Bitte gib deinen Nachnamen ein.';
  if (!isRequired(profileForm.email)) {
    e.email = 'Bitte gib deine E-Mail-Adresse ein.';
  } else if (!isValidEmail(profileForm.email)) {
    e.email = 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  return e;
});

function profileFieldError(field) {
  if (!profileSubmitted.value && !profileTouched[field]) return '';
  return profileErrors.value[field] || '';
}

function startEditingProfile() {
  if (!user.value) return;
  profileForm.firstName = user.value.firstName || '';
  profileForm.lastName = user.value.lastName || '';
  profileForm.email = user.value.email || '';
  profileForm.street = user.value.address?.street || '';
  profileForm.postalCode = user.value.address?.postalCode || '';
  profileForm.city = user.value.address?.city || '';
  profileForm.country = user.value.address?.country || '';
  profileSaveError.value = '';
  profileSubmitted.value = false;
  profileTouched.firstName = false;
  profileTouched.lastName = false;
  profileTouched.email = false;
  editingProfile.value = true;
}

async function saveProfile() {
  profileSubmitted.value = true;
  profileSaveError.value = '';
  if (Object.keys(profileErrors.value).length > 0) return;

  savingProfile.value = true;
  try {
    const updated = await api.updateMe({
      firstName: profileForm.firstName.trim(),
      lastName: profileForm.lastName.trim(),
      email: profileForm.email.trim(),
      street: profileForm.street.trim(),
      postalCode: profileForm.postalCode.trim(),
      city: profileForm.city.trim(),
      country: profileForm.country.trim(),
    });
    authStore.user = updated;
    editingProfile.value = false;
    notify('Deine persönlichen Daten wurden gespeichert.', 'success');
  } catch (err) {
    profileSaveError.value =
      err.message || 'Änderungen konnten nicht gespeichert werden.';
  } finally {
    savingProfile.value = false;
  }
}

// Bestellungen
const orders = ref([]);
const ordersLoading = ref(false);
const ordersError = ref('');
const expandedOrderId = ref('');
const orderToCancel = ref(null);
const cancellingOrder = ref(false);

const sortedOrders = computed(() =>
  [...orders.value].sort((a, b) => {
    const tA = new Date(a.createdAt || 0).getTime();
    const tB = new Date(b.createdAt || 0).getTime();
    return tB - tA;
  })
);

function getOrderTotal(order) {
  if (order.totalPrice !== undefined) return Number(order.totalPrice);
  if (order.total !== undefined) return Number(order.total);
  return 0;
}

function canCancel(order) {
  return order.status === 'new' || order.status === 'processing';
}

function toggleOrderDetails(orderId) {
  expandedOrderId.value = expandedOrderId.value === orderId ? '' : orderId;
}

const cancelDialogMessage = computed(() => {
  if (!orderToCancel.value) return '';
  const num = orderToCancel.value.orderNumber || orderToCancel.value.id;
  return `Möchtest du die Bestellung ${num} wirklich stornieren? Der Gesamtbetrag von ${formatPrice(getOrderTotal(orderToCancel.value))} wird auf die ursprünglich verwendete Zahlungsmethode zurückerstattet.`;
});

function openCancelDialog(order) {
  orderToCancel.value = order;
}

async function confirmCancelOrder() {
  if (!orderToCancel.value) return;
  const target = orderToCancel.value;
  cancellingOrder.value = true;
  try {
    const updated = await api.cancelOrder(target.id);
    const idx = orders.value.findIndex((o) => o.id === target.id);
    if (idx !== -1) {
      orders.value[idx] = {
        ...orders.value[idx],
        ...(updated && typeof updated === 'object' && updated.id ? updated : {}),
        status: 'cancelled',
      };
    }
    expandedOrderId.value = target.id;
    orderToCancel.value = null;
    notify(
      `Die Bestellung wurde storniert. Der Gesamtbetrag von ${formatPrice(getOrderTotal(target))} wird auf die ursprünglich verwendete Zahlungsmethode zurückerstattet.`,
      'success',
      6500
    );
  } catch (err) {
    notify(err.message || 'Die Bestellung konnte nicht storniert werden.', 'error');
  } finally {
    cancellingOrder.value = false;
  }
}

async function loadOrders() {
  ordersLoading.value = true;
  ordersError.value = '';
  try {
    const data = await api.getOrders();
    orders.value = Array.isArray(data) ? data : [];
  } catch (err) {
    ordersError.value = err.message || 'Bestellungen konnten nicht geladen werden.';
  } finally {
    ordersLoading.value = false;
  }
}

// Passwort ändern
const pwForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});
const pwTouched = reactive({
  currentPassword: false,
  newPassword: false,
  confirmPassword: false,
});
const pwSubmitted = ref(false);
const savingPassword = ref(false);
const pwError = ref('');

const pwErrors = computed(() => {
  const e = {};
  if (!isRequired(pwForm.currentPassword)) {
    e.currentPassword = 'Bitte gib dein aktuelles Passwort ein.';
  }
  if (!isRequired(pwForm.newPassword)) {
    e.newPassword = 'Bitte gib ein neues Passwort ein.';
  }
  if (!isRequired(pwForm.confirmPassword)) {
    e.confirmPassword = 'Bitte bestätige dein neues Passwort.';
  } else if (pwForm.newPassword !== pwForm.confirmPassword) {
    e.confirmPassword = 'Die neuen Passwörter stimmen nicht überein.';
  }
  return e;
});

function pwFieldError(field) {
  if (!pwSubmitted.value && !pwTouched[field]) return '';
  return pwErrors.value[field] || '';
}

async function handlePasswordChange() {
  pwSubmitted.value = true;
  pwError.value = '';
  if (Object.keys(pwErrors.value).length > 0) return;

  savingPassword.value = true;
  try {
    await api.updatePassword({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
    });
    pwForm.currentPassword = '';
    pwForm.newPassword = '';
    pwForm.confirmPassword = '';
    pwSubmitted.value = false;
    pwTouched.currentPassword = false;
    pwTouched.newPassword = false;
    pwTouched.confirmPassword = false;
    notify('Dein Passwort wurde erfolgreich geändert.', 'success');
  } catch (err) {
    pwError.value = err.message || 'Passwort konnte nicht geändert werden.';
  } finally {
    savingPassword.value = false;
  }
}

// Abmelden & Konto löschen
const loggingOut = ref(false);
const deleteDialogOpen = ref(false);
const deletingAccount = ref(false);

async function handleLogout() {
  loggingOut.value = true;
  try {
    await logout();
    await router.push('/');
    notify('Du wurdest erfolgreich abgemeldet.', 'info');
  } catch (err) {
    notify(err.message || 'Abmeldung fehlgeschlagen.', 'error');
  } finally {
    loggingOut.value = false;
  }
}

async function confirmDeleteAccount() {
  deletingAccount.value = true;
  try {
    await deleteOwnAccount();
    deleteDialogOpen.value = false;
    await router.push('/');
    notify('Dein Benutzerkonto wurde gelöscht.', 'info');
  } catch (err) {
    notify(err.message || 'Konto konnte nicht gelöscht werden.', 'error');
  } finally {
    deletingAccount.value = false;
  }
}

async function loadAccountData() {
  pageLoading.value = true;
  pageError.value = '';
  try {
    await Promise.all([
      refreshMe(),
      loadOrders(),
      loadProducts().catch(() => {}),
      loadDesigns().catch(() => {}),
      loadShippingOptions().catch(() => {}),
    ]);
  } catch (err) {
    if (err.status === 401) {
      router.replace('/login');
      return;
    }
    pageError.value = err.message || 'Kontodaten konnten nicht geladen werden.';
  } finally {
    pageLoading.value = false;
  }
}

onMounted(() => {
  loadAccountData();
});
</script>

<style scoped>
.account-layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 1.75rem;
  align-items: start;
}

.account-sidebar {
  padding: 0.65rem;
}

.account-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.account-nav-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 0.72rem 0.95rem;
  border: none;
  border-radius: var(--radius-sm);
  background-color: transparent;
  color: var(--ink-primary);
  font-size: 0.95rem;
  font-weight: 500;
  text-align: left;
  transition: background-color var(--transition-fast), color var(--transition-fast);
}

.account-nav-item:hover {
  background-color: var(--bg-subtle);
}

.account-nav-item.is-active {
  background-color: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
}

.account-nav-item.is-danger {
  color: var(--accent-warm);
}

.account-nav-item.is-danger:hover {
  background-color: var(--error-bg);
}

.account-nav-divider {
  border: none;
  border-top: 1px solid var(--border-light);
  margin: 0.45rem 0.4rem;
}

.section-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.panel-heading {
  margin: 0 0 1.25rem;
  font-size: 1.25rem;
}

.section-header-row .panel-heading {
  margin-bottom: 0;
}

.profile-dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.profile-dl > div {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 1rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--border-light);
}

.profile-dl > div:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.profile-dl dt {
  color: var(--ink-secondary);
  font-weight: 500;
}

.profile-dl dd {
  margin: 0;
  font-weight: 600;
}

.address-dd {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.form-alert {
  margin-top: 1rem;
}

.form-actions {
  margin-top: 1.35rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.orders-empty {
  padding: 2rem 1rem;
  text-align: center;
  color: var(--ink-secondary);
}

.orders-empty p {
  margin: 0;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-card {
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  padding: 1.15rem;
  background-color: var(--bg-page);
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.order-summary-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.order-num {
  font-weight: 700;
  font-size: 1.02rem;
}

.order-date {
  font-size: 0.88rem;
  color: var(--ink-secondary);
}

.order-summary-right {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.order-total {
  font-size: 1.05rem;
}

.order-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.compact-refund-notice {
  margin: 0;
  font-size: 0.9rem;
}

.order-details-wrap {
  padding-top: 1rem;
  border-top: 1px solid var(--border-light);
}

.password-form {
  max-width: 460px;
}

@media (max-width: 820px) {
  .account-layout {
    grid-template-columns: 1fr;
  }

  .profile-dl > div {
    grid-template-columns: 1fr;
    gap: 0.2rem;
  }
}
</style>
