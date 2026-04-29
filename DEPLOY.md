# 🚀 Деплой Miracle Platform

## Шаг 1 — Создай .env файл

Создай файл `.env` в корне проекта:

```
VITE_SUPABASE_URL=https://ТВОЙ_ПРОЕКТ.supabase.co
VITE_SUPABASE_ANON_KEY=ТВОЙ_ANON_KEY
```

Найти ключи: Supabase Dashboard → Settings → API

---

## Шаг 2 — Настрой базу данных

В Supabase Dashboard → SQL Editor выполни по порядку:

1. `supabase/players.sql` — создаёт таблицу игроков
2. `supabase/security.sql` — закрывает таблицы от посторонних ⚠️ ОБЯЗАТЕЛЬНО

---

## Шаг 3 — Создай аккаунт администратора

Supabase Dashboard → Authentication → Users → Add user

Введи email и пароль — это будет логин в админку.

---

## Шаг 4 — Сборка

```bash
npm install
npm run build
```

Готовая папка: `dist/`

---

## Шаг 5 — Деплой

### Netlify (рекомендую)
1. Перетащи папку `dist/` на netlify.com/drop
   ИЛИ подключи GitHub репозиторий
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Site Settings → Environment Variables → добавь VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY

### Vercel
1. `npm i -g vercel && vercel`
2. Добавь переменные окружения в Dashboard

### GitHub Pages
Не рекомендуется — плохо работает с SPA роутингом.

---

## Шаг 6 — Edge Function (Telegram уведомления)

```bash
npm install -g supabase
supabase login
supabase link --project-ref ТВОЙ_PROJECT_REF
supabase functions deploy send-telegram
supabase secrets set TELEGRAM_BOT_TOKEN=ВАШ_ТОКЕН
supabase secrets set TELEGRAM_CHAT_ID=ВАШ_CHAT_ID
```

---

## Чеклист перед запуском

- [ ] `.env` создан с реальными ключами
- [ ] `players.sql` выполнен в Supabase
- [ ] `security.sql` выполнен в Supabase  ← самое важное
- [ ] Админ-пользователь создан в Supabase Auth
- [ ] Переменные окружения добавлены на хостинге
- [ ] Сайт открывается, `/admin/login` работает
