# MsgBridge Testing Instructions for Meta App Review

> **App Name:** MsgBridge  
> **App ID:** 1250850293581392  
> **Version:** 1.0.0

---

## Overview

MsgBridge is a webhook bridge service that allows businesses to receive Instagram Direct Messages via webhooks and respond through an API. This enables integration with automation tools like n8n.

---

## Test Environment

**Dashboard URL:** `[YOUR_DEPLOYED_URL]`

### Test Account Credentials

| Field | Value |
|-------|-------|
| Email | `[TEST_ACCOUNT_EMAIL]` |
| Password | `[TEST_ACCOUNT_PASSWORD]` |
| 2FA Backup Codes | `[BACKUP_CODES]` |

> **Note:** If you encounter 2FA prompt, please use one of the backup codes above.

---

## Testing Steps

### Step 1: Access the Dashboard

1. Open dashboard URL in your browser
2. You will see the "Connect Instagram" button
3. Click **"Connect Instagram"** to start OAuth flow

### Step 2: Connect Instagram Account

1. Facebook Login page will appear
2. Enter the test credentials provided above
3. Grant requested permissions:
   - `instagram_basic`
   - `instagram_manage_messages`
   - `pages_manage_metadata`
4. You will be redirected back to the dashboard

### Step 3: Verify Connection

After successful connection, you will see:
- Connected Instagram account info (username, profile picture)
- Webhook URL configuration field
- API Key for sending messages
- **META_COMPLIANCE** section showing enabled features:
  - ✅ Bot Disclosure (enabled)
  - ✅ Human Escalation (enabled)
  - ✅ No Media Caching (compliant)

### Step 4: Testing Messaging Flow

#### 4.1 Receive a Message

1. From a **different Instagram account**, send a DM to the connected business account
2. Message will be received via webhook and forwarded to configured URL

#### 4.2 Send Bot Disclosure

Use the API to send bot disclosure message:

```http
POST /api/v1/bot-disclosure
Authorization: Bearer [API_KEY]
Content-Type: application/json

{
  "recipient_id": "[SENDER_INSTAGRAM_ID]"
}
```

**Result:** User receives a message disclosing this is an automated response, with a Quick Reply button "💬 Связаться с человеком" (Connect with human).

#### 4.3 Send a Reply

```http
POST /api/v1/send
Authorization: Bearer [API_KEY]
Content-Type: application/json

{
  "recipient_id": "[SENDER_INSTAGRAM_ID]",
  "message": "Thank you for your message!"
}
```

#### 4.4 Human Escalation

When user sends a message containing escalation keywords (`operator`, `human`, `помощь`, `оператор`), the webhook payload will include:

```json
{
  "is_escalation_request": true,
  "escalation_keywords_matched": ["human"]
}
```

---

## Meta Compliance Features

### 1. Bot Disclosure ✅

**Requirement:** Disclose that user is communicating with automated responses.

**Implementation:** 
- API endpoint `/api/v1/bot-disclosure` sends disclosure message
- Message includes Quick Reply button for human escalation
- Default text (customizable):

```
👋 Привет! Это автоматизированный ответ.
🤖 Вы общаетесь с ботом, который помогает обрабатывать сообщения.
💬 Если хотите связаться с живым человеком, напишите "оператор" или "человек".
```

### 2. Human Escalation ✅

**Requirement:** Provide clear path to escalate to human agent.

**Implementation:**
- Quick Reply button in disclosure message
- Keyword detection for: `оператор`, `human`, `человек`, `помощь`, `менеджер`, `operator`
- Webhook payload includes escalation flag when detected

### 3. No Media Caching ✅

**Requirement:** Do not store or cache media from CDN URLs.

**Implementation:**
- Media URLs are passed through as-is in webhook payload
- No local storage or caching of media content
- CDN URLs are forwarded directly to user's webhook

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/send` | POST | Send text message |
| `/api/v1/send-with-quick-replies` | POST | Send message with Quick Reply buttons |
| `/api/v1/bot-disclosure` | POST | Send bot disclosure with escalation button |
| `/api/v1/account` | GET | Get connected account info |
| `/api/v1/test-webhook` | POST | Send test payload to webhook |

---

## Troubleshooting

**Issue:** Cannot login  
**Solution:** Use backup codes for 2FA, ensure cookies are enabled

**Issue:** OAuth error  
**Solution:** Ensure Instagram Business account is connected to a Facebook Page

**Issue:** Messages not received  
**Solution:** Check webhook URL is configured and publicly accessible

---

## Contact

For any issues during review, please contact: `[YOUR_EMAIL]`
