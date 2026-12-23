import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';

function formatLabel(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function mapOfferToDeal(row) {
  const messages = [...(row.offer_messages || [])].sort(
    (a, b) => new Date(a.created_at) - new Date(b.created_at)
  );
  const actionLabels = {
    offer_sent: 'Offer sent',
    counter_offer: 'Counter offer',
    accepted: 'Accepted',
    deal_confirmed: 'Deal Confirmed',
    rejected: 'Rejected',
    message: 'Message',
  };
  const artisanMeta = row.artisan || null;
  const productMeta = row.product || null;

  return {
    id: row.id,
    productDbId: row.product_id,
    productSlug: productMeta?.slug || row.product_id,
    productId: productMeta?.slug || row.product_id,
    productName: row.product_name,
    productImage: row.product_image || '',
    category: row.category_name || '',
    buyerId: row.buyer_id,
    buyerName: row.buyer_name,
    artisanDbId: row.artisan_id,
    artisanSlug: artisanMeta?.slug || row.artisan_id,
    artisanId: artisanMeta?.slug || row.artisan_id,
    sellerUserId: row.seller_user_id,
    artisanName:
      artisanMeta?.display_name ||
      artisanMeta?.business_name ||
      (row.current_sender_role === 'artisan' ? row.current_sender_name : 'KalaSangam Artisan'),
    quantity: Number(row.quantity) || 1,
    listedPrice: Number(row.listed_price) || 0,
    currentOffer: {
      senderRole: row.current_sender_role,
      senderName: row.current_sender_name || '',
      unitPrice: Number(row.current_unit_price) || 0,
      quantity: Number(row.quantity) || 1,
      total: Number(row.current_total) || 0,
      message: row.last_message || '',
    },
    status: row.status,
    rejectReason: row.reject_reason || '',
    agreedPrice: row.agreed_price ? Number(row.agreed_price) : null,
    agreedQuantity: row.agreed_quantity ? Number(row.agreed_quantity) : null,
    agreedTotal: row.agreed_total ? Number(row.agreed_total) : null,
    confirmedAt: row.confirmed_at ? formatLabel(row.confirmed_at) : null,
    createdAt: formatLabel(row.created_at),
    updatedAt: formatLabel(row.updated_at),
    history: messages.map((m) => ({
      id: m.id,
      senderRole: m.sender_role,
      senderName: m.sender_name,
      unitPrice: m.unit_price ? Number(m.unit_price) : Number(row.current_unit_price),
      quantity: m.quantity ? Number(m.quantity) : Number(row.quantity),
      total: m.total ? Number(m.total) : Number(row.current_total),
      message: m.message || '',
      timestamp: formatLabel(m.created_at),
      action: actionLabels[m.action] || m.action,
    })),
  };
}

function mapRfq(row) {
  return {
    id: row.id,
    buyerId: row.buyer_id,
    buyerName: row.buyer_name,
    title: row.title,
    category: row.category_name || '',
    quantity: Number(row.quantity) || 1,
    targetPrice: row.target_price ? Number(row.target_price) : 0,
    location: row.location || '',
    requiredBy: row.required_by || '',
    notes: row.notes || '',
    status: row.status,
    createdAt: row.created_at
      ? new Date(row.created_at).toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '',
  };
}

const DealsContext = createContext(null);

export function DealsProvider({ children }) {
  const { session, user } = useAuth();
  const { products, categories } = useCatalog();

  const [deals, setDeals] = useState([]);
  const [rfqs, setRfqs] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const loadAll = useCallback(async (uid) => {
    if (!isSupabaseConfigured || !supabase || !uid) {
      setDeals([]);
      setRfqs([]);
      setNotifications([]);
      return;
    }

    const [{ data: offerRows }, { data: rfqRows }, { data: notifRows }] = await Promise.all([
      supabase
        .from('offers')
        .select(`
          *,
          artisan:artisan_profiles!offers_artisan_id_fkey (id, slug, display_name, business_name),
          product:products!offers_product_id_fkey (id, slug),
          offer_messages (*)
        `)
        .order('updated_at', { ascending: false }),
      supabase
        .from('buyer_requirements')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('notifications')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(30),
    ]);

    setDeals((offerRows || []).map(mapOfferToDeal));
    setRfqs((rfqRows || []).map(mapRfq));
    setNotifications(
      (notifRows || []).map((n) => ({
        id: n.id,
        role: n.role_scope,
        title: n.title || '',
        message: n.message,
        isRead: Boolean(n.is_read),
        time: formatLabel(n.created_at),
      }))
    );
  }, []);

  useEffect(() => {
    loadAll(session?.user?.id || null);
  }, [loadAll, session?.user?.id]);

  const createOffer = useCallback(
    async ({ product, buyer, quantity, unitPrice, message }) => {
      if (!supabase || !session?.user || !product) return null;
      const qty = Math.max(1, Number(quantity) || 1);
      const price = Math.max(1, Number(unitPrice) || 1);
      const total = qty * price;
      const matched = products.find(
        (p) => p.dbId === product.dbId || p.slug === product.slug || p.id === product.id
      );
      const buyerName = buyer?.name || user?.name || 'KalaSangam Buyer';

      const { data: offer, error } = await supabase
        .from('offers')
        .insert({
          product_id: matched?.dbId || product.dbId || null,
          product_name: product.name,
          product_image: product.image || '',
          category_name: product.homeCategory || product.category || '',
          buyer_id: session.user.id,
          buyer_name: buyerName,
          artisan_id: matched?.artisanDbId || null,
          seller_user_id: matched?.sellerUserId || null,
          listed_price: Number(product.price) || price,
          quantity: qty,
          buyer_target_price: price,
          current_sender_role: 'buyer',
          current_sender_name: buyerName,
          current_unit_price: price,
          current_total: total,
          last_message: (message || '').trim(),
          status: 'pending',
        })
        .select('*')
        .single();

      if (error || !offer) {
        console.error('[DealsContext] createOffer failed:', error?.message);
        return null;
      }

      await supabase.from('offer_messages').insert({
        offer_id: offer.id,
        sender_user_id: session.user.id,
        sender_role: 'buyer',
        sender_name: buyerName,
        action: 'offer_sent',
        unit_price: price,
        quantity: qty,
        total,
        message: (message || '').trim(),
      });

      await loadAll(session.user.id);
      return mapOfferToDeal({ ...offer, offer_messages: [] });
    },
    [loadAll, products, session?.user, user?.name]
  );

  const counterOffer = useCallback(
    async (dealId, { senderRole, senderName, quantity, unitPrice, message }) => {
      if (!supabase || !session?.user) return;
      const qty = Math.max(1, Number(quantity) || 1);
      const price = Math.max(1, Number(unitPrice) || 1);
      const total = qty * price;
      const name = senderName || user?.name || (senderRole === 'artisan' ? 'Artisan' : 'Buyer');

      const updateFields = {
        quantity: qty,
        current_sender_role: senderRole,
        current_sender_name: name,
        current_unit_price: price,
        current_total: total,
        last_message: (message || '').trim(),
        status: 'counter_offer',
      };
      if (senderRole === 'artisan') updateFields.seller_counter_price = price;
      else updateFields.buyer_target_price = price;

      const { error } = await supabase.from('offers').update(updateFields).eq('id', dealId);
      if (error) {
        console.error('[DealsContext] counterOffer failed:', error.message);
        return;
      }

      await supabase.from('offer_messages').insert({
        offer_id: dealId,
        sender_user_id: session.user.id,
        sender_role: senderRole,
        sender_name: name,
        action: 'counter_offer',
        unit_price: price,
        quantity: qty,
        total,
        message: (message || '').trim(),
      });

      await loadAll(session.user.id);
    },
    [loadAll, session?.user, user?.name]
  );

  const acceptDeal = useCallback(
    async (dealId, { actorRole, actorName }) => {
      if (!supabase || !session?.user) return;
      const deal = deals.find((d) => d.id === dealId);
      if (!deal) return;

      const name = actorName || user?.name || (actorRole === 'artisan' ? 'Artisan' : 'Buyer');
      const { error } = await supabase
        .from('offers')
        .update({
          status: 'deal_confirmed',
          confirmed_at: new Date().toISOString(),
          agreed_price: deal.currentOffer.unitPrice,
          agreed_quantity: deal.currentOffer.quantity,
          agreed_total: deal.currentOffer.total,
        })
        .eq('id', dealId);

      if (error) {
        console.error('[DealsContext] acceptDeal failed:', error.message);
        return;
      }

      await supabase.from('offer_messages').insert({
        offer_id: dealId,
        sender_user_id: session.user.id,
        sender_role: actorRole,
        sender_name: name,
        action: 'deal_confirmed',
        unit_price: deal.currentOffer.unitPrice,
        quantity: deal.currentOffer.quantity,
        total: deal.currentOffer.total,
        message: `${actorRole === 'artisan' ? 'Artisan' : 'Buyer'} accepted the deal.`,
      });

      await loadAll(session.user.id);
    },
    [deals, loadAll, session?.user, user?.name]
  );

  const rejectDeal = useCallback(
    async (dealId, { actorRole, actorName, reason }) => {
      if (!supabase || !session?.user) return;
      const deal = deals.find((d) => d.id === dealId);
      const name = actorName || user?.name || (actorRole === 'artisan' ? 'Artisan' : 'Buyer');

      const { error } = await supabase
        .from('offers')
        .update({
          status: 'rejected',
          reject_reason: reason || '',
        })
        .eq('id', dealId);

      if (error) {
        console.error('[DealsContext] rejectDeal failed:', error.message);
        return;
      }

      await supabase.from('offer_messages').insert({
        offer_id: dealId,
        sender_user_id: session.user.id,
        sender_role: actorRole,
        sender_name: name,
        action: 'rejected',
        unit_price: deal?.currentOffer?.unitPrice || null,
        quantity: deal?.currentOffer?.quantity || null,
        total: deal?.currentOffer?.total || null,
        message: reason ? `Rejected: ${reason}` : 'Offer rejected.',
      });

      await loadAll(session.user.id);
    },
    [deals, loadAll, session?.user, user?.name]
  );

  const addRfq = useCallback(
    async (rfq) => {
      if (!supabase || !session?.user) return null;
      const cat = categories.find(
        (c) => c.name === rfq.category || c.shortName === rfq.category || c.slug === rfq.category
      );
      const { data, error } = await supabase
        .from('buyer_requirements')
        .insert({
          buyer_id: session.user.id,
          buyer_name: rfq.buyerName || user?.name || 'KalaSangam Buyer',
          title: rfq.title,
          category_id: cat?.dbId || null,
          category_name: cat?.name || rfq.category || '',
          quantity: Math.max(1, Number(rfq.quantity) || 1),
          target_price: Number(rfq.targetPrice) || null,
          location: rfq.location || null,
          required_by: rfq.requiredBy ? rfq.requiredBy : null,
          notes: rfq.notes || '',
          status: 'open',
        })
        .select('*')
        .single();

      if (error) {
        console.error('[DealsContext] addRfq failed:', error.message);
        return null;
      }
      await loadAll(session.user.id);
      return mapRfq(data);
    },
    [categories, loadAll, session?.user, user?.name]
  );

  const markNotificationRead = useCallback(
    async (notifId) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n))
      );
      if (supabase && session?.user && notifId) {
        await supabase.from('notifications').update({ is_read: true }).eq('id', notifId);
      }
    },
    [session?.user]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (supabase && session?.user) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', session.user.id)
        .eq('is_read', false);
    }
  }, [session?.user]);

  const value = useMemo(
    () => ({
      deals,
      rfqs,
      cartItems: [],
      notifications,
      createOffer,
      counterOffer,
      acceptDeal,
      rejectDeal,
      addRfq,
      markNotificationRead,
      markAllNotificationsRead,
      refreshDeals: () => session?.user && loadAll(session.user.id),
      addToCart: () => {},
    }),
    [
      deals,
      rfqs,
      notifications,
      createOffer,
      counterOffer,
      acceptDeal,
      rejectDeal,
      addRfq,
      markNotificationRead,
      markAllNotificationsRead,
      loadAll,
      session?.user,
    ]
  );

  return <DealsContext.Provider value={value}>{children}</DealsContext.Provider>;
}

export function useDeals() {
  const ctx = useContext(DealsContext);
  if (!ctx) {
    throw new Error('useDeals must be used inside a DealsProvider');
  }
  return ctx;
}
