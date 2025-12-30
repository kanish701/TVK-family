import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface CampaignMember {
  id?: string;
  phone_number: string;
  otp?: string;
  otp_sent_at?: string;
  is_verified: boolean;
  epic_number?: string;
  name?: string;
  father_name?: string;
  voter_id_image_url?: string;
  membership_confirmed: boolean;
  created_at?: string;
  updated_at?: string;
}
