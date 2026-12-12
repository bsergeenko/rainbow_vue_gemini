<template>
  <NotFoundView v-if="!isValidCategory" />

  <section v-else class="page-section">
    <div class="container">
      <div class="page-header category-header">
        <div>
          <h1 class="page-title">{{ categoryLabel }}</h1>
          <p class="page-subtitle">
            Entdecke unsere handgefertigten Regenmäntel für {{ categoryLabel }}.
          </p>
        </div>

        <!-- Kinder-Filter (4.2) -->
        <div
          v-if="category === 'kids'"
          class="chip-group"
          role="group"
          aria-label="Kinderprodukte filtern"
        >
          <button
            v-for="option in kidsFilters"
            :key="option.value"
            type="button"
            class="chip"
            :class="{ 'is-selected': kidsFilter === option.value }"
            :aria-pressed="String(kidsFilter === option.value)"
            @click="kidsFilter = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <LoadingState v-if="catalogStore.productsLoading" text="Produkte werden geladen …" />

      <ErrorState
        v-else-if="catalogStore.productsError"
        :message="catalogStore.productsError"
        @retry="loadProducts(true)"
      />

      <div v-else-if="productCards.length === 0" class="empty-state">
        <p>In dieser Kategorie sind derzeit keine Produkte verfügbar.</p>
      </div>

      <div v-else class="product-grid">
        <ProductCard
          v-for="card in productCards"
          :key="`${card.product.id}-${card.color}`"
          :product="card.product"
          :color="card.color"
          :image="card.image"
        />
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { catalogStore, loadProducts } from '../stores/catalog';
import { getCategoryLabel, getAvailableColors } from '../utils/labels';
import ProductCard from '../components/ProductCard.vue';
import LoadingState from '../components/LoadingState.vue';
import ErrorState from '../components/ErrorState.vue';
import NotFoundView from './NotFoundView.vue';

const VALID_CATEGORIES = ['women', 'men', 'kids', 'dogs'];

const route = useRoute();
const kidsFilter = ref('all');

const kidsFilters = [
  { value: 'all', label: 'Alle' },
  { value: 'girls', label: 'Mädchen' },
  { value: 'boys', label: 'Jungen' },
];

const category = computed(() => String(route.params.category || ''));
const isValidCategory = computed(() => VALID_CATEGORIES.includes(category.value));
const categoryLabel = computed(() => getCategoryLabel(category.value));

watch(category, () => {
  kidsFilter.value = 'all';
});

const productCards = computed(() => {
  if (!isValidCategory.value) return [];

  const filteredProducts = catalogStore.products.filter((product) => {
    if (product.category !== category.value) return false;
    if (category.value === 'kids' && kidsFilter.value !== 'all') {
      return product.subcategory === kidsFilter.value;
    }
    return true;
  });

  const cards = [];
  for (const product of filteredProducts) {
    const colorsWithImages = getAvailableColors(product);
    for (const color of colorsWithImages) {
      cards.push({
        product,
        color,
        image: product.imagesByColor[color][0],
      });
    }
  }
  return cards;
});

onMounted(() => {
  loadProducts().catch(() => {});
});
</script>

<style scoped>
.category-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
}
</style>
