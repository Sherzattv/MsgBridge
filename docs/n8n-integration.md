# 📖 n8n Integration Guide

This guide shows how to integrate MsgBridge with n8n for Instagram DM automation.

## 📥 Receiving Messages

### Setup Webhook in n8n

1. Create a new workflow in n8n
2. Add a **Webhook** node as trigger
3. Configure it:
   - HTTP Method: `POST`
   - Path: `instagram-dm` (or any name you prefer)
4. Copy the **Production Webhook URL**
5. Paste it in MsgBridge dashboard → Webhook URL

### Webhook Payload Format

When someone sends a DM, you'll receive:

```json
{
  "event": "message_received",
  "timestamp": "2026-01-08T12:00:00Z",
  "channel": "instagram",
  "sender": {
    "id": "17841234567890"
  },
  "message": {
    "id": "msg_abc123",
    "text": "Привет! Хочу узнать цену",
    "type": "text"
  },
  "account": {
    "id": "17841098765432",
    "username": "your_business"
  }
}
```

### Message Types

| Type | Description |
|------|-------------|
| `text` | Regular text message |
| `image` | Image attachment |
| `video` | Video attachment |
| `audio` | Voice message |
| `story_reply` | Reply to your story |
| `story_mention` | Mentioned in story |

---

## 📤 Sending Replies

### Using HTTP Request Node

1. Add an **HTTP Request** node after your logic
2. Configure:

**Method:** `POST`

**URL:** `https://your-msgbridge.com/api/v1/send`

**Headers:**
```
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "recipient_id": "{{ $json.sender.id }}",
  "message": "Спасибо за обращение! Чем могу помочь?"
}
```

---

## 🤖 Example Workflow: Auto-Reply Bot

```
[Webhook] → [IF] → [HTTP Request]
              ↓
         Contains "цена"?
              ↓
         Yes → Send price list
         No → Send default greeting
```

### Workflow JSON

```json
{
  "nodes": [
    {
      "name": "Instagram Webhook",
      "type": "n8n-nodes-base.webhook",
      "position": [250, 300],
      "parameters": {
        "httpMethod": "POST",
        "path": "instagram-dm"
      }
    },
    {
      "name": "Check Message",
      "type": "n8n-nodes-base.if",
      "position": [450, 300],
      "parameters": {
        "conditions": {
          "string": [
            {
              "value1": "={{ $json.message.text.toLowerCase() }}",
              "operation": "contains",
              "value2": "цена"
            }
          ]
        }
      }
    },
    {
      "name": "Send Price",
      "type": "n8n-nodes-base.httpRequest",
      "position": [650, 200],
      "parameters": {
        "method": "POST",
        "url": "https://your-msgbridge.com/api/v1/send",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "options": {
          "bodyContentType": "json"
        },
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "recipient_id",
              "value": "={{ $json.sender.id }}"
            },
            {
              "name": "message",
              "value": "Наши цены:\\n\\n📦 Базовый: 5000₽\\n🚀 Про: 15000₽\\n💎 Бизнес: 50000₽"
            }
          ]
        }
      }
    },
    {
      "name": "Send Greeting",
      "type": "n8n-nodes-base.httpRequest",
      "position": [650, 400],
      "parameters": {
        "method": "POST",
        "url": "https://your-msgbridge.com/api/v1/send",
        "authentication": "genericCredentialType",
        "genericAuthType": "httpHeaderAuth",
        "options": {
          "bodyContentType": "json"
        },
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "recipient_id",
              "value": "={{ $json.sender.id }}"
            },
            {
              "name": "message",
              "value": "Привет! 👋 Спасибо за сообщение. Чем могу помочь?"
            }
          ]
        }
      }
    }
  ],
  "connections": {
    "Instagram Webhook": {
      "main": [[{"node": "Check Message", "type": "main", "index": 0}]]
    },
    "Check Message": {
      "main": [
        [{"node": "Send Price", "type": "main", "index": 0}],
        [{"node": "Send Greeting", "type": "main", "index": 0}]
      ]
    }
  }
}
```

---

## 🔧 Credentials Setup

1. In n8n, go to **Credentials** → **New**
2. Select **Header Auth**
3. Configure:
   - Name: `MsgBridge API`
   - Header Name: `Authorization`
   - Header Value: `Bearer YOUR_API_KEY`

---

## 💡 Tips

1. **Test with Test Webhook**: Use the "Send Test" button in MsgBridge to test your webhook
2. **Error Handling**: Add an Error Trigger node to handle failures
3. **Rate Limiting**: Instagram allows 200 API calls per hour per account
4. **24-Hour Window**: You can only respond within 24 hours of receiving a message

---

## 🆘 Need Help?

- Check webhook logs in MsgBridge dashboard
- Test your webhook URL with curl:

```bash
curl -X POST https://your-n8n.com/webhook/instagram-dm \
  -H "Content-Type: application/json" \
  -d '{"event":"test","message":{"text":"Hello"}}'
```
