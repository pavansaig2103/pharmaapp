export const CATEGORIES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Medical Device'];
export const STOCK_STATUSES = ['critical', 'low', 'healthy'];
export const EXPIRY_STATUSES = ['expired', 'critical', 'warning', 'moderate', 'safe'];

export function daysUntil(date) {
  return Math.ceil((new Date(`${date}T23:59:59`) - new Date()) / 86400000);
}

export function stockStatus(quantity, minimumStockLevel) {
  if (Number(quantity) <= 5) return 'critical';
  if (Number(quantity) <= Number(minimumStockLevel)) return 'low';
  return 'healthy';
}

export function expiryStatus(expiryDate) {
  const days = daysUntil(expiryDate);
  if (days < 0) return 'expired';
  if (days <= 30) return 'critical';
  if (days <= 60) return 'warning';
  if (days <= 90) return 'moderate';
  return 'safe';
}

export function inventoryValue(quantity, unitPrice) {
  return Number(quantity || 0) * Number(unitPrice || 0);
}

export function suggestedReorder(quantity, minimumStockLevel) {
  return Math.max(Number(minimumStockLevel || 0) * 2 - Number(quantity || 0), 0);
}

export function recommendedAction(item) {
  const days = daysUntil(item.expiryDate);
  if (item.expiryStatus === 'expired' || days < 0) return 'Remove from sale and mark for disposal/return.';
  if (days <= 30) return 'Prioritise sale or initiate supplier return.';
  if (days <= 60) return 'Monitor closely and reduce reorder priority.';
  if (Number(item.quantity) <= 5) return 'Critical stock level. Reorder immediately.';
  if (Number(item.quantity) <= Number(item.minimumStockLevel)) return 'Low stock. Create purchase order.';
  return 'Stock is healthy.';
}

export function money(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0));
}

export function label(value = '') {
  return String(value).charAt(0).toUpperCase() + String(value).slice(1);
}
