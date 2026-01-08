-- ===========================================
-- MsgBridge Database Schema for Supabase
-- ===========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===========================================
-- Instagram Accounts Table
-- ===========================================
CREATE TABLE instagram_accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  
  -- Instagram account info
  ig_user_id TEXT NOT NULL,
  ig_username TEXT,
  ig_name TEXT,
  ig_profile_picture TEXT,
  
  -- Facebook page info (needed for API calls)
  page_id TEXT,
  page_access_token TEXT,
  
  -- Long-lived access token
  access_token TEXT,
  
  -- Webhook configuration
  webhook_url TEXT,
  
  -- API key for sending messages
  api_key TEXT UNIQUE,
  
  -- Meta Compliance: Bot Disclosure
  bot_disclosure_enabled BOOLEAN DEFAULT true,
  bot_disclosure_text TEXT DEFAULT '👋 Привет! Это автоматизированный ответ.

🤖 Вы общаетесь с ботом, который помогает обрабатывать сообщения.

💬 Если хотите связаться с живым человеком, напишите "оператор" или "человек".',
  
  -- Meta Compliance: Human Escalation Keywords
  human_escalation_keywords TEXT[] DEFAULT ARRAY['оператор', 'human', 'человек', 'помощь', 'менеджер', 'operator'],
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Unique constraint: one IG account per user
  UNIQUE(user_id, ig_user_id)
);

-- Index for webhook processing
CREATE INDEX idx_instagram_accounts_ig_user_id ON instagram_accounts(ig_user_id);

-- Index for API key validation
CREATE INDEX idx_instagram_accounts_api_key ON instagram_accounts(api_key);

-- ===========================================
-- Message Logs Table
-- ===========================================
CREATE TABLE message_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  account_id UUID REFERENCES instagram_accounts(id) ON DELETE CASCADE,
  
  -- Message info
  direction TEXT NOT NULL CHECK (direction IN ('in', 'out')),
  message_id TEXT,
  
  -- Timestamp
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for stats queries
CREATE INDEX idx_message_logs_account_created ON message_logs(account_id, created_at);

-- ===========================================
-- Row Level Security (RLS)
-- ===========================================

-- Enable RLS
ALTER TABLE instagram_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Service role can do everything (for backend)
CREATE POLICY "Service role full access" ON instagram_accounts
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Service role full access" ON message_logs
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- ===========================================
-- Helper Functions
-- ===========================================

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for instagram_accounts
CREATE TRIGGER update_instagram_accounts_updated_at
  BEFORE UPDATE ON instagram_accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
