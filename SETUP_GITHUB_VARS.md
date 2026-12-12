# ⚠️ Вход в Админку Не Работает - Решение

## 🔍 Диагностика Проблемы

Проблема: **Supabase переменные не переданы в GitHub Actions build**

Это означает что:
- ❌ На GitHub репозитории переменные `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` **не установлены**
- ❌ Или они установлены как `Secrets`, а не как `Variables`
- ❌ Или они имеют неправильные имена

---

## ✅ Решение: Правильная Установка Переменных

### Шаг 1: Откройте Настройки GitHub репозитория

1. Откройте https://github.com/curatornames-ship-it/menutest.github.io
2. Нажмите на вкладку **Settings** (справа)

### Шаг 2: Перейдите в Secrets and Variables

1. В левом меню найдите **Secrets and variables**
2. Нажмите на **Actions**

### Шаг 3: Добавьте Переменные (не Secrets!)

**⚠️ ВАЖНО**: Используйте **Variables**, а не **Secrets**!

#### Добавьте переменную 1:
1. Нажмите **New repository variable**
2. **Name**: `NEXT_PUBLIC_SUPABASE_URL`
3. **Value**: `https://dksfhiwiwdjxndmgofai.supabase.co`
4. Нажмите **Add variable**

#### Добавьте переменную 2:
1. Нажмите **New repository variable** (ещё раз)
2. **Name**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. **Value**: `sb_publishable_6x6pzKtKZfwcEt9EV9eGhg_Bkcj9E5V`
4. Нажмите **Add variable**

### Шаг 4: Проверьте что Переменные Добавлены

1. На странице **Variables** должны быть видны обе переменные:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 🚀 Запустите Новую Сборку

После добавления переменных:

1. Перейдите на вкладку **Actions**
2. Выберите **Deploy to GitHub Pages**
3. Нажмите **Run workflow**
4. Выберите branch: **master**
5. Нажмите **Run workflow**

Сборка должна пересобраться с правильными переменными!

---

## ⏱️ Ожидание Деплоя

1. GitHub Actions будет собирать сайт (~2-3 минуты)
2. Затем деплоит на Pages (~1-2 минуты)
3. Всего: 5-10 минут

Проверьте статус на вкладке **Actions**.

---

## ✨ После Деплоя

Когда сборка завершится:

1. Откройте https://curatornames-ship-it.github.io/menutest.github.io/
2. Нажмите **"✏️ Редактор"**
3. Введите:
   - Email: `admin@admin.com`
   - Password: `admin123`
4. Нажмите **"Войти"**

**Должно работать! ✅**

---

## 🔧 Если Всё Ещё Не Работает

### Проверка 1: Переменные Добавлены?
- Settings → Secrets and variables → Actions
- Видны ли `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`?
- Если нет → добавьте их!

### Проверка 2: Правильные Значения?
- `NEXT_PUBLIC_SUPABASE_URL` должна быть `https://dksfhiwiwdjxndmgofai.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` должна быть `sb_publishable_6x6pzKtKZfwcEt9EV9eGhg_Bkcj9E5V`

### Проверка 3: Новая Сборка Запущена?
- Actions → Deploy to GitHub Pages
- Последняя сборка должна быть ПОСЛЕ добавления переменных
- Если нет → запустите вручную

### Проверка 4: Сборка Успешна?
- Статус последней сборки должен быть ✅ **Success**
- Если 🔴 **Failed** → посмотрите логи ошибок

---

## 📝 Шпаргалка

```
Repo: https://github.com/curatornames-ship-it/menutest.github.io
Site: https://curatornames-ship-it.github.io/menutest.github.io/

Variables (на GitHub):
- NEXT_PUBLIC_SUPABASE_URL = https://dksfhiwiwdjxndmgofai.supabase.co
- NEXT_PUBLIC_SUPABASE_ANON_KEY = sb_publishable_6x6pzKtKZfwcEt9EV9eGhg_Bkcj9E5V

Admin Login:
- Email: admin@admin.com
- Password: admin123
```

---

**Если проблема сохраняется, сообщите:**
1. Видны ли переменные на GitHub?
2. Какой статус у последней сборки?
3. Когда была добавлена переменная (до или после последней сборки)?
