import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;
export const supabaseBucket = process.env.SUPABASE_STORAGE_BUCKET || "receipts";

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error("Missing Supabase URL or secret key");
}

export const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    persistSession: false,
  },
});
