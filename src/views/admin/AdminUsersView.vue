<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Benutzer</h1>
      <p class="page-subtitle">
        Übersicht aller registrierten Benutzerkonten und ihrer zugehörigen Bestellungen.
      </p>
    </div>

    <LoadingState v-if="loading" text="Benutzer werden geladen …" />

    <ErrorState
      v-else-if="error"
      :message="error"
      @retry="fetchData"
    />

    <div v-else-if="regularUsers.length === 0" class="empty-state">
      <p>Es sind derzeit keine Benutzer registriert.</p>
    </div>

    <div v-else class="users-list">
      <article v-for="user in regularUsers" :key="user.id" class="card user-card">
        <div class="user-card-header">
          <div>
            <h2 class="user-name">{{ user.firstName }} {{ user.lastName }}</h2>
            <div class="user-email">{{ user.email }}</div>
          </div>
          <span class="role-pill">{{ getRoleLabel(user.role || 'user') }}</span>
        </div>

        <div v-if="getAddressLines(user).length > 0" class="user-address">
          <span class="section-label">Gespeicherte Adresse</span>
          <div class="address-lines">
            <span v-for="(line, idx) in getAddressLines(user)" :key="idx">{{ line }}</span>
          </div>
        </div>

        <div class="user-orders-section">
          <span class="section-label">Bestellungen</span>

          <p v-if="getUserOrders(user.id).length === 0" class="no-orders-note">
            Für diesen Benutzer sind keine Bestellungen vorhanden.
          </p>

          <div v-else class="user-orders-table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Bestellnummer</th>
                  <th>Bestelldatum</th>
                  <th>Gesamtpreis</th>
                  <th>Status</th>
                  <th>Aktion</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="order in getUserOrders(user.id)" :key="order.id">
                  <td><strong>{{ order.orderNumber || order.id }}</strong></td>
                  <td>{{ formatDate(order.createdAt) }}</td>
                  <td>{{ formatPrice(getOrderTotal(order)) }}</td>
                  <td>
                    <span class="status-badge" :class="`status-${order.status}`">
                      {{ getOrderStatusLabel(order.status) }}
                    </span>
                  </td>
                  <td>
                    <RouterLink
                      :to="{ name: 'admin-order-detail', params: { id: order.id }, query: { from: 'users' } }"
                      class="btn btn-secondary btn-sm"
                    >
                      Details
                    </RouterLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../../api/client';
import {
  formatPrice,
  formatDate,
  getOrderStatusLabel,
  getRoleLabel,
  formatAddressLines,
} from '../../utils/labels';
import LoadingState from '../../components/LoadingState.vue';
import ErrorState from '../../components/ErrorState.vue';

const loading = ref(true);
const error = ref('');
const users = ref([]);
const orders = ref([]);

const regularUsers = computed(() =>
  users.value.filter((u) => !u.role || u.role === 'user')
);

function getAddressLines(user) {
  return formatAddressLines(user.address);
}

function getUserOrders(userId) {
  return orders.value
    .filter((o) => o.userId === userId)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

function getOrderTotal(order) {
  if (order.totalPrice !== undefined) return Number(order.totalPrice);
  if (order.total !== undefined) return Number(order.total);
  return 0;
}

async function fetchData() {
  loading.value = true;
  error.value = '';
  try {
    const [usersData, ordersData] = await Promise.all([
      api.getUsers(),
      api.getOrders(),
    ]);
    users.value = Array.isArray(usersData) ? usersData : [];
    orders.value = Array.isArray(ordersData) ? ordersData : [];
  } catch (err) {
    error.value = err.message || 'Benutzerdaten konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchData();
});
</script>

<style scoped>
.users-list {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.user-card {
  padding: 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.user-card-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}

.user-name {
  margin: 0;
  font-size: 1.15rem;
}

.user-email {
  color: var(--ink-secondary);
  font-size: 0.93rem;
}

.role-pill {
  padding: 0.25rem 0.7rem;
  border-radius: var(--radius-pill);
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-light);
  font-size: 0.82rem;
  font-weight: 600;
}

.section-label {
  display: block;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-secondary);
  margin-bottom: 0.45rem;
}

.address-lines {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  font-size: 0.94rem;
}

.user-orders-section {
  padding-top: 1rem;
  border-top: 1px solid var(--border-light);
}

.no-orders-note {
  margin: 0;
  font-size: 0.93rem;
  color: var(--ink-secondary);
}

.user-orders-table-wrap {
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

.admin-table th,
.admin-table td {
  text-align: left;
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap;
}

.admin-table th {
  font-weight: 600;
  color: var(--ink-secondary);
  background-color: var(--bg-page);
}
</style>
