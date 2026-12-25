import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createProductInDb,
  deleteProductInDb,
  fetchArtisansFromDb,
  fetchCategoriesFromDb,
  fetchProductsFromDb,
  updateProductInDb,
} from '../services/supabaseData';
import { isSupabaseConfigured } from '../lib/supabase';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshCatalog = useCallback(async ({ includeOwnUserId = null, silent = false } = {}) => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured.');
      return;
    }
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [cats, arts, prods] = await Promise.all([
        fetchCategoriesFromDb(),
        fetchArtisansFromDb(),
        fetchProductsFromDb({ includeOwnUserId }),
      ]);
      setCategories(cats);
      setArtisans(arts);
      setProducts(prods);
    } catch (err) {
      console.error('[CatalogContext] Failed to load catalog from Supabase:', err?.message);
      setError(err?.message || 'Could not load catalog.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const getProductByKey = useCallback(
    (key) => {
      if (!key) return null;
      return (
        products.find((p) => p.slug === key || p.id === key || p.dbId === key) || null
      );
    },
    [products]
  );

  const getArtisanByKey = useCallback(
    (key) => {
      if (!key) return null;
      return (
        artisans.find((a) => a.slug === key || a.id === key || a.dbId === key) || null
      );
    },
    [artisans]
  );

  const createProduct = useCallback(async (payload) => {
    const created = await createProductInDb(payload);
    if (created) {
      setProducts((prev) => [created, ...prev.filter((p) => p.dbId !== created.dbId)]);
    }
    return created;
  }, []);

  const updateProduct = useCallback(async (productDbId, updates, imageUrls) => {
    await updateProductInDb(productDbId, updates, imageUrls);
    await refreshCatalog();
  }, [refreshCatalog]);

  const deleteProduct = useCallback(async (productDbId) => {
    await deleteProductInDb(productDbId);
    setProducts((prev) => prev.filter((p) => p.dbId !== productDbId));
  }, []);

  const value = useMemo(
    () => ({
      categories,
      artisans,
      products,
      loading,
      error,
      refreshCatalog,
      getProductByKey,
      getArtisanByKey,
      createProduct,
      updateProduct,
      deleteProduct,
    }),
    [
      categories,
      artisans,
      products,
      loading,
      error,
      refreshCatalog,
      getProductByKey,
      getArtisanByKey,
      createProduct,
      updateProduct,
      deleteProduct,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside a CatalogProvider');
  }
  return ctx;
}
