// Utility functions

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount) {
  if (typeof amount !== 'number') return amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}
