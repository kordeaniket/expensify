export const formatCurrency = (n = 0) => '₹' + Number(n).toLocaleString('en-IN');
export const formatCurrencyExact = (n = 0) =>
  '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
