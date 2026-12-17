import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

export function isMockMode(): boolean {
  const flag = import.meta.env.VITE_USE_MOCK;
  if (flag === 'true') return true;
  if (!supabaseUrl || !supabaseAnonKey) return true;
  return false;
}

export const supabase: SupabaseClient | null =
  !isMockMode() && supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;
