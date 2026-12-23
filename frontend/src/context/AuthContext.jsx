import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { slugify, uploadProfileImage } from '../services/supabaseData';
import { useCatalog } from './CatalogContext';

const GOOGLE_ROLE_INTENT_KEY = 'kalasangam.google-role-intent';

function getStoredGoogleRoleIntent() {
  try {
    const role = window.sessionStorage.getItem(GOOGLE_ROLE_INTENT_KEY);
    if (role === 'buyer' || role === 'artisan') return role;
    window.sessionStorage.removeItem(GOOGLE_ROLE_INTENT_KEY);
  } catch {
    return null;
  }
  return null;
}

function setStoredGoogleRoleIntent(role) {
  try {
    if (role) {
      window.sessionStorage.setItem(GOOGLE_ROLE_INTENT_KEY, role);
    } else {
      window.sessionStorage.removeItem(GOOGLE_ROLE_INTENT_KEY);
    }
    return true;
  } catch {
    return false;
  }
}

function clearStoredGoogleRoleIntent() {
  try {
    window.sessionStorage.removeItem(GOOGLE_ROLE_INTENT_KEY);
  } catch {
    return;
  }
}

function getInitials(fullName = 'KS') {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function buildUserObject(authUser, profile, artisanProfile) {
  if (!authUser) return null;
  const profileRole = ['buyer', 'artisan'].includes(profile?.role) ? profile.role : null;
  const metadataRole = ['buyer', 'artisan'].includes(authUser.user_metadata?.role)
    ? authUser.user_metadata.role
    : null;
  const role = profileRole || metadataRole || (artisanProfile ? 'artisan' : null);
  const fullName =
    profile?.full_name ||
    authUser.user_metadata?.full_name ||
    authUser.email?.split('@')[0] ||
    'User';
  const shortName =
    profile?.short_name ||
    (role === 'buyer'
      ? fullName.split(/\s+/)[0]
      : fullName.split(/\s+/).slice(0, 2).join(' '));

  return {
    id: authUser.id,
    dbId: authUser.id,
    artisanDbId: artisanProfile?.id || null,
    artisanSlug: artisanProfile?.slug || null,
    role,
    buyerType: profile?.buyer_type || 'b2c',
    name: fullName,
    shortName,
    username: profile?.username || (authUser.email ? `@${authUser.email.split('@')[0]}` : ''),
    initials: profile?.initials || getInitials(fullName),
    avatarUrl: profile?.avatar_url || artisanProfile?.avatar_url || null,
    verified: Boolean(artisanProfile?.verified),
    email: profile?.email || authUser.email || '',
    location: profile?.location || artisanProfile?.location || '',
    craftCategory: artisanProfile?.craft_specialization || authUser.user_metadata?.craft_category || '',
    bio: profile?.bio || artisanProfile?.public_bio || '',
    craftStory: artisanProfile?.craft_story || '',
    memberSince: profile?.member_since || '2026',
    contact: {
      phone: profile?.phone || '',
      email: profile?.email || authUser.email || '',
      whatsapp: profile?.whatsapp || profile?.phone || '',
      address: profile?.address || '',
      city: profile?.city || '',
      state: profile?.state || '',
      country: profile?.country || 'India',
      preferred: profile?.preferred_contact || 'Email',
    },
    business: role === 'artisan'
      ? {
          storeName: artisanProfile?.business_name || `${fullName} Craft Studio`,
          specialization: artisanProfile?.craft_specialization || '',
          experience: `${artisanProfile?.years_of_experience || 1} years`,
          materials: (artisanProfile?.specialties || []).join(', '),
          capacity: artisanProfile?.production_capacity || '',
          moq: `${artisanProfile?.minimum_order_quantity || 1} pieces`,
          customOrders: artisanProfile?.custom_orders_supported ? 'Available' : 'On request',
          bulkOrders: artisanProfile?.bulk_orders_supported ? 'Available' : 'On request',
          shipping: artisanProfile?.shipping_scope || 'Pan India',
        }
      : undefined,
    preferences: profile?.preferences || {
      language: 'English',
      emailNotifications: true,
      orderUpdates: true,
      personalizedRecs: true,
    },
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { products, refreshCatalog } = useCatalog();

  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profileRow, setProfileRow] = useState(null);
  const [artisanRow, setArtisanRow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const [savedIds, setSavedIds] = useState([]);
  const [craftInterests, setCraftInterests] = useState([]);
  const [followedArtisanIds, setFollowedArtisanIds] = useState([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [roleModalOpen, setRoleModalOpen] = useState(false);

  const loadUserContextData = useCallback(async (activeSession) => {
    if (!isSupabaseConfigured || !supabase || !activeSession?.user) {
      setProfileRow(null);
      setArtisanRow(null);
      setUser(null);
      setSavedIds([]);
      setCraftInterests([]);
      setFollowedArtisanIds([]);
      setRecentlyViewedIds([]);
      setSavedAddresses([]);
      return null;
    }

    const authUser = activeSession.user;
    const [{ data: profile }, { data: artisan }, { data: saved }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
      supabase.from('artisan_profiles').select('*').eq('user_id', authUser.id).maybeSingle(),
      supabase
        .from('saved_products')
        .select('product_id, products(slug)')
        .eq('user_id', authUser.id),
    ]);

    setProfileRow(profile || null);
    setArtisanRow(artisan || null);
    setCraftInterests(Array.isArray(profile?.craft_interests) ? profile.craft_interests : []);
    setFollowedArtisanIds(Array.isArray(profile?.followed_artisan_ids) ? profile.followed_artisan_ids : []);
    setRecentlyViewedIds(Array.isArray(profile?.recently_viewed_ids) ? profile.recently_viewed_ids : []);
    setSavedAddresses(Array.isArray(profile?.saved_addresses) ? profile.saved_addresses : []);
    setSavedIds(
      (saved || [])
        .map((row) => row.products?.slug || row.product_id)
        .filter(Boolean)
    );

    const built = buildUserObject(authUser, profile, artisan);
    setUser(built);
    return built;
  }, []);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return () => {
        mounted = false;
      };
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const activeSession = data?.session || null;
      setSession(activeSession);
      try {
        await loadUserContextData(activeSession);
      } catch (err) {
        console.error('[AuthContext] Session hydration failed:', err?.message);
      } finally {
        if (mounted) setLoading(false);
      }
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession);
        try {
          await loadUserContextData(nextSession);
        } catch (err) {
          console.error('[AuthContext] Auth state sync failed:', err?.message);
        } finally {
          if (mounted) setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription?.subscription?.unsubscribe();
    };
  }, [loadUserContextData]);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return null;
    return loadUserContextData(session);
  }, [loadUserContextData, session]);

  const signInWithEmail = useCallback(
    async ({ email, identifier, password, expectedRole = null }) => {
      setAuthError('');
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured.' };
      }
      const cleanEmail = String(email || identifier || '').trim().toLowerCase();
      if (!cleanEmail || !password) {
        return { ok: false, error: 'Please enter both your email address and password.' };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { ok: false, error: error.message };
      }

      setSession(data.session);
      const builtUser = await loadUserContextData(data.session);

      if (expectedRole && builtUser?.role && builtUser.role !== expectedRole) {
        const msg = `This account is registered as a ${builtUser.role}. Please sign in through the ${builtUser.role} portal.`;
        setAuthError(msg);
        return { ok: true, user: builtUser, roleMismatch: true, warning: msg };
      }

      return { ok: true, user: builtUser };
    },
    [loadUserContextData]
  );

  const loginAsArtisan = useCallback(
    (creds = {}) => signInWithEmail({ ...creds, expectedRole: 'artisan' }),
    [signInWithEmail]
  );

  const loginAsBuyer = useCallback(
    (creds = {}) => signInWithEmail({ ...creds, expectedRole: 'buyer' }),
    [signInWithEmail]
  );

  const signInWithGoogle = useCallback(async (requestedRole = null) => {
    setAuthError('');
    clearStoredGoogleRoleIntent();
    if (requestedRole && !['buyer', 'artisan'].includes(requestedRole)) {
      const message = 'Choose Buyer or Artisan to continue.';
      setAuthError(message);
      return { ok: false, error: message };
    }
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured.' };
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { prompt: 'select_account' },
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      setAuthError(error.message);
      return { ok: false, error: error.message };
    }
    if (!data?.url) {
      const message = 'Google sign-in could not be started. Please try again.';
      setAuthError(message);
      return { ok: false, error: message };
    }

    try {
      const response = await fetch(data.url, { redirect: 'manual' });
      if (response.status >= 400) {
        let responseMessage = '';
        try {
          const responseBody = await response.json();
          responseMessage = responseBody?.msg || responseBody?.message || '';
        } catch {
          responseMessage = '';
        }
        const message = responseMessage.includes('provider is not enabled')
          ? 'Google sign-in is disabled for this Supabase project. Enable Google under Supabase Dashboard > Authentication > Sign In / Providers and configure its OAuth credentials.'
          : responseMessage || 'Google sign-in could not be started. Please try again.';
        setAuthError(message);
        return { ok: false, error: message };
      }
    } catch (requestError) {
      const message = requestError?.message
        ? `Could not verify Google sign-in configuration: ${requestError.message}`
        : 'Could not verify Google sign-in configuration. Please try again.';
      setAuthError(message);
      return { ok: false, error: message };
    }

    if (requestedRole && !setStoredGoogleRoleIntent(requestedRole)) {
      const message = 'Your selected login section could not be preserved in this browser session. Please allow session storage and try again.';
      setAuthError(message);
      return { ok: false, error: message };
    }

    window.location.assign(data.url);
    return { ok: true };
  }, []);

  const signupAsRole = useCallback(
    async (role, form = {}) => {
      setAuthError('');
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured.' };
      }
      const cleanEmail = String(form.email || form.identifier || '').trim().toLowerCase();
      const fullName = String(form.name || '').trim();
      const password = String(form.password || '');

      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters long.' };
      }

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login/${role}`,
          data: {
            role,
            full_name: fullName || cleanEmail.split('@')[0],
            location: String(form.location || '').trim(),
            craft_category: form.craftCategory || '',
            business_name: form.businessName || '',
            buyer_type: form.buyerType === 'b2b' ? 'b2b' : 'b2c',
            phone: form.phone || '',
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return { ok: false, error: error.message };
      }

      if (data.session) {
        setSession(data.session);
        const built = await loadUserContextData(data.session);
        await refreshCatalog({ includeOwnUserId: data.user?.id });
        return { ok: true, user: built, needsEmailConfirmation: false };
      }

      return {
        ok: true,
        user: null,
        needsEmailConfirmation: true,
        message: 'Account created. Please verify your email address before signing in.',
      };
    },
    [loadUserContextData, refreshCatalog]
  );

  const signupAsArtisan = useCallback(
    (form = {}) => signupAsRole('artisan', form),
    [signupAsRole]
  );

  const signupAsBuyer = useCallback(
    (form = {}) => signupAsRole('buyer', form),
    [signupAsRole]
  );

  const assignRole = useCallback(async (requestedRole) => {
    if (!['buyer', 'artisan'].includes(requestedRole)) {
      return { ok: false, error: 'Choose Buyer or Artisan to continue.' };
    }
    if (!supabase || !session?.user) {
      return { ok: false, error: 'Your sign-in session expired. Please sign in again.' };
    }

    const authUser = session.user;
    const { data: existingProfile, error: profileReadError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();
    if (profileReadError) return { ok: false, error: profileReadError.message };

    let profile = existingProfile;
    if (!profile) {
      const fullName = String(
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name ||
        authUser.email?.split('@')[0] ||
        'KalaSangam user'
      ).trim();
      const location = String(authUser.user_metadata?.location || '').trim();
      const { data: insertedProfile, error: profileInsertError } = await supabase
        .from('profiles')
        .insert({
          id: authUser.id,
          role: requestedRole,
          buyer_type: authUser.user_metadata?.buyer_type === 'b2b' ? 'b2b' : 'b2c',
          full_name: fullName,
          short_name: fullName.split(/\s+/)[0] || 'User',
          initials: getInitials(fullName),
          email: authUser.email || null,
          location: location || null,
          city: location.split(',')[0]?.trim() || null,
          state: location.split(',')[1]?.trim() || null,
        })
        .select('*')
        .single();

      if (profileInsertError) {
        const { data: concurrentProfile, error: concurrentReadError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();
        if (concurrentReadError || !concurrentProfile) {
          return { ok: false, error: profileInsertError.message };
        }
        profile = concurrentProfile;
      } else {
        profile = insertedProfile;
      }
    }

    if (profile && !['buyer', 'artisan'].includes(profile.role)) {
      let roleUpdate = supabase
        .from('profiles')
        .update({ role: requestedRole })
        .eq('id', authUser.id);
      roleUpdate = profile.role == null
        ? roleUpdate.is('role', null)
        : roleUpdate.eq('role', profile.role);
      const { data: updatedProfile, error: roleUpdateError } = await roleUpdate
        .select('*')
        .maybeSingle();
      if (roleUpdateError) return { ok: false, error: roleUpdateError.message };

      if (updatedProfile) {
        profile = updatedProfile;
      } else {
        const { data: concurrentProfile, error: concurrentReadError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .maybeSingle();
        if (concurrentReadError) return { ok: false, error: concurrentReadError.message };
        profile = concurrentProfile;
      }
    }

    const role = profile?.role;
    if (!['buyer', 'artisan'].includes(role)) {
      return { ok: false, error: 'Your KalaSangam role could not be saved.' };
    }

    if (role === 'artisan') {
      const { data: existingArtisan, error: artisanReadError } = await supabase
        .from('artisan_profiles')
        .select('id')
        .eq('user_id', authUser.id)
        .maybeSingle();
      if (artisanReadError) return { ok: false, error: artisanReadError.message };

      if (!existingArtisan) {
        const fullName =
          profile.full_name ||
          authUser.user_metadata?.full_name ||
          authUser.user_metadata?.name ||
          authUser.email?.split('@')[0] ||
          'KalaSangam Artisan';
        const craftCategory =
          String(authUser.user_metadata?.craft_category || '').trim() ||
          'Handloom & Textiles';
        const shortName = profile.short_name || fullName.split(/\s+/)[0];
        const artisanSlug = slugify(fullName) || 'artisan';
        const { error: artisanInsertError } = await supabase
          .from('artisan_profiles')
          .insert({
            user_id: authUser.id,
            slug: `${artisanSlug}-${authUser.id.replace(/-/g, '').slice(0, 6)}`,
            business_name: `${fullName} Craft Studio`,
            display_name: fullName,
            short_name: shortName,
            initials: profile.initials || getInitials(fullName),
            craft_specialization: craftCategory,
            category: craftCategory,
            location: profile.location || null,
            city: profile.city || null,
            state: profile.state || null,
            region: 'West India',
            public_bio: 'Independent artisan studio on KalaSangam.',
          });
        if (artisanInsertError) {
          const { data: concurrentArtisan, error: concurrentArtisanError } = await supabase
            .from('artisan_profiles')
            .select('id')
            .eq('user_id', authUser.id)
            .maybeSingle();
          if (concurrentArtisanError || !concurrentArtisan) {
            return { ok: false, error: artisanInsertError.message };
          }
        }
      }
    }

    const builtUser = await loadUserContextData(session);
    if (role === 'artisan') {
      await refreshCatalog({ includeOwnUserId: authUser.id });
    }
    return { ok: true, user: builtUser };
  }, [loadUserContextData, refreshCatalog, session]);

  const resetPassword = useCallback(async (email) => {
    setAuthError('');
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, error: 'Enter the email address for your account.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      setAuthError(error.message);
      return { ok: false, error: error.message };
    }
    return {
      ok: true,
      message: 'Password reset link sent. Please check your email inbox.',
    };
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured.' };
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: error.message };
    return { ok: true, message: 'Password updated successfully.' };
  }, []);

  const logout = useCallback(async () => {
    clearStoredGoogleRoleIntent();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfileRow(null);
    setArtisanRow(null);
    setSavedIds([]);
    setCraftInterests([]);
    setFollowedArtisanIds([]);
    setRecentlyViewedIds([]);
    setSavedAddresses([]);
  }, []);

  const openRoleModal = useCallback(() => setRoleModalOpen(true), []);
  const closeRoleModal = useCallback(() => setRoleModalOpen(false), []);

  const toggleSaved = useCallback(
    async (productIdOrSlug) => {
      if (!supabase || !session?.user) {
        setRoleModalOpen(true);
        return;
      }
      const match = products.find(
        (p) => p.slug === productIdOrSlug || p.id === productIdOrSlug || p.dbId === productIdOrSlug
      );
      const slug = match?.slug || productIdOrSlug;
      const productDbId = match?.dbId;
      if (!productDbId) return;

      const currentlySaved = savedIds.includes(slug) || savedIds.includes(productDbId);
      setSavedIds((prev) =>
        currentlySaved ? prev.filter((id) => id !== slug && id !== productDbId) : [slug, ...prev]
      );

      if (currentlySaved) {
        const { error } = await supabase
          .from('saved_products')
          .delete()
          .eq('user_id', session.user.id)
          .eq('product_id', productDbId);
        if (error) {
          console.error('[AuthContext] remove saved failed:', error.message);
          setSavedIds((prev) => [slug, ...prev]);
        }
      } else {
        const { error } = await supabase
          .from('saved_products')
          .insert({ user_id: session.user.id, product_id: productDbId });
        if (error) {
          console.error('[AuthContext] save product failed:', error.message);
          setSavedIds((prev) => prev.filter((id) => id !== slug));
        }
      }
    },
    [products, savedIds, session?.user]
  );

  const patchProfile = useCallback(
    async (dbPatch) => {
      if (!supabase || !session?.user) return;
      const { error } = await supabase
        .from('profiles')
        .update(dbPatch)
        .eq('id', session.user.id);
      if (error) {
        console.error('[AuthContext] profile patch failed:', error.message);
      }
    },
    [session?.user]
  );

  const toggleInterest = useCallback(
    async (interest) => {
      const next = craftInterests.includes(interest)
        ? craftInterests.filter((item) => item !== interest)
        : [...craftInterests, interest];
      setCraftInterests(next);
      await patchProfile({ craft_interests: next });
    },
    [craftInterests, patchProfile]
  );

  const setInterests = useCallback(
    async (nextList) => {
      if (!Array.isArray(nextList)) return;
      setCraftInterests(nextList);
      await patchProfile({ craft_interests: nextList });
    },
    [patchProfile]
  );

  const toggleFollowArtisan = useCallback(
    async (artisanSlug) => {
      const next = followedArtisanIds.includes(artisanSlug)
        ? followedArtisanIds.filter((id) => id !== artisanSlug)
        : [...followedArtisanIds, artisanSlug];
      setFollowedArtisanIds(next);
      await patchProfile({ followed_artisan_ids: next });
    },
    [followedArtisanIds, patchProfile]
  );

  const recordRecentlyViewed = useCallback(
    async (productId) => {
      if (!productId) return;
      if (recentlyViewedIds[0] === productId) return;
      const next = [productId, ...recentlyViewedIds.filter((id) => id !== productId)].slice(0, 8);
      setRecentlyViewedIds(next);
      if (session?.user) {
        await patchProfile({ recently_viewed_ids: next });
      }
    },
    [patchProfile, recentlyViewedIds, session?.user]
  );

  const updateUserProfile = useCallback(
    async (updates = {}) => {
      if (!session?.user || !supabase) return;
      const nextName = updates.name?.trim() || user?.name || '';
      const nextShort =
        user?.role === 'buyer'
          ? nextName.split(/\s+/)[0]
          : nextName.split(/\s+/).slice(0, 2).join(' ');
      const nextContact = updates.contact ? { ...(user?.contact || {}), ...updates.contact } : user?.contact || {};
      const nextPrefs = updates.preferences ? { ...(user?.preferences || {}), ...updates.preferences } : user?.preferences || {};

      const profilePatch = {
        full_name: nextName,
        short_name: nextShort,
        initials: getInitials(nextName),
        bio: updates.bio ?? user?.bio ?? '',
        location: updates.location ?? user?.location ?? '',
        avatar_url: updates.avatarUrl !== undefined ? updates.avatarUrl : user?.avatarUrl,
        phone: nextContact.phone || null,
        whatsapp: nextContact.whatsapp || null,
        address: nextContact.address || null,
        city: nextContact.city || null,
        state: nextContact.state || null,
        country: nextContact.country || 'India',
        preferred_contact: nextContact.preferred || 'Email',
        preferences: nextPrefs,
      };

      const { data: updatedProfile, error } = await supabase
        .from('profiles')
        .update(profilePatch)
        .eq('id', session.user.id)
        .select('*')
        .single();

      if (error) {
        console.error('[AuthContext] updateUserProfile failed:', error.message);
        return;
      }

      let updatedArtisan = artisanRow;
      if (user?.role === 'artisan' && artisanRow?.id) {
        const business = updates.business || {};
        const artPatch = {
          display_name: nextName,
          short_name: nextShort,
          initials: getInitials(nextName),
          public_bio: updates.bio ?? artisanRow.public_bio,
          craft_story: updates.craftStory ?? artisanRow.craft_story,
          location: updates.location ?? artisanRow.location,
          avatar_url: updates.avatarUrl !== undefined ? updates.avatarUrl : artisanRow.avatar_url,
          ...(business.storeName ? { business_name: business.storeName } : {}),
          ...(business.specialization ? { craft_specialization: business.specialization } : {}),
          ...(business.capacity ? { production_capacity: business.capacity } : {}),
          ...(business.shipping ? { shipping_scope: business.shipping } : {}),
        };
        const { data: artRes } = await supabase
          .from('artisan_profiles')
          .update(artPatch)
          .eq('id', artisanRow.id)
          .select('*')
          .single();
        if (artRes) updatedArtisan = artRes;
      }

      setProfileRow(updatedProfile);
      setArtisanRow(updatedArtisan);
      setUser(buildUserObject(session.user, updatedProfile, updatedArtisan));
    },
    [artisanRow, session?.user, user]
  );

  const uploadAvatar = useCallback(
    async (file) => {
      if (!session?.user || !file) return { ok: false, error: 'Sign in required.' };
      try {
        const { publicUrl } = await uploadProfileImage(session.user.id, file, file.name);
        await updateUserProfile({ avatarUrl: publicUrl });
        return { ok: true, publicUrl };
      } catch (err) {
        return { ok: false, error: err?.message || 'Upload failed.' };
      }
    },
    [session?.user, updateUserProfile]
  );

  const addAddress = useCallback(
    async (address) => {
      const next = [{ ...address, id: `addr-${Date.now()}` }, ...savedAddresses];
      setSavedAddresses(next);
      await patchProfile({ saved_addresses: next });
    },
    [patchProfile, savedAddresses]
  );

  const updateAddress = useCallback(
    async (id, updates) => {
      const next = savedAddresses.map((addr) => (addr.id === id ? { ...addr, ...updates } : addr));
      setSavedAddresses(next);
      await patchProfile({ saved_addresses: next });
    },
    [patchProfile, savedAddresses]
  );

  const removeAddress = useCallback(
    async (id) => {
      const next = savedAddresses.filter((addr) => addr.id !== id);
      setSavedAddresses(next);
      await patchProfile({ saved_addresses: next });
    },
    [patchProfile, savedAddresses]
  );

  const placeDemoOrder = useCallback(() => {
    console.info('[KalaSangam] Use Cart / Checkout to place persistent Supabase orders.');
    return null;
  }, []);

  const role = user?.role || null;
  const isAuthenticated = Boolean(session?.user && user);

  const value = useMemo(
    () => ({
      session,
      accessToken: session?.access_token || null,
      loading,
      authError,
      isAuthenticated,
      user,
      profileRow,
      artisanRow,
      role,
      isArtisan: isAuthenticated && role === 'artisan',
      isBuyer: isAuthenticated && role === 'buyer',
      savedIds,
      orders: [],
      craftInterests,
      followedArtisanIds,
      recentlyViewedIds,
      savedAddresses,
      roleModalOpen,
      openRoleModal,
      closeRoleModal,
      loginAsArtisan,
      loginAsBuyer,
      signInWithGoogle,
      getGoogleRoleIntent: getStoredGoogleRoleIntent,
      clearGoogleRoleIntent: clearStoredGoogleRoleIntent,
      signupAsArtisan,
      signupAsBuyer,
      assignRole,
      resetPassword,
      updatePassword,
      logout,
      refreshProfile,
      toggleSaved,
      toggleInterest,
      setInterests,
      toggleFollowArtisan,
      recordRecentlyViewed,
      updateUserProfile,
      uploadAvatar,
      addAddress,
      updateAddress,
      removeAddress,
      placeDemoOrder,
    }),
    [
      session,
      loading,
      authError,
      isAuthenticated,
      user,
      profileRow,
      artisanRow,
      role,
      savedIds,
      craftInterests,
      followedArtisanIds,
      recentlyViewedIds,
      savedAddresses,
      roleModalOpen,
      openRoleModal,
      closeRoleModal,
      loginAsArtisan,
      loginAsBuyer,
      signInWithGoogle,
      signupAsArtisan,
      signupAsBuyer,
      assignRole,
      resetPassword,
      updatePassword,
      logout,
      refreshProfile,
      toggleSaved,
      toggleInterest,
      setInterests,
      toggleFollowArtisan,
      recordRecentlyViewed,
      updateUserProfile,
      uploadAvatar,
      addAddress,
      updateAddress,
      removeAddress,
      placeDemoOrder,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
