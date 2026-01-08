# 📱 Настройка Meta App для Instagram Messaging API

Пошаговый гайд по созданию Meta App и прохождению App Review.

## 📋 Требования

- Facebook аккаунт
- Instagram Professional (Business или Creator) аккаунт
- Facebook Page, привязанная к Instagram аккаунту

---

## Шаг 1: Создание Meta App

1. Перейдите на [Meta for Developers](https://developers.facebook.com/)
2. Нажмите **My Apps** → **Create App**
3. Выберите тип: **Business**
4. Заполните:
   - App name: `MsgBridge` (или ваше название)
   - Contact email: ваш email
   - Business Account: выберите или создайте
5. Нажмите **Create App**

---

## Шаг 2: Добавление Instagram

1. В Dashboard вашего приложения найдите **Add Products**
2. Найдите **Instagram** и нажмите **Set Up**
3. Выберите **Instagram Graph API**

---

## Шаг 3: Настройка OAuth

1. Перейдите в **App Settings** → **Basic**
2. Добавьте **Valid OAuth Redirect URIs**:
   ```
   https://your-domain.com/auth/instagram/callback
   ```
3. Сохраните изменения

---

## Шаг 4: Получение ключей

1. В **App Settings** → **Basic** найдите:
   - **App ID** → скопируйте в `META_APP_ID`
   - **App Secret** → нажмите Show, скопируйте в `META_APP_SECRET`

---

## Шаг 5: Настройка Webhooks

1. Перейдите в **Webhooks** в меню слева
2. Выберите **Instagram** из выпадающего списка
3. Нажмите **Subscribe to this object**
4. Заполните:
   - **Callback URL**: `https://your-domain.com/webhook`
   - **Verify Token**: ваш `META_WEBHOOK_VERIFY_TOKEN` из .env
5. Нажмите **Verify and Save**

---

## Шаг 6: Подписка на события

После верификации webhook:

1. Найдите поле **messages** в списке
2. Нажмите **Subscribe**

Теперь вы будете получать уведомления о новых сообщениях.

---

## Шаг 7: App Review (для публичного использования)

### Когда нужен App Review?

- В **Development mode** — только тестовые аккаунты могут подключаться
- Для публичного сервиса нужен **Live mode** с одобренными permissions

### Необходимые permissions:

| Permission | Описание |
|------------|----------|
| `instagram_business_basic` | Базовый доступ к бизнес-аккаунту |
| `instagram_business_manage_messages` | Управление сообщениями |
| `pages_show_list` | Список страниц |
| `pages_manage_metadata` | Управление метаданными страниц |

### Процесс подачи:

1. Перейдите в **App Review** → **Permissions and Features**
2. Для каждого permission нажмите **Request**
3. Заполните форму:
   - **Описание использования** — как вы будете использовать данные
   - **Видео-демонстрация** — запись экрана с демонстрацией
   - **Privacy Policy URL** — ссылка на политику конфиденциальности
   - **Terms of Service URL** — ссылка на условия использования

### Что включить в видео:

1. Как пользователь подключает Instagram (OAuth flow)
2. Как получаете и обрабатываете сообщения
3. Как отправляете ответы
4. Что данные не хранятся без необходимости

### Сроки:

- Обычно рассмотрение занимает **1-4 недели**
- Могут запросить дополнительную информацию

---

## Шаг 8: Переключение в Live Mode

После одобрения App Review:

1. В **App Settings** → **Basic**
2. Переключите **App Mode** с Development на **Live**
3. Теперь любой пользователь может подключиться!

---

## 🧪 Тестирование в Development Mode

Пока App Review не пройден, вы всё равно можете тестировать:

1. Добавьте тестовых пользователей:
   - **App Roles** → **Roles**
   - Добавьте Instagram аккаунты как testers
2. Эти аккаунты смогут подключаться к вашему приложению

---

## 🔧 Полезные ссылки

- [Instagram Messaging API Documentation](https://developers.facebook.com/docs/instagram-messaging-api)
- [Webhooks Setup Guide](https://developers.facebook.com/docs/instagram-platform/webhooks)
- [App Review Guidelines](https://developers.facebook.com/docs/app-review)
- [Permissions Reference](https://developers.facebook.com/docs/permissions/reference)

---

## ❓ Частые проблемы

### "No Instagram Business Account found"

Instagram аккаунт должен быть:
1. Переведён в Professional (Business/Creator)
2. Привязан к Facebook Page
3. Page должна быть опубликована (не черновик)

### "Invalid OAuth Redirect URI"

Убедитесь, что URL в Meta App точно совпадает с `BASE_URL` + `/auth/instagram/callback`.

### Webhook verification failed

Проверьте:
1. Сервер доступен по HTTPS
2. `META_WEBHOOK_VERIFY_TOKEN` совпадает в .env и в Meta Dashboard
3. Endpoint возвращает `hub.challenge` как plain text
