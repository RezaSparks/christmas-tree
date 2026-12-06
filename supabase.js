// Supabase configuration

const SUPABASE_URL = "https://yubyzzifrbeoupzgivac.supabase.co/rest/v1/";

const SUPABASE_KEY = "sb_publishable_NoJZLMQJX0qQ3H3KOwmABQ_iLkz9fn-";

// Create Supabase client
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
