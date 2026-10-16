/**
 * Supabase Client Configuration for TravelTales Backend
 *
 * SECURITY DESIGN:
 * 1. Default Client (`supabase`): Initialized with the Publishable / Anon Key (`SUPABASE_ANON_KEY`).
 *    All standard user-scoped operations (reading destinations, managing personal trips, favorites)
 *    execute through this client and adhere strictly to PostgreSQL Row Level Security (RLS) policies.
 * 2. Privileged Admin Client (`getAdminClient()`): Reserved strictly for system maintenance, automated schema
 *    migrations, and initial destination seeding. Never exposed to or used by ordinary client requests.
 * 3. Safe Fallback: If credentials are not yet configured in server/.env, the server continues to function
 *    normally without crashing, reporting "not_configured" in the health endpoint.
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '.env');

// Helper to ensure server/.env is read dynamically (with override in case file changed while running)
export const reloadEnv = () => {
  dotenv.config({ path: envPath, override: true });
};

// Initial load
reloadEnv();

export const getSupabaseUrl = () => {
  return (process.env.SUPABASE_URL || '').trim();
};

export const getSupabaseAnonKey = () => {
  return (
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_KEY ||
    ''
  ).trim();
};

export const getSupabaseServiceRoleKey = () => {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
};

/**
 * Safe diagnostics: Reports only presence of variables (booleans), never secret values.
 */
export const getSafeDiagnostics = () => {
  reloadEnv();
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  return {
    hasSupabaseUrl: Boolean(url && url.startsWith('https://')),
    hasSupabaseAnonKey: Boolean(anonKey && !anonKey.includes('your_')),
    hasSupabaseServiceRoleKey: Boolean(serviceRoleKey && !serviceRoleKey.includes('your_'))
  };
};

export const isSupabaseConfigured = () => {
  const diagnostics = getSafeDiagnostics();
  return diagnostics.hasSupabaseUrl && diagnostics.hasSupabaseAnonKey;
};

// Cached standard client instance
let _cachedClient = null;
let _cachedKey = null;
let _cachedUrl = null;

export const getSupabaseClient = () => {
  if (!isSupabaseConfigured()) return null;
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  if (!_cachedClient || _cachedKey !== key || _cachedUrl !== url) {
    _cachedUrl = url;
    _cachedKey = key;
    _cachedClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      }
    });
  }
  return _cachedClient;
};

// 1. Standard Client (User-scoped, respects Row Level Security)
export const supabase = new Proxy({}, {
  get(target, prop) {
    const client = getSupabaseClient();
    if (!client) {
      throw new Error('Supabase client is not configured. Check your server/.env file.');
    }
    const val = client[prop];
    return typeof val === 'function' ? val.bind(client) : val;
  }
});

/**
 * Creates a user-scoped Supabase client that forwards the caller's JWT token.
 * This guarantees PostgreSQL evaluates auth.uid() matching the authenticated user for RLS policies.
 */
export const createUserClient = (token) => {
  if (!isSupabaseConfigured()) return null;
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  return createClient(url, key, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
};

// 2. Privileged Admin Client (Only initialized if explicitly requested for migrations/seed)
export const getAdminClient = () => {
  reloadEnv();
  const url = getSupabaseUrl();
  const serviceKey = getSupabaseServiceRoleKey();

  if (!url || !serviceKey || serviceKey.includes('your_')) {
    throw new Error('Supabase Service Role Key is not configured. Privileged operation denied.');
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
};

/**
 * Safe database connectivity probe
 * Tests whether the configured Supabase endpoint responds and key is valid
 * Returns an accurate status object without throwing uncaught exceptions or leaking secrets
 */
export async function checkDatabaseConnection() {
  const diagnostics = getSafeDiagnostics();

  if (!diagnostics.hasSupabaseUrl || !diagnostics.hasSupabaseAnonKey) {
    return {
      status: 'not_configured',
      message: 'Supabase URL or Publishable Anon Key is missing in server/.env.',
      diagnostics
    };
  }

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();

  try {
    // Probe Supabase Auth health endpoint: validates host reachability and API key authentication
    const probeUrl = `${url}/auth/v1/health`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const response = await fetch(probeUrl, {
      method: 'GET',
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      return {
        status: 'connected',
        endpoint: url,
        message: 'Successfully connected and authenticated with Supabase gateway.',
        diagnostics
      };
    }

    if (response.status === 401 || response.status === 403) {
      return {
        status: 'auth_error',
        endpoint: url,
        message: 'Supabase project is reachable, but the provided API key is invalid or unauthorized.',
        diagnostics
      };
    }

    return {
      status: 'http_error',
      statusCode: response.status,
      message: `Supabase returned status code ${response.status}.`,
      diagnostics
    };
  } catch (err) {
    return {
      status: 'unreachable',
      message: err.name === 'AbortError'
        ? 'Connection to Supabase timed out after 4 seconds.'
        : `Could not connect to Supabase: ${err.message}`,
      diagnostics
    };
  }
}
