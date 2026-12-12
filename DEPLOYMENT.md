# 🚀 Инструкция по развёртыванию на GitHub Pages

## GitHub репозиторий

Проект загружен в репозиторий: https://github.com/curatornames-ship-it/menutest.github.io

**Тип сайта**: User/Organization site (базирается на domain `curatornames-ship-it.github.io`)

---

## ✅ Шаг 1: Настройка GitHub Pages

1. Откройте репозиторий на GitHub: https://github.com/curatornames-ship-it/menutest.github.io
2. Перейдите в **Settings → Pages**
3. В разделе **Build and deployment**:
   - **Source**: выберите **GitHub Actions**
4. Сохраните

---

## ✅ Шаг 2: Добавьте переменные GitHub Actions

1. В репозитории перейдите в **Settings → Secrets and variables → Actions**
2. Нажмите **New repository variable** и добавьте:

   **Переменная 1**: `NEXT_PUBLIC_SUPABASE_URL`
   - Значение: URL вашего Supabase проекта (например, `https://dksfhiwiwdjxndmgofai.supabase.co`)

   **Переменная 2**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Значение: Публичный ключ anon из Supabase (начинается с `eyJ...`)

> ⚠️ **Важно**: Используйте только **публичный ключ** (`anon` / `sb_publishable_...`), **никогда** не используйте `service_role` или `sb_secret_...`

---

## ✅ Шаг 3: Настройка Supabase

1. Откройте [Supabase Dashboard](https://supabase.com/dashboard)
2. Перейдите в **SQL Editor**
3. Выполните SQL из файла **`supabase-migration.sql`** (добавит новые поля для контактов)
4. Выполните SQL из файла **`supabase-github-rls.sql`** (добавит RLS-политики)
5. Перейдите в **Authentication → Users**
6. Создайте администратора: **Add user → Create new user**
   - Email: `admin@cafe.ru` (или другой)
   - Password: надёжный пароль

---

## ✅ Шаг 4: Автоматическое развёртывание

После выполнения шагов 1-3:

1. GitHub Actions автоматически запустит workflow при каждом пуше на ветку `master`
2. Сайт будет собран и опубликован на: **https://curatornames-ship-it.github.io/menutest.github.io/**

> 💡 Первая сборка может занять 5-10 минут. Последующие обновления происходят быстрее.

Чтобы запустить workflow вручную:
- Откройте репозиторий → **Actions**
- Нажмите на workflow **"Deploy to GitHub Pages"**
- Нажмите **"Run workflow"**

---

## 📝 Локальный запуск

Если нужно тестировать локально перед пушем:

```bash
cd cafe-menu-github

# Установите зависимости
npm install

# Скопируйте .env.example в .env.local и заполните переменные
cp .env.example .env.local

# Запустите dev сервер
npm run dev
```

Откройте http://localhost:3000 (или 3001, если 3000 занят)

---

## 🎯 Как использовать сайт

### Для посетителей:
- Кнопка **📞 Контакты** в шапке показывает контакты кофейни + QR-код

### Для администратора:
1. Нажмите **✏️ Редактор**
2. Введите Email и пароль администратора (см. Шаг 3)
3. Откройте **⚙ Настройки**
4. Отредактируйте:
   - Название кофейни
   - Контакты и QR-код
   - Другие настройки
5. Нажмите **💾 Сохранить**

---

## 🐛 Решение проблем

### GitHub Pages не обновляется
1. Проверьте, что переменные добавлены в **Settings → Secrets and variables → Actions**
2. Проверьте статус workflow: **Actions → Deploy to GitHub Pages**
3. Если ошибка в логе, исправьте код и запушьте снова

### Сайт показывает 404
1. GitHub Pages может требовать до 10 минут на первую сборку
2. Проверьте, что Settings → Pages → Source = **GitHub Actions**
3. Убедитесь, что branch = `master`

### Контакты не сохраняются
1. Проверьте, что Supabase переменные установлены правильно
2. Убедитесь, что SQL-миграции выполнены
3. Проверьте RLS-политики в Supabase: **Authentication → Policies**

---

## 📞 Финальные контакты

**URL сайта**: https://curatornames-ship-it.github.io/menutest.github.io/

**Репозиторий**: https://github.com/curatornames-ship-it/menutest.github.io

**Branching**: 
- `master` → автоматически собирается и публикуется на GitHub Pages

Готово! 🎉
