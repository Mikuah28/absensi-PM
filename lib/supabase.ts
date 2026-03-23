import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const supabaseUrl = "https://endofugrmythclmbrmyp.supabase.co";
const supabaseKey = "sb_publishable_etxP6nQLbOVkdGJIq7bUEg_7NVmZ4kV";

export const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
        autoRefreshToken: true,
        persistSession: Platform.OS !== "web" ? true : false,
        detectSessionInUrl: true,
    },
});