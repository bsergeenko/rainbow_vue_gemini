export const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/rainbow.georgiandesign?stkn=dGE4M3drcmIxYndu',
  facebook: 'https://www.facebook.com/rainbow.georgiandesign',
};

export const CATEGORY_LABELS = {
  women: 'Damen',
  men: 'Herren',
  kids: 'Kinder',
  dogs: 'Hunde',
};

export const AUDIENCE_LABELS = {
  women: 'Damen',
  men: 'Herren',
  kids: 'Kinder',
  dogs: 'Hund',
};

export const SUBCATEGORY_LABELS = {
  girls: 'Mädchen',
  boys: 'Jungen',
};

export const COLOR_LABELS = {
  black: 'Schwarz',
  red: 'Rot',
  blue: 'Blau',
  aquablue: 'Aquablau',
  turquoise: 'Türkis',
  pink: 'Rosa',
  yellow: 'Gelb',
  plum: 'Pflaume',
  green: 'Grün',
  grey: 'Grau',
  magenta: 'Magenta',
  beige: 'Beige',
  brown: 'Braun',
  orange: 'Orange',
  silver: 'Silber',
};

export const COLOR_SWATCHES = {
  black: '#1f1f24',
  red: '#c82829',
  blue: '#2255a4',
  aquablue: '#38a7c7',
  turquoise: '#229e96',
  pink: '#ea8db0',
  yellow: '#ebc134',
  plum: '#6c2d5e',
  green: '#2f854e',
  grey: '#838791',
  magenta: '#c92379',
  beige: '#d8c7aa',
  brown: '#7a4d2f',
  orange: '#e07229',
  silver: '#bfc5cc',
};

export const KIDS_SIZE_LABELS = {
  '2-3': '2–3 Jahre',
  '4-7': '4–7 Jahre',
  '8-12': '8–12 Jahre',
};

export const ORDER_STATUS_LABELS = {
  new: 'Bestätigt',
  processing: 'In Bearbeitung',
  shipped: 'Versendet',
  delivered: 'Zugestellt',
  cancelled: 'Storniert',
};

export const ADMIN_EDITABLE_STATUSES = [
  { value: 'new', label: 'Bestätigt' },
  { value: 'processing', label: 'In Bearbeitung' },
  { value: 'shipped', label: 'Versendet' },
  { value: 'delivered', label: 'Zugestellt' },
];

export const ROLE_LABELS = {
  user: 'Benutzer',
  admin: 'Administrator',
  main_admin: 'Hauptadministrator',
};

export const PAYMENT_METHOD_LABELS = {
  card: 'Kartenzahlung',
};

const eurFormatter = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
});

export function formatPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '0,00 €';
  return eurFormatter.format(num);
}

export function getCategoryLabel(category) {
  return CATEGORY_LABELS[category] || category || '';
}

export function getSubcategoryLabel(subcategory) {
  return SUBCATEGORY_LABELS[subcategory] || subcategory || '';
}

export function getColorLabel(color) {
  return COLOR_LABELS[color] || color || '';
}

export function getColorSwatch(color) {
  return COLOR_SWATCHES[color] || '#cccccc';
}

export function formatSize(size) {
  return KIDS_SIZE_LABELS[size] || size || '';
}

export function getOrderStatusLabel(status) {
  return ORDER_STATUS_LABELS[status] || status || '';
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role || '';
}

export function getPaymentMethodLabel(method) {
  return PAYMENT_METHOD_LABELS[method] || method || 'Kartenzahlung';
}

export function formatAudienceLabel(category, subcategory) {
  const base = AUDIENCE_LABELS[category] || CATEGORY_LABELS[category] || '';
  if (category === 'kids' && subcategory) {
    return `${base} (${getSubcategoryLabel(subcategory)})`;
  }
  return base;
}

export function formatDesignLabel(designId) {
  if (!designId) return '';
  const adultMatch = /^adult-design-(\d+)$/i.exec(designId);
  if (adultMatch) {
    return `Erwachsenenmotiv ${Number(adultMatch[1])}`;
  }
  const kidsMatch = /^kids-design-(\d+)$/i.exec(designId);
  if (kidsMatch) {
    return `Kindermotiv ${Number(kidsMatch[1])}`;
  }
  return designId;
}

export function getAvailableColors(product) {
  if (!product || !product.imagesByColor) return [];
  const imagesByColor = product.imagesByColor;
  const ordered = Array.isArray(product.colors)
    ? product.colors.filter((c) => Array.isArray(imagesByColor[c]) && imagesByColor[c].length > 0)
    : [];
  const extras = Object.keys(imagesByColor).filter(
    (c) => !ordered.includes(c) && Array.isArray(imagesByColor[c]) && imagesByColor[c].length > 0
  );
  return [...ordered, ...extras];
}

export function getProductMinPrice(product) {
  if (!product) return 0;
  if (product.pricesBySize && typeof product.pricesBySize === 'object') {
    const vals = Object.values(product.pricesBySize)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    if (vals.length > 0) return Math.min(...vals);
  }
  return Number(product.price) || 0;
}

export function getProductUnitPrice(product, size) {
  if (!product) return 0;
  if (product.pricesBySize && size && product.pricesBySize[size] !== undefined) {
    return Number(product.pricesBySize[size]);
  }
  if (product.pricesBySize) {
    return getProductMinPrice(product);
  }
  return Number(product.price) || 0;
}

export function formatProductListPrice(product) {
  if (!product) return '';
  if (product.pricesBySize && Object.keys(product.pricesBySize).length > 0) {
    return `ab ${formatPrice(getProductMinPrice(product))}`;
  }
  return formatPrice(product.price);
}

export function formatDate(value) {
  if (!value) return '–';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  if (!value) return '–';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function hasAddressContent(address) {
  if (!address || typeof address !== 'object') return false;
  return Boolean(
    (address.street && address.street.trim()) ||
      (address.postalCode && address.postalCode.trim()) ||
      (address.city && address.city.trim()) ||
      (address.country && address.country.trim())
  );
}

export function formatAddressLines(address) {
  if (!address || typeof address !== 'object') return [];
  const lines = [];
  if (address.street && address.street.trim()) {
    lines.push(address.street.trim());
  }
  const cityLine = [address.postalCode?.trim(), address.city?.trim()].filter(Boolean).join(' ');
  if (cityLine) {
    lines.push(cityLine);
  }
  if (address.country && address.country.trim()) {
    lines.push(address.country.trim());
  }
  return lines;
}
