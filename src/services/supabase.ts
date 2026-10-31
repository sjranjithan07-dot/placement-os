import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://athwvhpxcbbtljldfqck.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_RWrR54h1BOt408v8jE3YUw_8SCyvHPL';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Initiates Google OAuth sign-in via Supabase.
 */
export const signInWithGoogle = async () => {
  const redirectOrigin = window.location.origin;
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${redirectOrigin}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) {
    throw error;
  }
  return data;
};

/**
 * Signs the user out from Supabase Auth session.
 */
export const signOutSupabase = async () => {
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn('Supabase signout notice:', err);
  }
};
