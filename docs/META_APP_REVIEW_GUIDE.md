# 🚀 Meta App Review: Полное руководство по верификации

> **Проект:** MsgBridge — Instagram DM Webhook Bridge  
> **App ID:** `1250850293581392`  
> **Статус:** Development Mode  
> **Дата создания:** 2026-01-08

---

## 📋 Содержание

1. [Обзор процесса](#-обзор-процесса)
2. [Чеклист подготовки](#-чеклист-подготовки)
3. [Business Verification](#-business-verification)
4. [Технические требования](#-технические-требования)
5. [Подготовка Screencast](#-подготовка-screencast)
6. [Use Case тексты](#-use-case-тексты)
7. [Частые причины отказа](#-частые-причины-отказа)
8. [Стратегия прохождения](#-стратегия-прохождения)

---

## 🎯 Обзор процесса

### Что нужно для Advanced Access:

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  1. Business    │───▶│  2. App Review   │───▶│  3. Advanced    │
│  Verification   │    │  Submission      │    │  Access         │
└─────────────────┘    └──────────────────┘    └─────────────────┘
     1-5 дней              1-14 дней              Мгновенно
```

### Требуемые разрешения для Instagram Messaging:

| Permission | Назначение | Обязательно |
|------------|------------|-------------|
| `instagram_business_basic` | Базовая информация аккаунта | ✅ |
| `instagram_business_manage_messages` | Чтение/отправка DM | ✅ |
| `pages_manage_metadata` | Метаданные страницы | ✅ |
| `pages_show_list` | Список страниц | ✅ |
| `business_management` | Управление бизнесом | ✅ |
| `human_agent` | Ответы после 24ч окна | ⚠️ Рекомендуется |

---

## ✅ Чеклист подготовки

### Фаза 1: Настройка приложения

- [ ] **App Icon** — 1024x1024 px, PNG/JPG
- [ ] **Privacy Policy URL** — публичная ссылка на политику конфиденциальности
- [ ] **Terms of Service URL** — публичная ссылка на условия использования
- [ ] **App Category** — выбрать "Business" или "Productivity"
- [ ] **Business Email** — рабочий email для уведомлений
- [ ] **App Domain** — домен, где хостится приложение

### Фаза 2: Техническая реализация

- [ ] OAuth flow работает корректно
- [ ] Webhooks настроены и получают события
- [ ] Отправка сообщений через Send API работает
- [ ] **НЕ кэшируем медиа с CDN** (критично!)
- [ ] Есть disclosure о боте в начале диалога
- [ ] Есть кнопка "Связаться с человеком"
- [ ] Обрабатываем webhook на удаление сообщений

### Фаза 3: Тестовая среда

- [ ] Создан тестовый Facebook аккаунт
- [ ] Создан тестовый Instagram Business аккаунт
- [ ] Аккаунты связаны между собой
- [ ] Записаны логин/пароль для ревьюера
- [ ] Созданы backup codes для 2FA
- [ ] Написана пошаговая инструкция для тестирования

### Фаза 4: App Review

- [ ] Записан Screencast (3-5 минут)
- [ ] Написаны Use Case для каждого permission
- [ ] Заполнены все поля в App Review форме
- [ ] Проверен checklist Meta перед отправкой

---

## 🏢 Business Verification

### Что потребуется:

```
📁 Документы для верификации:
├── 🏛️ Юридическое название (ИП/ООО)
├── 📍 Физический адрес
├── 📞 Номер телефона
├── 🌐 Веб-сайт бизнеса
└── 📄 Подтверждающие документы
```

### Варианты для индивидуальных разработчиков:

| Вариант | Сложность | Время |
|---------|-----------|-------|
| Регистрация ИП | Средняя | 3-7 дней |
| Использование существующего юрлица | Легко | 1-2 дня |
| Партнёрство с верифицированным бизнесом | Легко | 1 день |

### Пошаговый процесс:

1. **Перейти в** [Meta Business Manager](https://business.facebook.com/)
2. **Settings → Business Info → Start Verification**
3. **Заполнить** юридические данные
4. **Загрузить** документы
5. **Подтвердить** через код (email/SMS/WhatsApp)
6. **Ожидать** — обычно 1-5 рабочих дней

---

## 🔧 Технические требования

### 1. Обязательные фичи для Messaging API

```javascript
// ✅ ОБЯЗАТЕЛЬНО: Bot Disclosure в начале диалога
const BOT_DISCLOSURE = `
Здравствуйте! Это автоматизированный ответ от [Название компании]. 
Если вы хотите связаться с человеком, напишите "оператор" 
или нажмите кнопку ниже.
`;

// ✅ ОБЯЗАТЕЛЬНО: Escalation to Human Agent
const HUMAN_ESCALATION_BUTTON = {
  type: "postback",
  title: "💬 Связаться с человеком",
  payload: "ESCALATE_TO_HUMAN"
};
```

### 2. Запрещённые практики

```javascript
// ❌ ЗАПРЕЩЕНО: Кэширование медиа с CDN
const WRONG = async (mediaUrl) => {
  const file = await download(mediaUrl);
  await saveToStorage(file); // 🚫 REJECT!
};

// ✅ ПРАВИЛЬНО: Использовать URL напрямую
const CORRECT = async (mediaUrl) => {
  // Передаём URL как есть, не скачиваем
  await forwardToWebhook({ mediaUrl });
};
```

### 3. Обработка Webhook на удаление

```javascript
// ✅ ОБЯЗАТЕЛЬНО: Обрабатывать deleted messages
app.post('/webhook', (req, res) => {
  const { messaging } = req.body.entry[0];
  
  for (const event of messaging) {
    if (event.message?.is_deleted) {
      // Удаляем сообщение из нашей системы
      await deleteStoredMessage(event.message.mid);
    }
  }
});
```

### 4. 24-часовое окно

```
┌──────────────────────────────────────────────────────────┐
│                    24-HOUR MESSAGING WINDOW               │
├──────────────────────────────────────────────────────────┤
│  User Message  ──────────────────────────────────────▶   │
│       │                                              │   │
│       ▼         ← 24 часа на ответ →                 │   │
│  Bot Response  ──────────────────────────────────────▶   │
│                                                          │
│  После 24ч: Нужен human_agent permission                 │
└──────────────────────────────────────────────────────────┘
```

---

## 🎥 Подготовка Screencast

### Технические требования:

- **Разрешение:** 1080p (1920x1080)
- **Формат:** MP4
- **Длительность:** 3-5 минут
- **Язык UI:** Английский (рекомендуется)
- **Озвучка:** Да, или субтитры

### Структура видео:

```
00:00 - 00:30  │  Введение: что делает приложение
00:30 - 01:30  │  OAuth Login: подключение Instagram
01:30 - 02:30  │  Получение входящего DM в системе
02:30 - 03:30  │  Отправка ответа через приложение
03:30 - 04:00  │  Проверка ответа в Instagram
04:00 - 04:30  │  Human Escalation демонстрация
04:30 - 05:00  │  Bot Disclosure показ
```

### Сценарий для записи:

**Сцена 1: Вступление**
> "This is MsgBridge, a webhook bridge service for Instagram Direct Messages. 
> It allows businesses to receive DMs in their automation tools like n8n."

**Сцена 2: OAuth Login**
> "Let me demonstrate the Instagram connection flow. 
> I click 'Connect Instagram', which redirects to Meta's OAuth page..."
> [Показать весь flow авторизации]

**Сцена 3: Получение DM**
> "Now I'll send a test message from another Instagram account..."
> [Отправить сообщение, показать как оно приходит в систему]

**Сцена 4: Ответ**
> "I can reply through our system..."
> [Отправить ответ, показать что он пришёл в Instagram]

**Сцена 5: Bot Disclosure & Human Escalation**
> "Our system automatically discloses that this is an automated response 
> and provides an option to connect with a human agent..."

---

## 📝 Use Case тексты

### Для `instagram_business_manage_messages`:

```
USE CASE: Webhook Bridge for Business Automation

Our application, MsgBridge, is a webhook bridge service that enables 
businesses to integrate Instagram Direct Messages with their existing 
automation and CRM tools (such as n8n, Zapier, or custom systems).

HOW WE USE THIS PERMISSION:

1. RECEIVE MESSAGES: We use webhooks to receive incoming Instagram DMs 
   in real-time and forward them to the business's webhook endpoint.

2. SEND REPLIES: Businesses can send replies back through our API, 
   which we deliver to Instagram users via the Send API.

3. CONVERSATION MANAGEMENT: We track conversation threads to ensure 
   proper context is maintained for customer support scenarios.

USER FLOW:
1. Business owner connects their Instagram Business account via OAuth
2. They configure their webhook URL where messages will be forwarded
3. When a customer sends a DM, our system receives it via webhook
4. The message is forwarded to the business's automation tool
5. The business's system can send a reply through our API
6. We deliver the reply back to the Instagram customer

COMPLIANCE:
- We display bot disclosure at the start of automated conversations
- We provide clear escalation path to human agents
- We do NOT store or cache media content from CDN URLs
- We process message deletion webhooks as required
```

### Для `instagram_business_basic`:

```
USE CASE: Account Identification and Connection Management

We use instagram_business_basic to:

1. VERIFY CONNECTION: Confirm that the Instagram Business account 
   is properly connected to our service

2. DISPLAY ACCOUNT INFO: Show the connected account's username 
   and profile information in our dashboard

3. MANAGE MULTIPLE ACCOUNTS: Allow businesses to connect and 
   manage multiple Instagram accounts from one dashboard

This permission is essential for our core functionality of 
identifying which Instagram account messages belong to.
```

### Для `human_agent`:

```
USE CASE: Extended Customer Support Window

Our service is designed for businesses that provide customer support 
through Instagram DMs. The human_agent permission is essential because:

1. SUPPORT OUTSIDE 24H WINDOW: Customer inquiries may not always 
   be addressed within 24 hours due to business hours, weekends, 
   or complex issues requiring research.

2. HUMAN ESCALATION: When our automated system cannot resolve 
   an issue, human agents need to follow up with customers, 
   sometimes outside the standard messaging window.

3. BUSINESS CONTINUITY: Ensures that customer conversations 
   are not cut off due to timing constraints, maintaining 
   quality customer service.
```

---

## ⚠️ Частые причины отказа

### 🔴 Критические (мгновенный reject):

| Причина | Как избежать |
|---------|--------------|
| Кэширование медиа с CDN | Передавайте URL напрямую, не скачивайте |
| Нет bot disclosure | Добавьте сообщение о боте в начало диалога |
| Нет human escalation | Добавьте кнопку "Связаться с человеком" |
| Ревьюер не может залогиниться | Предоставьте backup codes для 2FA |

### 🟡 Частые (требуют доработки):

| Причина | Как избежать |
|---------|--------------|
| Нечёткий screencast | Записывайте в 1080p с озвучкой |
| Размытые Use Case | Будьте максимально конкретны |
| Сервер блокирует IP ревьюера | Whitelist IP-адреса Meta |
| Нет рабочего UI | Создайте хотя бы минимальный интерфейс |

### 🟢 Легко исправляемые:

| Причина | Как избежать |
|---------|--------------|
| Нет Privacy Policy | Создайте страницу с политикой |
| Нет Terms of Service | Создайте страницу с условиями |
| Неверная категория приложения | Выберите Business/Productivity |

---

## 🎯 Стратегия прохождения

### Этап 1: Подготовка (1-2 недели)

```
День 1-3:    Доработка кода под требования Meta
День 4-5:    Business Verification (если нужно)
День 6-7:    Создание Privacy Policy и Terms of Service
День 8-10:   Подготовка тестовых аккаунтов
День 11-14:  Запись screencast и написание Use Cases
```

### Этап 2: Первая подача

- **НЕ ОЖИДАЙТЕ** одобрения с первого раза
- Это "разведка" — узнаете конкретные требования ревьюеров
- Внимательно читайте feedback от ревьюера

### Этап 3: Итерации

```
Подача 1 ──▶ Отказ ──▶ Анализ feedback ──▶ Исправления
                              │
Подача 2 ──▶ Отказ ──▶ Анализ feedback ──▶ Исправления
                              │
Подача 3 ──▶ [Обычно здесь одобряют] ✅
```

### Ожидаемые сроки:

| Этап | Оптимистичный | Реалистичный | Пессимистичный |
|------|---------------|--------------|----------------|
| Business Verification | 1 день | 3-5 дней | 2 недели |
| App Review (1-я попытка) | 3 дня | 5-7 дней | 14 дней |
| Итерации | 1 | 2-3 | 5-10 |
| **ИТОГО** | **1-2 недели** | **3-4 недели** | **2-3 месяца** |

---

## 📞 Полезные ссылки

- [Meta App Dashboard](https://developers.facebook.com/apps/)
- [Instagram Messaging API Docs](https://developers.facebook.com/docs/messenger-platform/instagram)
- [App Review Guidelines](https://developers.facebook.com/docs/app-review)
- [Business Verification](https://www.facebook.com/business/help/2058515294227817)
- [Platform Policy](https://developers.facebook.com/docs/messenger-platform/policy)

---

## 📌 Быстрый чеклист перед подачей

```
□ App Icon загружен (1024x1024)
□ Privacy Policy URL указан
□ Terms of Service URL указан
□ Business Verification пройдена
□ Screencast записан (3-5 мин, 1080p)
□ Use Cases написаны для всех permissions
□ Тестовые credentials подготовлены
□ Backup codes для 2FA готовы
□ Инструкция для ревьюера написана
□ Bot disclosure реализован в коде
□ Human escalation реализован в коде
□ Медиа НЕ кэшируется (проверено!)
□ Webhook на удаление обрабатывается
```

---

> **Последнее обновление:** 2026-01-08  
> **Автор:** MsgBridge Development Team  
> **Статус:** Готово к выполнению
