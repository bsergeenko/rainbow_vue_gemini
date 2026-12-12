<template>
  <div class="admin-page">
    <div class="page-header">
      <h1 class="page-title">Bestellungen</h1>
      <p class="page-subtitle">
        Alle eingegangenen Bestellungen, beginnend mit der neuesten Bestellung.
      </p>
    </div>

    <LoadingState v-if="loading" text="Bestellungen werden geladen …" />

    <ErrorState
      v-else-if="error"
      :message="error"
      @retry="fetchOrders"
    />

    <div v-else-if="sortedOrders.length === 0" class="empty-state">
      <p>Es sind derzeit keine Bestellungen vorhanden.</p>
    </div>

    <div v-else class="card orders-table-card">
      <div class="table-scroll">
        <table class="admin-table">
          <thead>
            <tr>
              <th>Bestellnummer</th>
              <th>Bestelldatum</th>
              <th>Kunde</th>
              <th>Gesamtpreis</th>
              <th>Status</th>
              <th>Aktion</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in sortedOrders" :key="order.id">
              <td><strong>{{ order.orderNumber || order.id }}</strong></td>
              <td>{{ formatDateTime(order.createdAt) }}</td>
              <td>
                <div class="customer-cell">
                  <span class="customer-name">{{ getCustomerName(order) }}</span>
                  <span class="customer-type">
                    {{ order.userId ? 'Registrierter Benutzer' : 'Gast' }}
                  </span>
                </div>
              </td>
              <td><strong>{{ formatPrice(getOrderTotal(order)) }}</strong></td>
              <td>
                <span class="status-badge" :class="`status-${order.status}`">
                  {{ getOrderStatusLabel(order.status) }}
                </span>
              </td>
              <td>
                <RouterLink
                  :to="{ name: 'admin-order-detail', params: { id: order.id } }"
                  class="btn btn-secondary btn-sm"
                >
                  Details anzeigen
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '../../api/client';
import { formatPrice, formatDateTime, getOrderStatusLabel } from '../../utils/labels';
import LoadingState from '../../components/LoadingState.vue';
import ErrorState from '../../components/ErrorState.vue';

const loading = ref(true);
const error = ref('');
const orders = ref([]);

const sortedOrders = computed(() =>
  [...orders.value].sort((a, b) => {
    const tA = new Date(a.createdAt || 0).getTime();
    const tB = new Date(b.createdAt || 0).getTime();
    return tB - tA;
  })
);

function getCustomerName(order) {
  const c = order.customer || {};
  const full = [c.firstName, c.lastName].filter(Boolean).join(' ');
  return full || c.email || 'Unbekannt';
}

function getOrderTotal(order) {
  if (order.totalPrice !== undefined) return Number(order.totalPrice);
  if (order.total !== undefined) return Number(order.total);
  return 0;
}

async function fetchOrders() {
  loading.value = true;
  error.value = '';
  try {
    const data = await api.getOrders();
    orders.value = Array.isArray(data) ? data : [];
  } catch (err) {
    error.value = err.message || 'Bestellungen konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchOrders();
});
</script>

<style scoped>
.orders-table-card {
  overflow: hidden;
}

.table-scroll {
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.93rem;
}

.admin-table th,
.admin-table td {
  text-align: left;
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--border-light);
  white-space: nowrap;
}

.admin-table th {
  font-weight: 600;
  color: var(--ink-secondary);
  background-color: var(--bg-page);
}

.admin-table tbody tr:last-child td {
  border-bottom: none;
}

.customer-cell {
  display: flex;
  flex-direction: column;
}

.customer-name {
  font-weight: 600;
}

.customer-type {
  font-size: 0.8rem;
  color: var(--ink-secondary);
}
</style>
