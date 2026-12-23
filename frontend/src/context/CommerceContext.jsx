import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { useCatalog } from './CatalogContext';
import {
  getApplicableTier,
  getAvailableStock,
  getProductPricing,
} from '../services/productService';
import { resolveProductImage } from '../utils/productImages';
import { createCheckoutDraftFromDeal } from '../services/dealService';
import { ToastHost } from '../components/common/ToastHost';
import { useLanguage } from '../hooks/useLanguage';

async function mapDbOrderToUi(row) {
  if (!row) return null;
  const items = await Promise.all((row.order_items || []).map(async (oi) => ({
    id: oi.id,
    productId: oi.product_id,
    artisanId: oi.artisan_id,
    sellerUserId: oi.seller_user_id,
    productName: oi.product_name,
    productImage: (await resolveProductImage(oi.product_image)) || '',
    quantity: Number(oi.quantity) || 1,
    listedPrice: Number(oi.listed_price) || 0,
    unitPrice: Number(oi.agreed_unit_price) || 0,
    subtotal: Number(oi.subtotal) || 0,
  })));
  const first = items[0];
  const orderType =
    row.purchase_type === 'negotiated'
      ? 'NEGOTIATED_PURCHASE'
      : row.purchase_type === 'bulk'
        ? 'BULK_ORDER'
        : 'DIRECT_PURCHASE';

  return {
    id: row.order_number || row.id,
    orderId: row.order_number || row.id,
    dbId: row.id,
    buyerId: row.buyer_id,
    buyerName: row.buyer_name,
    buyerEmail: row.buyer_email || '',
    buyerPhone: row.buyer_phone || '',
    artisanId: first?.artisanId || null,
    productId: first?.productId || null,
    purchaseType: row.purchase_type,
    orderType,
    dealId: row.offer_id || null,
    items,
    quantity: items.reduce((s, i) => s + i.quantity, 0),
    unitPrice: first?.unitPrice || 0,
    subtotal: Number(row.subtotal) || 0,
    total: Number(row.total_amount) || 0,
    totalAmount: Number(row.total_amount) || 0,
    paymentStatus: row.payment_status || 'pending',
    deliveryAddress: row.shipping_address || {},
    status: row.order_status || 'Order Placed',
    statusHistory: Array.isArray(row.status_history) ? row.status_history : [],
    createdAt: row.created_at
      ? new Date(row.created_at).toLocaleString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '',
    updatedAt: row.updated_at || row.created_at,
  };
}

const CommerceContext = createContext(null);

export function CommerceProvider({ children }) {
  const { t } = useLanguage();
  const { session, user, openRoleModal } = useAuth();
  const { products, refreshCatalog } = useCatalog();

  const [cartId, setCartId] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [checkoutDraft, setCheckoutDraft] = useState(null);
  const [notifyList, setNotifyList] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loadingCommerce, setLoadingCommerce] = useState(false);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  // Derive stockMap directly from live Supabase products
  const stockMap = useMemo(() => {
    const map = {};
    for (const p of products) {
      map[p.id] = p.stock;
      if (p.dbId) map[p.dbId] = p.stock;
    }
    return map;
  }, [products]);

  const loadCart = useCallback(async (uid) => {
    if (!isSupabaseConfigured || !supabase || !uid) {
      setCartId(null);
      setCartItems([]);
      return;
    }
    let { data: cart } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', uid)
      .maybeSingle();

    if (!cart) {
      const { data: created } = await supabase
        .from('carts')
        .insert({ user_id: uid })
        .select('id')
        .single();
      cart = created;
    }

    if (!cart?.id) return;
    setCartId(cart.id);

    const { data: items, error } = await supabase
      .from('cart_items')
      .select(`
        id, quantity, listed_price_snapshot, product_id, created_at,
        product:products (
          id, slug, name, price, moq, stock, unit_label, artisan_id,
          category:categories!products_category_id_fkey (name, short_name),
          artisan:artisan_profiles!products_artisan_id_fkey (slug, display_name),
          product_images (image_url, storage_path, is_primary, sort_order)
        )
      `)
      .eq('cart_id', cart.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[CommerceContext] loadCart failed:', error.message);
      return;
    }

    setCartItems(
      await Promise.all((items || []).map(async (row) => {
        const p = row.product;
        const sortedImages = [...(p?.product_images || [])].sort(
          (a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.sort_order ?? 0) - (b.sort_order ?? 0)
        );
        let primaryImg = '';
        for (const image of sortedImages) {
          primaryImg = (await resolveProductImage({
            url: image.image_url,
            storagePath: image.storage_path,
          })) || '';
          if (primaryImg) break;
        }
        return {
          cartItemId: row.id,
          productDbId: row.product_id,
          productId: p?.slug || row.product_id,
          artisanId: p?.artisan?.slug || p?.artisan_id || '',
          artisanName: p?.artisan?.display_name || 'KalaSangam Artisan',
          productName: p?.name || 'Handcrafted Product',
          productImage: primaryImg,
          category: p?.category?.short_name || p?.category?.name || '',
          listedPrice: Number(p?.price ?? row.listed_price_snapshot ?? 0),
          unitLabel: p?.unit_label || 'piece',
          moq: Number(p?.moq) || 1,
          quantity: Number(row.quantity) || 1,
          addedAt: row.created_at,
        };
      }))
    );
  }, []);

  const loadOrders = useCallback(async (uid) => {
    if (!isSupabaseConfigured || !supabase || !uid) {
      setOrders([]);
      return;
    }
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items (*)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[CommerceContext] loadOrders failed:', error.message);
      return;
    }
    setOrders(await Promise.all((data || []).map(mapDbOrderToUi)));
  }, []);

  useEffect(() => {
    const uid = session?.user?.id || null;
    if (!uid) {
      setCartId(null);
      setCartItems([]);
      setOrders([]);
      return;
    }
    setLoadingCommerce(true);
    Promise.all([loadCart(uid), loadOrders(uid)]).finally(() => setLoadingCommerce(false));
  }, [loadCart, loadOrders, session?.user?.id]);

  const getStock = useCallback(
    (productOrId) => {
      const product =
        typeof productOrId === 'string'
          ? products.find((p) => p.id === productOrId || p.slug === productOrId || p.dbId === productOrId)
          : productOrId;
      return getAvailableStock(product, stockMap);
    },
    [products, stockMap]
  );

  const enrichedCart = useMemo(() => {
    return cartItems.map((raw) => {
      const source = products.find(
        (p) => p.id === raw.productId || p.slug === raw.productId || p.dbId === raw.productDbId
      );
      const pseudoProduct = source || {
        id: raw.productId,
        name: raw.productName,
        price: raw.listedPrice,
        image: raw.productImage,
        moq: raw.moq || 1,
        unitLabel: raw.unitLabel || 'piece',
        stock: raw.quantity,
      };
      const tier = getApplicableTier(pseudoProduct, raw.quantity, stockMap);
      return {
        ...raw,
        productDbId: raw.productDbId || source?.dbId || null,
        productName: raw.productName || source?.name || 'Handcrafted Product',
        productImage: raw.productImage || source?.image || '',
        artisanId: raw.artisanId || source?.artisanSlug || '',
        artisanName: raw.artisanName || source?.artisanName || 'KalaSangam Artisan',
        category: raw.category || source?.homeCategory || source?.category || '',
        listedPrice: tier.listedPrice,
        unitLabel: tier.unitLabel,
        moq: tier.moq,
        availableStock: tier.availableStock,
        isOutOfStock: tier.isOutOfStock,
        unitPrice: tier.unitPrice,
        savingsPerUnit: tier.savingsPerUnit,
        isBulkApplied: tier.isBulkApplied,
        subtotal: tier.unitPrice * raw.quantity,
      };
    });
  }, [cartItems, products, stockMap]);

  const cartCount = enrichedCart.length;
  const cartUnits = enrichedCart.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0);
  const cartSubtotal = enrichedCart.reduce((sum, i) => sum + (Number(i.subtotal) || 0), 0);

  const ensureCartId = useCallback(async () => {
    if (cartId) return cartId;
    if (!supabase || !session?.user) return null;
    const { data: existing } = await supabase
      .from('carts')
      .select('id')
      .eq('user_id', session.user.id)
      .maybeSingle();
    if (existing?.id) {
      setCartId(existing.id);
      return existing.id;
    }
    const { data: created } = await supabase
      .from('carts')
      .insert({ user_id: session.user.id })
      .select('id')
      .single();
    if (created?.id) setCartId(created.id);
    return created?.id || null;
  }, [cartId, session?.user]);

  const addToCart = useCallback(
    async (product, requestedQuantity = null) => {
      if (!product) return { ok: false, reason: 'missing' };
      if (!session?.user) {
        showToast('Please sign in to save items to your cart.', 'info');
        openRoleModal();
        return { ok: false, reason: 'auth_required' };
      }

      const resolved =
        products.find((p) => p.dbId === product.dbId || p.slug === product.slug || p.id === product.id) ||
        product;
      const pricing = getProductPricing(resolved, stockMap);
      if (pricing.isOutOfStock) {
        showToast(t('product.outOfStock'), 'error');
        return { ok: false, reason: 'out_of_stock' };
      }

      const defaultQty = Math.min(pricing.moq, pricing.availableStock);
      const qtyToAdd = requestedQuantity !== null ? Number(requestedQuantity) : defaultQty;
      if (!Number.isFinite(qtyToAdd) || qtyToAdd < pricing.moq) {
        showToast(t('product.minOrderError', { moq: pricing.moq }), 'error');
        return { ok: false, reason: 'below_moq' };
      }

      const existing = cartItems.find(
        (item) => item.productDbId === resolved.dbId || item.productId === resolved.id
      );
      const nextQty = existing ? existing.quantity + qtyToAdd : qtyToAdd;
      if (nextQty > pricing.availableStock) {
        showToast(t('product.maxStockError', { stock: pricing.availableStock }), 'error');
        return { ok: false, reason: 'exceeds_stock' };
      }

      const activeCartId = await ensureCartId();
      if (!activeCartId || !resolved.dbId) {
        showToast('Could not update cart right now.', 'error');
        return { ok: false, reason: 'db_error' };
      }

      const { error } = await supabase.from('cart_items').upsert(
        {
          cart_id: activeCartId,
          product_id: resolved.dbId,
          quantity: nextQty,
          listed_price_snapshot: pricing.listedPrice,
        },
        { onConflict: 'cart_id,product_id' }
      );

      if (error) {
        showToast(error.message, 'error');
        return { ok: false, reason: 'db_error' };
      }

      await loadCart(session.user.id);
      showToast(t('toasts.addedToCart'), 'success');
      return { ok: true };
    },
    [cartItems, ensureCartId, loadCart, openRoleModal, products, session?.user, showToast, stockMap, t]
  );

  const updateCartQuantity = useCallback(
    async (productId, nextQuantity) => {
      const item = cartItems.find((i) => i.productId === productId || i.productDbId === productId);
      if (!item || !supabase || !session?.user) return { ok: false };
      const source = products.find((p) => p.dbId === item.productDbId || p.slug === item.productId);
      const pricing = getProductPricing(
        source || { id: productId, price: item.listedPrice, moq: item.moq },
        stockMap
      );
      const qty = Math.round(Number(nextQuantity) || 0);
      if (qty < pricing.moq) {
        showToast(t('product.minOrderError', { moq: pricing.moq }), 'error');
        return { ok: false, reason: 'below_moq' };
      }
      if (qty > pricing.availableStock) {
        showToast(t('product.maxStockError', { stock: pricing.availableStock }), 'error');
        return { ok: false, reason: 'exceeds_stock' };
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: qty })
        .eq('id', item.cartItemId);

      if (error) {
        showToast(error.message, 'error');
        return { ok: false };
      }
      await loadCart(session.user.id);
      showToast(t('toasts.qtyUpdated'), 'info');
      return { ok: true };
    },
    [cartItems, loadCart, products, session?.user, showToast, stockMap, t]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      const item = cartItems.find((i) => i.productId === productId || i.productDbId === productId);
      if (!item || !supabase || !session?.user) return;
      const { error } = await supabase.from('cart_items').delete().eq('id', item.cartItemId);
      if (!error) {
        await loadCart(session.user.id);
        showToast(t('toasts.removedFromCart'), 'info');
      }
    },
    [cartItems, loadCart, session?.user, showToast, t]
  );

  const clearCart = useCallback(async () => {
    if (!supabase || !cartId) {
      setCartItems([]);
      return;
    }
    await supabase.from('cart_items').delete().eq('cart_id', cartId);
    setCartItems([]);
  }, [cartId]);

  const startBuyNow = useCallback(
    (product, quantity) => {
      if (!product) return null;
      const pricing = getApplicableTier(product, quantity, stockMap);
      if (pricing.isOutOfStock) {
        showToast(t('product.outOfStock'), 'error');
        return null;
      }
      const safeQty = Math.min(Math.max(pricing.moq, Number(quantity) || pricing.moq), pricing.availableStock);
      const finalTier = getApplicableTier(product, safeQty, stockMap);
      const draft = {
        mode: 'buy_now',
        dealId: null,
        items: [
          {
            productDbId: product.dbId || null,
            productId: product.id,
            artisanId: product.artisanSlug || product.artisanId || '',
            artisanName: product.artisanName || product.artisan || 'KalaSangam Artisan',
            productName: product.name,
            productImage: product.image || product.gallery?.[0] || '',
            unitLabel: finalTier.unitLabel,
            quantity: safeQty,
            unitPrice: finalTier.unitPrice,
            listedPrice: finalTier.listedPrice,
            isBulkApplied: finalTier.isBulkApplied,
            savingsPerUnit: finalTier.savingsPerUnit,
            subtotal: safeQty * finalTier.unitPrice,
          },
        ],
      };
      setCheckoutDraft(draft);
      return draft;
    },
    [showToast, stockMap, t]
  );

  const startCartCheckout = useCallback(() => {
    if (enrichedCart.length === 0) return null;
    const draft = {
      mode: 'cart',
      dealId: null,
      items: enrichedCart.map((i) => ({
        productDbId: i.productDbId,
        productId: i.productId,
        artisanId: i.artisanId,
        artisanName: i.artisanName,
        productName: i.productName,
        productImage: i.productImage,
        unitLabel: i.unitLabel,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        listedPrice: i.listedPrice,
        isBulkApplied: i.isBulkApplied,
        savingsPerUnit: i.savingsPerUnit,
        subtotal: i.subtotal,
      })),
    };
    setCheckoutDraft(draft);
    return draft;
  }, [enrichedCart]);

  const startNegotiatedPurchase = useCallback((deal) => {
    const draft = createCheckoutDraftFromDeal(deal);
    if (!draft) return null;
    setCheckoutDraft({
      ...draft,
      items: (draft.items || []).map((i) => ({
        ...i,
        productDbId: deal.productDbId || i.productDbId || null,
      })),
    });
    return draft;
  }, []);

  const clearCheckoutDraft = useCallback(() => {
    setCheckoutDraft(null);
  }, []);

  const placeOrder = useCallback(
    async ({
      buyerName,
      buyerEmail,
      buyerPhone,
      items,
      deliveryAddress,
      purchaseType = 'direct',
      dealId = null,
      sourceMode = 'cart',
    }) => {
      if (!supabase || !session?.user) {
        showToast('Please sign in to place an order.', 'error');
        openRoleModal();
        return null;
      }
      if (!Array.isArray(items) || items.length === 0) {
        showToast(t('toasts.orderFailed'), 'error');
        return null;
      }

      const rpcItems = items
        .map((item) => {
          const matched = products.find(
            (p) => p.dbId === item.productDbId || p.slug === item.productId || p.id === item.productId
          );
          const pid = item.productDbId || matched?.dbId;
          return pid ? { product_id: pid, quantity: Number(item.quantity) || 1 } : null;
        })
        .filter(Boolean);

      if (rpcItems.length === 0) {
        showToast(t('toasts.orderFailed'), 'error');
        return null;
      }

      const { data: createdRow, error } = await supabase.rpc('place_order', {
        p_items: rpcItems,
        p_shipping_address: deliveryAddress || {},
        p_buyer_name: buyerName || user?.name || 'KalaSangam Buyer',
        p_buyer_email: buyerEmail || user?.email || null,
        p_buyer_phone: buyerPhone || null,
        p_purchase_type: purchaseType,
        p_offer_id: dealId || null,
        p_source_mode: sourceMode || 'cart',
        p_notes: null,
      });

      if (error) {
        showToast(error.message || t('toasts.orderFailed'), 'error');
        return null;
      }

      await Promise.all([
        loadOrders(session.user.id),
        loadCart(session.user.id),
        refreshCatalog({ includeOwnUserId: session.user.id }),
      ]);

      setCheckoutDraft(null);
      showToast(t('toasts.orderPlaced'), 'success');
      return {
        id: createdRow?.order_number || createdRow?.id,
        orderId: createdRow?.order_number || createdRow?.id,
        dbId: createdRow?.id,
      };
    },
    [loadCart, loadOrders, openRoleModal, products, refreshCatalog, session?.user, showToast, t, user?.email, user?.name]
  );

  const updateOrderStatus = useCallback(
    async (orderIdOrNumber, nextStatus) => {
      if (!supabase || !session?.user) return;
      const target = orders.find((o) => o.id === orderIdOrNumber || o.dbId === orderIdOrNumber);
      if (!target?.dbId) return;

      const timestamp = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      const nextHistory = [...(target.statusHistory || []), { status: nextStatus, timestamp }];

      const { error } = await supabase
        .from('orders')
        .update({
          order_status: nextStatus,
          status_history: nextHistory,
        })
        .eq('id', target.dbId);

      if (error) {
        showToast(error.message, 'error');
        return;
      }
      await loadOrders(session.user.id);
      showToast(t('toasts.orderStatusUpdated'), 'success');
    },
    [loadOrders, orders, session?.user, showToast, t]
  );

  const subscribeNotifyMe = useCallback(
    async (productId) => {
      setNotifyList((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
      if (supabase && session?.user) {
        await supabase.from('notifications').insert({
          user_id: session.user.id,
          role_scope: 'buyer',
          type: 'stock_alert',
          title: 'Back-in-stock alert saved',
          message: `You will be notified when ${productId} is restocked.`,
        });
      }
      showToast(t('toasts.notifySubscribed'), 'success');
    },
    [session?.user, showToast, t]
  );

  const value = useMemo(
    () => ({
      loadingCommerce,
      cartItems: enrichedCart,
      cartCount,
      cartUnits,
      cartSubtotal,
      orders,
      stockMap,
      checkoutDraft,
      notifyList,
      getStock,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      startBuyNow,
      startCartCheckout,
      startNegotiatedPurchase,
      clearCheckoutDraft,
      placeOrder,
      updateOrderStatus,
      subscribeNotifyMe,
      refreshOrders: () => session?.user && loadOrders(session.user.id),
      showToast,
    }),
    [
      loadingCommerce,
      enrichedCart,
      cartCount,
      cartUnits,
      cartSubtotal,
      orders,
      stockMap,
      checkoutDraft,
      notifyList,
      getStock,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      startBuyNow,
      startCartCheckout,
      startNegotiatedPurchase,
      clearCheckoutDraft,
      placeOrder,
      updateOrderStatus,
      subscribeNotifyMe,
      loadOrders,
      session?.user,
      showToast,
    ]
  );

  return (
    <CommerceContext.Provider value={value}>
      {children}
      <ToastHost toasts={toasts} onDismiss={dismissToast} />
    </CommerceContext.Provider>
  );
}

export function useCommerce() {
  const ctx = useContext(CommerceContext);
  if (!ctx) {
    throw new Error('useCommerce must be used inside a CommerceProvider');
  }
  return ctx;
}
