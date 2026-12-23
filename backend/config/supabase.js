import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_ANON_KEY = (
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  ''
).trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/**
 * Stateless public client (never holds a service-role key).
 * Strictly subject to Postgres Row Level Security for anon/public reads.
 */
export const supabasePublic = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Creates a request-scoped Supabase client carrying the caller's Bearer JWT
 * so PostgreSQL Row Level Security enforces caller identity end-to-end.
 */
export function createUserClient(accessToken) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase is not configured on this server.');
  }
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : {},
  });
}

/**
 * Express middleware authenticating requests against Supabase Auth JWTs.
 */
export async function requireAuth(req, res, next) {
  if (!isSupabaseConfigured) {
    res.status(503).json({
      success: false,
      code: 'SUPABASE_NOT_CONFIGURED',
      message: 'Database connection is not configured.',
    });
    return;
  }

  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : '';

  if (!token) {
    res.status(401).json({
      success: false,
      code: 'UNAUTHORIZED',
      message: 'Missing Authorization Bearer token.',
    });
    return;
  }

  try {
    const { data, error } = await supabasePublic.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({
        success: false,
        code: 'INVALID_TOKEN',
        message: 'Invalid or expired authentication session.',
      });
      return;
    }

    req.user = data.user;
    req.accessToken = token;
    req.supabase = createUserClient(token);
    next();
  } catch (err) {
    console.error('[Auth Middleware]', err?.message);
    res.status(500).json({
      success: false,
      code: 'AUTH_CHECK_FAILED',
      message: 'Unable to verify authentication session right now.',
    });
  }
}

export async function checkSupabaseHealth() {
  if (!isSupabaseConfigured || !supabasePublic) {
    return { configured: false, connected: false };
  }

  const { count, error } = await supabasePublic
    .from('categories')
    .select('id', { count: 'exact', head: true })
    .is('parent_id', null);

  if (error) {
    return { configured: true, connected: false, error: error.message };
  }

  return {
    configured: true,
    connected: true,
    categoriesCount: count ?? 0,
  };
}
