<template>
  <div class="admin-page">
    <div class="back-bar">
      <RouterLink :to="backLink" class="btn btn-secondary btn-sm">
        ← {{ backLabel }}
      </RouterLink>
    </div>

    <LoadingState v-if="loading" text="Bestelldetails werden geladen …" />

    <ErrorState
      v-else-if="error"
      :message="error"
      @retry="fetchOrderDetail"
    />

    <div v-else-if="!order" class="empty-state">
      <p>Die ausgewählte Bestellung wurde nicht gefunden.</p>
      <RouterLink to="/admin/bestellungen" class="btn btn-primary">
        Zur Bestellübersicht
      </RouterLink>
    </div>

    <template v-else>
      <div class="page-header detail-header">
        <div>
          <h1 class="page-title">
            Bestelldetails {{ order.orderNumber || order.id }}
          </h1>
        </div>
        <span class="status-badge" :class="`status-${order.status}`">
          {{ getOrderStatusLabel(order.status) }}
        </span>
      </div>

      <!-- Statusverwaltung (14.11) -->
      <div class="card card-body status-panel">
        <h2 class="status-panel-title">Bestellstatus verwalten</h2>

        <div v-if="order.status === 'cancelled'" class="alert alert-info status-locked-note">
          Diese Bestellung hat den Status „Storniert“ und kann nicht mehr geändert werden.
        </div>

        <form v-else class="status-form" @submit.prevent="saveStatus">
          <div class="form-field status-select-field">
            <label for="admin-order-status" class="form-label">Bestellstatus</label>
            <select
              id="admin-order-status"
              v-model="selectedStatus"
              class="form-select"
            >
              <option
                v-for="opt in ADMIN_EDITABLE_STATUSES"
                :key="opt.value"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
          </div>

          <button
            type="submit"
            class="btn btn-primary"
            :disabled="savingStatus || selectedStatus === order.status"
          >
            {{ savingStatus ? 'Wird gespeichert …' : 'Status aktualisieren' }}
          </button>
        </form>

        <div v-if="statusError" class="alert alert-error status-error" role="alert">
          {{ statusError }}
        </div>
      </div>

      <div class="card card-body">
        <OrderDetailsContent
          :order="order"
          :is-admin-view="true"
          :assigned-user="assignedUser"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { api } from '../../api/client';
import { loadProducts, loadDesigns, loadShippingOptions } from '../../stores/catalog';
import { notify } from '../../stores/notifications';
import { ADMIN_EDITABLE_STATUSES, getOrderStatusLabel } from '../../utils/labels';
import LoadingState from '../../components/LoadingState.vue';
import ErrorState from '../../components/ErrorState.vue';
import OrderDetailsContent from '../../components/OrderDetailsContent.vue';

const route = useRoute();

const loading = ref(true);
const error = ref('');
const order = ref(null);
const users = ref([]);

const selectedStatus = ref('new');
const savingStatus = ref(false);
const statusError = ref('');

const backLink = computed(() =>
  route.query.from === 'users' ? '/admin/benutzer' : '/admin/bestellungen'
);

const backLabel = computed(() =>
  route.query.from === 'users' ? 'Zurück zu Benutzer' : 'Zurück zu Bestellungen'
);

const assignedUser = computed(() => {
  if (!order.value?.userId) return null;
  return users.value.find((u) => u.id === order.value.userId) || null;
});

async function fetchOrderDetail() {
  loading.value = true;
  error.value = '';
  statusError.value = '';
  try {
    const [ordersData, usersData] = await Promise.all([
      api.getOrders(),
      api.getUsers().catch(() => []),
      loadProducts().catch(() => {}),
      loadDesigns().catch(() => {}),
      loadShippingOptions().catch(() => {}),
    ]);

    users.value = Array.isArray(usersData) ? usersData : [];
    const list = Array.isArray(ordersData) ? ordersData : [];
    const found = list.find((o) => String(o.id) === String(route.params.id)) || null;
    order.value = found;
    if (found) {
      selectedStatus.value = found.status;
    }
  } catch (err) {
    error.value = err.message || 'Bestelldetails konnten nicht geladen werden.';
  } finally {
    loading.value = false;
  }
}

async function saveStatus() {
  if (!order.value || order.value.status === 'cancelled') return;
  savingStatus.value = true;
  statusError.value = '';
  try {
    const updated = await api.updateOrderStatus(order.value.id, selectedStatus.value);
    order.value = {
      ...order.value,
      ...(updated && typeof updated === 'object' && updated.id ? updated : {}),
      status: selectedStatus.value,
    };
    notify('Bestellstatus wurde erfolgreich aktualisiert.', 'success');
  } catch (err) {
    statusError.value = err.message || 'Bestellstatus konnte nicht aktualisiert werden.';
  } finally {
    savingStatus.value = false;
  }
}

watch(
  () => route.params.id,
  () => {
    fetchOrderDetail();
  }
);

onMounted(() => {
  fetchOrderDetail();
});
</script>

<style scoped>
.back-bar {
  margin-bottom: 1.25rem;
}

.detail-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.status-panel {
  margin-bottom: 1.5rem;
}

.status-panel-title {
  margin: 0 0 1rem;
  font-size: 1.08rem;
}

.status-locked-note {
  margin: 0;
}

.status-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 1rem;
}

.status-select-field {
  min-width: 240px;
  margin-bottom: 0;
}

.status-error {
  margin-top: 1rem;
}
</style>
