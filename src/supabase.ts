import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://dpnukrsihkuqrelvzdtf.supabase.co'
const supabaseKey = process.env.supabase_service_role || '';
const supabase = createClient(supabaseUrl, supabaseKey)

export default supabase;
