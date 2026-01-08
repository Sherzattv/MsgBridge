-- ===========================================
-- Migration: Add Meta Compliance Fields
-- Date: 2026-01-08
-- ===========================================

-- Add Bot Disclosure fields to instagram_accounts table
ALTER TABLE instagram_accounts 
ADD COLUMN IF NOT EXISTS bot_disclosure_enabled BOOLEAN DEFAULT true;

ALTER TABLE instagram_accounts 
ADD COLUMN IF NOT EXISTS bot_disclosure_text TEXT DEFAULT '👋 Привет! Это автоматизированный ответ.

🤖 Вы общаетесь с ботом, который помогает обрабатывать сообщения.

💬 Если хотите связаться с живым человеком, напишите "оператор" или "человек".';

-- Add Human Escalation Keywords field
ALTER TABLE instagram_accounts 
ADD COLUMN IF NOT EXISTS human_escalation_keywords TEXT[] DEFAULT ARRAY['оператор', 'human', 'человек', 'помощь', 'менеджер', 'operator'];

-- Verify migration
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'instagram_accounts' 
AND column_name IN ('bot_disclosure_enabled', 'bot_disclosure_text', 'human_escalation_keywords');
