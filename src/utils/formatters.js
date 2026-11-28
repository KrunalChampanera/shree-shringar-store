export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount || 0);
}

export function getDiscountPercent(price, compareAtPrice) {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function getStatusBadgeClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'pending' || s === 'new') return 'status-chip status-pending';
  if (s === 'crafting' || s === 'quoted') return 'status-chip status-crafting';
  if (s === 'packed') return 'status-chip status-packed';
  if (s === 'shipped') return 'status-chip status-shipped';
  if (s === 'delivered' || s === 'completed') return 'status-chip status-delivered';
  if (s === 'cancelled') return 'status-chip status-cancelled';
  return 'status-chip status-pending';
}
