import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseKey.includes('your-publishable') &&
    !supabaseKey.includes('your-supabase')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

function mapUserProfile(user, claims = null) {
  if (!user && !claims) return null;
  // Security: NEVER read authorization roles from user_metadata (user-editable).
  // Only read role / assigned_centre_id from app_metadata.
  const appMeta = claims?.app_metadata || user?.app_metadata || {};
  const userMeta = user?.user_metadata || {};
  const email = claims?.email || user?.email || '';
  const uid = claims?.sub || user?.id || '';
  const authRole = appMeta.role || 'citizen';

  return {
    uid,
    email,
    name: userMeta.full_name || userMeta.name || email.split('@')[0] || 'Citizen',
    avatarUrl: userMeta.avatar_url || null,
    provider: 'Supabase Auth',
    authRole, // verified role from app_metadata: 'citizen' | 'admin' | 'super_admin'
    assignedCentreId: appMeta.assigned_centre_id || 'hosp-1',
  };
}

export async function getVerifiedProfile() {
  if (!supabase) return null;
  try {
    // Prefer getClaims() for fast local/JWKS verification on modern Supabase asymmetric JWTs
    if (typeof supabase.auth.getClaims === 'function') {
      const { data, error } = await supabase.auth.getClaims();
      if (!error && data?.claims?.sub) {
        const { data: userData } = await supabase.auth.getUser();
        return mapUserProfile(userData?.user || null, data.claims);
      }
    }
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) return null;
    return mapUserProfile(data.user, null);
  } catch {
    return null;
  }
}

export async function getCurrentAccessToken() {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token || null;
  } catch {
    return null;
  }
}

export async function signInWithEmail(email, password) {
  if (!supabase) throw new Error('Supabase Auth is not configured in frontend/.env yet.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return mapUserProfile(data.user, null);
}

export async function signUpWithEmail(email, password, fullName) {
  if (!supabase) throw new Error('Supabase Auth is not configured in frontend/.env yet.');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        // Safe display field only — never used for authorization
        full_name: fullName?.trim() || email.split('@')[0],
      },
    },
  });
  if (error) throw error;
  return {
    user: data.user ? mapUserProfile(data.user, null) : null,
    needsConfirmation: !data.session,
  };
}

export async function signInWithGoogle() {
  if (!supabase) throw new Error('Supabase Auth is not configured in frontend/.env yet.');
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) throw error;
}

export async function signOutSupabase() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
