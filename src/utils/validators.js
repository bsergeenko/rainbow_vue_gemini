export function isValidEmail(value) {
  if (!value || typeof value !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidCardNumber(value) {
  if (!value || typeof value !== 'string') return false;
  const digits = value.replace(/\s+/g, '');
  return /^\d{16}$/.test(digits);
}

export function isValidExpiry(value) {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(trimmed);
  return Boolean(match);
}

export function isValidCvc(value) {
  if (!value || typeof value !== 'string') return false;
  return /^\d{3}$/.test(value.trim());
}

export function isRequired(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim().length > 0;
}
