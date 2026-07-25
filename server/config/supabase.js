import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Helper to generate UUID
export const generateUUID = () => {
  return randomUUID();
};

// Helper to format Supabase timestamps to match frontend expectations
export const formatTimestamps = (data) => {
  if (!data) return data;
  
  if (Array.isArray(data)) {
    return data.map(item => ({
      ...item,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));
  }
  
  return {
    ...data,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
};
