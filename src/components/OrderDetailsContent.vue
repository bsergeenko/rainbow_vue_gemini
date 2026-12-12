<template>
  <div class="order-details">
    <div v-if="!isAdminView && order.status === 'cancelled'" class="alert alert-info refund-notice">
      Der Gesamtbetrag von <strong>{{ formatPrice(orderTotal) }}</strong> (einschließlich Versandkosten) wird auf die ursprünglich verwendete Zahlungsmethode zurückerstattet.
    </div>

    <div class="order-meta-grid">
      <div class="meta-block">
        <h4 class="meta-heading">Bestellinformationen</h4>
        <dl class="meta-dl">
          <div>
            <dt>Bestellnummer</dt>
            <dd>{{ orderNumber }}</dd>
          </div>
          <div>
            <dt>Bestelldatum</dt>
            <dd>{{ formatDateTime(order.createdAt) }}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span class="status-badge" :class="`status-${order.status}`">
                {{ getOrderStatusLabel(order.status) }}
              </span>
            </dd>
          </div>
          <div>
            <dt>Zahlungsmethode</dt>
            <dd>{{ getPaymentMethodLabel(order.paymentMethod) }}</dd>
          </div>
          <div>
            <dt>Versandart</dt>
            <dd>{{ shippingLabel }} ({{ formatPrice(shippingCost) }})</dd>
          </div>
          <div v-if="isAdminView">
            <dt>Kontozuordnung</dt>
            <dd>
              <template v-if="order.userId">
                <span v-if="assignedUser">
                  {{ assignedUser.firstName }} {{ assignedUser.lastName }} ({{ assignedUser.email }})
                </span>
                <span v-else>Registrierter Benutzer (Konto gelöscht)</span>
              </template>
              <template v-else>Gastbestellung</template>
            </dd>
          </div>
        </dl>
      </div>

      <div class="meta-block">
        <h4 class="meta-heading">Kunden- und Lieferdaten</h4>
        <div class="customer-lines">
          <p class="customer-name">
            {{ customerData.firstName }} {{ customerData.lastName }}
          </p>
          <p v-if="customerData.email">{{ customerData.email }}</p>
          <p v-for="(line, idx) in addressLines" :key="idx">{{ line }}</p>
        </div>
      </div>
    </div>

    <div class="order-items-section">
      <h4 class="meta-heading">Bestellte Artikel</h4>
      <ul class="order-item-list">
        <li v-for="(item, idx) in enrichedItems" :key="idx" class="order-item-row">
          <div v-if="item.image" class="order-item-thumb">
            <img :src="assetUrl(item.image)" :alt="item.productName" />
          </div>
          <div class="order-item-body">
            <div class="order-item-title">{{ item.productName }}</div>
            <div class="order-item-attrs">
              <span>Farbe: <strong>{{ getColorLabel(item.color) }}</strong></span>
              <span>Größe: <strong>{{ formatSize(item.size) }}</strong></span>
              <span>Menge: <strong>{{ item.quantity }}</strong></span>
            </div>

            <div v-if="item.designId" class="order-item-custom">
              <div class="custom-badge">Dein Design</div>
              <div class="custom-attrs">
                <span v-if="item.audienceLabel">
                  Für wen?: <strong>{{ item.audienceLabel }}</strong>
                </span>
                <span class="custom-motif-inline">
                  Rückenmotiv:
                  <img
                    v-if="item.designImage"
                    :src="assetUrl(item.designImage)"
                    :alt="formatDesignLabel(item.designId)"
                    class="mini-motif"
                  />
                  <strong>{{ formatDesignLabel(item.designId) }}</strong>
                </span>
                <span>
                  Taschenwunsch:
                  <strong>{{ item.pocketRequest && item.pocketRequest.trim() ? item.pocketRequest : 'Keine Angabe' }}</strong>
                </span>
              </div>
            </div>
          </div>

          <div class="order-item-prices">
            <div class="item-unit-price">{{ formatPrice(item.unitPrice) }} / Stück</div>
            <div class="item-line-price">{{ formatPrice(item.lineTotal) }}</div>
          </div>
        </li>
      </ul>
    </div>

    <div class="order-totals">
      <div class="total-row">
        <span>Zwischensumme</span>
        <span>{{ formatPrice(subtotal) }}</span>
      </div>
      <div class="total-row">
        <span>Versandkosten ({{ shippingLabel }})</span>
        <span>{{ formatPrice(shippingCost) }}</span>
      </div>
      <div class="total-row total-row-grand">
        <span>Gesamtpreis</span>
        <span>{{ formatPrice(orderTotal) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { assetUrl } from '../api/client';
import { findProductById, findDesignById, catalogStore } from '../stores/catalog';
import {
  formatPrice,
  formatDateTime,
  getOrderStatusLabel,
  getPaymentMethodLabel,
  getColorLabel,
  formatSize,
  formatAudienceLabel,
  formatDesignLabel,
  formatAddressLines,
  getProductUnitPrice,
} from '../utils/labels';

const props = defineProps({
  order: { type: Object, required: true },
  isAdminView: { type: Boolean, default: false },
  assignedUser: { type: Object, default: null },
});

const orderNumber = computed(() => props.order.orderNumber || props.order.id || '–');

const customerData = computed(() => props.order.customer || {});

const addressLines = computed(() => {
  const c = customerData.value;
  if (c.address && typeof c.address === 'object') {
    return formatAddressLines(c.address);
  }
  return formatAddressLines({
    street: c.street,
    postalCode: c.postalCode,
    city: c.city,
    country: c.country,
  });
});

const shippingOptionObj = computed(() => {
  const id = props.order.shippingMethod || props.order.shipping?.id;
  return catalogStore.shippingOptions.find((s) => s.id === id) || null;
});

const shippingLabel = computed(() => {
  if (props.order.shippingMethodName) return props.order.shippingMethodName;
  if (props.order.shippingName) return props.order.shippingName;
  if (typeof props.order.shipping === 'object' && props.order.shipping?.name) {
    return props.order.shipping.name;
  }
  if (shippingOptionObj.value) return shippingOptionObj.value.name;
  if (props.order.shippingMethod === 'express') return 'Expressversand';
  if (props.order.shippingMethod === 'standard') return 'Standardversand';
  return props.order.shippingMethod || 'Versand';
});

const shippingCost = computed(() => {
  if (props.order.shippingCost !== undefined) return Number(props.order.shippingCost);
  if (props.order.shippingPrice !== undefined) return Number(props.order.shippingPrice);
  if (typeof props.order.shipping === 'object' && props.order.shipping?.price !== undefined) {
    return Number(props.order.shipping.price);
  }
  return shippingOptionObj.value ? Number(shippingOptionObj.value.price) : 0;
});

const enrichedItems = computed(() => {
  const items = Array.isArray(props.order.items) ? props.order.items : [];
  return items.map((item) => {
    const product = findProductById(item.productId);
    const design = item.designId ? findDesignById(item.designId) : null;
    const productImages = product?.imagesByColor?.[item.color];
    const image =
      (Array.isArray(productImages) && productImages.length > 0 && productImages[0]) ||
      design?.image ||
      '';
    const unitPrice =
      item.unitPrice !== undefined
        ? Number(item.unitPrice)
        : item.price !== undefined
          ? Number(item.price)
          : getProductUnitPrice(product, item.size);
    const quantity = Number(item.quantity) || 1;
    const lineTotal =
      item.totalPrice !== undefined
        ? Number(item.totalPrice)
        : item.lineTotal !== undefined
          ? Number(item.lineTotal)
          : unitPrice * quantity;

    const category = item.category || product?.category;
    const subcategory = item.subcategory || product?.subcategory;

    return {
      ...item,
      productName: item.productName || item.name || product?.name || 'Produkt',
      image,
      designImage: design?.image || '',
      audienceLabel: category ? formatAudienceLabel(category, subcategory) : '',
      unitPrice,
      quantity,
      lineTotal,
    };
  });
});

const subtotal = computed(() => {
  if (props.order.subtotal !== undefined) return Number(props.order.subtotal);
  return enrichedItems.value.reduce((sum, item) => sum + item.lineTotal, 0);
});

const orderTotal = computed(() => {
  if (props.order.totalPrice !== undefined) return Number(props.order.totalPrice);
  if (props.order.total !== undefined) return Number(props.order.total);
  return subtotal.value + shippingCost.value;
});
</script>

<style scoped>
.order-details {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.refund-notice {
  margin: 0;
}

.order-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.meta-block {
  background-color: var(--bg-page);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  padding: 1.1rem 1.2rem;
}

.meta-heading {
  margin: 0 0 0.85rem;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--ink-primary);
}

.meta-dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.meta-dl > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.92rem;
}

.meta-dl dt {
  color: var(--ink-secondary);
}

.meta-dl dd {
  margin: 0;
  font-weight: 600;
  text-align: right;
}

.customer-lines p {
  margin: 0 0 0.25rem;
  font-size: 0.94rem;
  color: var(--ink-secondary);
}

.customer-name {
  font-weight: 700;
  color: var(--ink-primary) !important;
}

.order-item-list {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  background-color: var(--bg-surface);
}

.order-item-row {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
}

.order-item-row + .order-item-row {
  border-top: 1px solid var(--border-light);
}

.order-item-thumb {
  width: 64px;
  height: 84px;
  border-radius: var(--radius-sm);
  background-color: var(--bg-subtle);
  flex-shrink: 0;
  overflow: hidden;
}

.order-item-thumb img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.order-item-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.order-item-title {
  font-weight: 700;
  font-size: 0.98rem;
}

.order-item-attrs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1rem;
  font-size: 0.88rem;
  color: var(--ink-secondary);
}

.order-item-custom {
  margin-top: 0.35rem;
  padding: 0.65rem 0.8rem;
  border-radius: var(--radius-sm);
  background-color: var(--bg-page);
  border: 1px solid var(--border-light);
}

.custom-badge {
  display: inline-block;
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--accent);
  margin-bottom: 0.3rem;
}

.custom-attrs {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  font-size: 0.87rem;
  color: var(--ink-secondary);
}

.custom-motif-inline {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.mini-motif {
  width: 30px;
  height: 38px;
  object-fit: contain;
  border-radius: 4px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-light);
}

.order-item-prices {
  text-align: right;
  white-space: nowrap;
}

.item-unit-price {
  font-size: 0.84rem;
  color: var(--ink-secondary);
}

.item-line-price {
  font-weight: 700;
  font-size: 1rem;
  margin-top: 0.2rem;
}

.order-totals {
  border-top: 1px solid var(--border-light);
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  max-width: 360px;
  margin-left: auto;
  width: 100%;
}

.total-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.95rem;
  color: var(--ink-secondary);
}

.total-row-grand {
  margin-top: 0.3rem;
  padding-top: 0.55rem;
  border-top: 1.5px solid var(--border-strong);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--ink-primary);
}

@media (max-width: 720px) {
  .order-meta-grid {
    grid-template-columns: 1fr;
  }

  .order-item-row {
    flex-wrap: wrap;
  }

  .order-item-prices {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    border-top: 1px dashed var(--border-light);
    padding-top: 0.5rem;
  }
}
</style>
