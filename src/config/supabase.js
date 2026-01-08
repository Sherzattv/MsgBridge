const { createClient } = require('@supabase/supabase-js');
const config = require('./index');

// Create Supabase client with service role key for server-side operations
const supabase = createClient(
    config.supabase.url,
    config.supabase.serviceKey,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    }
);

module.exports = supabase;
