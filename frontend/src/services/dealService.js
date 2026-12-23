/**
 * Thin helper bridging accepted B2B deals cleanly into the Checkout flow.
 * Ensures the product's listed marketplace price is NEVER mutated.
 */

export function createCheckoutDraftFromDeal(deal) {
  if (!deal || deal.status !== 'deal_confirmed') return null;

  const quantity = Math.max(
    1,
    Number(deal.agreedQuantity || deal.currentOffer?.quantity || deal.quantity || 1)
  );
  const unitPrice = Number(deal.agreedPrice || deal.currentOffer?.unitPrice || deal.listedPrice || 0);
  const listedPrice = Number(deal.listedPrice || unitPrice);

  return {
    mode: 'negotiated',
    dealId: deal.id,
    items: [
      {
        productId: deal.productId,
        artisanId: deal.artisanId || 'meera-devi',
        artisanName: deal.artisanName || 'KalaSangam Artisan',
        productName: deal.productName,
        productImage: deal.productImage || '',
        unitLabel: 'piece',
        quantity,
        unitPrice,
        listedPrice,
        subtotal: quantity * unitPrice,
      },
    ],
  };
}
