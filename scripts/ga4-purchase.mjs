// Offline adapter only. No imports from the storefront and no payment or network calls.
// Future server integration: verify payment and consent, deduplicate transaction IDs
// persistently, and supply a trusted catalog of public product codes.
export function purchase(order, catalog) {
  if (order?.payment !== 'confirmed' || order.analyticsConsent !== true ||
      order.excluded !== false || !/^kk_[a-f0-9]{32}$/.test(order.transactionId) ||
      typeof order.transactionId !== 'string' || order.currency !== 'EUR' ||
      !Array.isArray(order.lines) || !order.lines.length || order.lines.length > 200) return null;
  let cents = 0;
  const items = [];
  for (const line of order.lines) {
    if (!line || typeof line.sku !== 'string' || !catalog.has(line.sku) ||
        !Number.isSafeInteger(line.quantity) || line.quantity < 1 ||
        !Number.isSafeInteger(line.unitCents) || line.unitCents < 0) return null;
    cents += line.quantity * line.unitCents;
    items.push({item_id:line.sku,quantity:line.quantity,price:line.unitCents/100});
  }
  if (!Number.isSafeInteger(cents) || cents !== order.netCents || cents <= 0) return null;
  return {name:'purchase',params:{transaction_id:order.transactionId,currency:'EUR',value:cents/100,items}};
}
