require('dotenv').config();

module.exports = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  baseUrl: process.env.BASE_URL || 'http://localhost:3000',
  
  // Session
  sessionSecret: process.env.SESSION_SECRET || 'change-this-secret',
  
  // Meta/Instagram
  meta: {
    appId: process.env.META_APP_ID,
    appSecret: process.env.META_APP_SECRET,
    webhookVerifyToken: process.env.META_WEBHOOK_VERIFY_TOKEN,
    graphApiVersion: 'v18.0',
    graphApiUrl: 'https://graph.facebook.com',
  },
  
  // Supabase
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceKey: process.env.SUPABASE_SERVICE_KEY,
  },
  
  // OAuth
  oauth: {
    instagramScopes: [
      'instagram_business_basic',
      'instagram_business_manage_messages',
      'pages_show_list',
      'pages_manage_metadata',
    ].join(','),
    redirectUri: `${process.env.BASE_URL}/auth/instagram/callback`,
  },
};
