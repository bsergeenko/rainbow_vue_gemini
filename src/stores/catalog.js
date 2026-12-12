import { reactive } from 'vue';
import { api } from '../api/client';

export const catalogStore = reactive({
  products: [],
  productsLoaded: false,
  productsLoading: false,
  productsError: '',

  designs: { adult: [], kids: [] },
  designsLoaded: false,
  designsLoading: false,
  designsError: '',

  customColors: [],
  customColorsLoaded: false,
  customColorsLoading: false,
  customColorsError: '',

  shippingOptions: [],
  shippingOptionsLoaded: false,
  shippingOptionsLoading: false,
  shippingOptionsError: '',
});

export async function loadProducts(force = false) {
  if (catalogStore.productsLoaded && !force) return catalogStore.products;
  catalogStore.productsLoading = true;
  catalogStore.productsError = '';
  try {
    const data = await api.getProducts();
    catalogStore.products = Array.isArray(data) ? data : [];
    catalogStore.productsLoaded = true;
    return catalogStore.products;
  } catch (err) {
    catalogStore.productsError = err.message || 'Produkte konnten nicht geladen werden.';
    throw err;
  } finally {
    catalogStore.productsLoading = false;
  }
}

export async function loadDesigns(force = false) {
  if (catalogStore.designsLoaded && !force) return catalogStore.designs;
  catalogStore.designsLoading = true;
  catalogStore.designsError = '';
  try {
    const data = await api.getDesigns();
    catalogStore.designs = {
      adult: Array.isArray(data?.adult) ? data.adult : [],
      kids: Array.isArray(data?.kids) ? data.kids : [],
    };
    catalogStore.designsLoaded = true;
    return catalogStore.designs;
  } catch (err) {
    catalogStore.designsError = err.message || 'Motive konnten nicht geladen werden.';
    throw err;
  } finally {
    catalogStore.designsLoading = false;
  }
}

export async function loadCustomColors(force = false) {
  if (catalogStore.customColorsLoaded && !force) return catalogStore.customColors;
  catalogStore.customColorsLoading = true;
  catalogStore.customColorsError = '';
  try {
    const data = await api.getCustomColors();
    catalogStore.customColors = Array.isArray(data) ? data : [];
    catalogStore.customColorsLoaded = true;
    return catalogStore.customColors;
  } catch (err) {
    catalogStore.customColorsError = err.message || 'Farben konnten nicht geladen werden.';
    throw err;
  } finally {
    catalogStore.customColorsLoading = false;
  }
}

export async function loadShippingOptions(force = false) {
  if (catalogStore.shippingOptionsLoaded && !force) return catalogStore.shippingOptions;
  catalogStore.shippingOptionsLoading = true;
  catalogStore.shippingOptionsError = '';
  try {
    const data = await api.getShippingOptions();
    catalogStore.shippingOptions = Array.isArray(data) ? data : [];
    catalogStore.shippingOptionsLoaded = true;
    return catalogStore.shippingOptions;
  } catch (err) {
    catalogStore.shippingOptionsError =
      err.message || 'Versandarten konnten nicht geladen werden.';
    throw err;
  } finally {
    catalogStore.shippingOptionsLoading = false;
  }
}

export function findProductById(productId) {
  return catalogStore.products.find((p) => p.id === productId) || null;
}

export function findDesignById(designId) {
  if (!designId) return null;
  const all = [...catalogStore.designs.adult, ...catalogStore.designs.kids];
  return all.find((d) => d.id === designId) || null;
}
