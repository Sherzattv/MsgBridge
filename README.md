# 🔗 MsgBridge

> Instagram DM Webhook Bridge для n8n

Простой сервис для подключения Instagram Direct Messages к n8n через webhook.

## 🚀 Быстрый старт

### 1. Установка

```bash
# Клонировать репозиторий
git clone https://github.com/your-username/msgbridge.git
cd msgbridge

# Установить зависимости
npm install

# Скопировать конфиг
cp .env.example .env
```

### 2. Настройка Meta App

1. Создайте приложение на [Meta for Developers](https://developers.facebook.com/)
2. Добавьте продукт "Instagram"
3. Получите `APP_ID` и `APP_SECRET`
4. Настройте OAuth redirect URI: `https://your-domain.com/auth/instagram/callback`

### 3. Заполните `.env`

```env
# Meta App
META_APP_ID=your_app_id
META_APP_SECRET=your_app_secret
META_WEBHOOK_VERIFY_TOKEN=your_random_string

# Server
PORT=3000
BASE_URL=https://your-domain.com

# Database (Supabase)
DATABASE_URL=postgresql://...
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

# Session
SESSION_SECRET=your_session_secret
```

### 4. Запуск

```bash
# Development
npm run dev

# Production
npm start
```

## 📖 API

### Получение входящих сообщений

Настройте webhook URL в dashboard. Входящие сообщения будут приходить в формате:

```json
{
  "event": "message_received",
  "timestamp": "2026-01-08T12:00:00Z",
  "channel": "instagram",
  "sender": {
    "id": "17841234567890",
    "username": "customer"
  },
  "message": {
    "id": "msg_123",
    "text": "Привет!",
    "type": "text"
  },
  "account": {
    "id": "17841098765432",
    "username": "your_business"
  }
}
```

### Отправка сообщений

```bash
POST /api/v1/send
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "recipient_id": "17841234567890",
  "message": "Спасибо за обращение!"
}
```

## 🏗️ Структура проекта

```
msgbridge/
├── src/
│   ├── config/         # Конфигурация
│   ├── controllers/    # Контроллеры API
│   ├── middleware/     # Middleware
│   ├── routes/         # Роуты
│   ├── services/       # Бизнес-логика
│   ├── utils/          # Утилиты
│   └── app.js          # Express приложение
├── public/             # Статические файлы
├── views/              # EJS шаблоны (dashboard)
├── .env.example        # Пример конфига
├── package.json
└── README.md
```

## 📝 Лицензия

MIT
