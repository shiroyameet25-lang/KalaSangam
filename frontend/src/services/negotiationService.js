import { createCheckoutDraftFromDeal } from './dealService';

/**
 * Clean negotiation service abstraction ready for future backend APIs.
 * Enforces that marketplace listed pricing is never mutated when deals
 * are negotiated or confirmed.
 */

export const DEAL_STATUSES = {
  PENDING: 'pending',
  COUNTER_OFFER: 'counter_offer',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
  DEAL_CONFIRMED: 'deal_confirmed',
};

export function buildConfirmedDealSnapshot(deal) {
  if (!deal) return null;
  const quantity = Math.max(
    1,
    Number(deal.agreedQuantity || deal.currentOffer?.quantity || deal.quantity || 1)
  );
  const agreedUnitPrice = Number(
    deal.agreedPrice || deal.currentOffer?.unitPrice || deal.listedPrice || 0
  );
  return {
    dealId: deal.id,
    buyerId: deal.buyerId,
    artisanId: deal.artisanId,
    productId: deal.productId,
    quantity,
    listedUnitPrice: Number(deal.listedPrice || agreedUnitPrice),
    agreedUnitPrice,
    totalAmount: quantity * agreedUnitPrice,
    negotiationHistory: Array.isArray(deal.history) ? deal.history : [],
    confirmedAt: deal.updatedAt || deal.createdAt,
    status: deal.status,
  };
}

export { createCheckoutDraftFromDeal };
