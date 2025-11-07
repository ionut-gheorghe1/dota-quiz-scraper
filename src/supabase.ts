import { createClient } from "@supabase/supabase-js";
import { SUPABASE_SERVICE_ROLE } from "./constants";
const supabaseUrl = "https://dpnukrsihkuqrelvzdtf.supabase.co";
const supabaseKey = SUPABASE_SERVICE_ROLE;
const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
