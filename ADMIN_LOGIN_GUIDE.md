# 🔐 Руководство Входа в Админку

## Проблема: Вход в админку не работает

Если кнопка "Редактор" ничего не делает или появляется ошибка при входе, проверьте следующее:

---

## 🔍 Диагностика

### 1. Проверьте Supabase Переменные на GitHub

**На GitHub репозитории:**
1. Settings → Secrets and variables → Actions
2. Убедитесь что есть **две переменные**:
   - `NEXT_PUBLIC_SUPABASE_URL` (должна начинаться с `https://...supabase.co`)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (должна начинаться с `eyJ...`)
3. Если переменные есть, попробуйте пересохранить их (удалить и добавить заново)

### 2. Проверьте что Пользователь Создан в Supabase

**В Supabase:**
1. Откройте https://app.supabase.com
2. Выберите ваш проект
3. Перейдите **Authentication → Users**
4. Должен быть пользователь (admin@cafe.ru или любой другой email)
5. Если пользователя нет, создайте:
   - Нажмите **Add user**
   - Email: введите email (например, `admin@cafe.ru`)
   - Password: установите пароль
   - Нажмите **Create user**

### 3. Проверьте RLS Политики

**В Supabase SQL Editor выполните:**
```sql
-- Проверяем RLS для site_settings
SELECT * FROM pg_policies WHERE tablename = 'site_settings';
```

Если политик нет, выполните из `supabase-github-rls.sql`:
```sql
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Site settings are publicly readable" ON site_settings
  FOR SELECT USING (true);

CREATE POLICY "Only authenticated users can update settings" ON site_settings
  FOR UPDATE USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
```

---

## 🎯 Инструкция Входа

### Первый Раз:
1. Нажмите кнопку **"✏️ Редактор"** в шапке
2. Появится модальное окно **"🔐 Вход для редактора"**
3. Введите:
   - **Email**: тот который создали в Supabase Auth (например, `admin@cafe.ru`)
   - **Пароль**: пароль из Supabase Auth
4. Нажмите **"Войти"**

### После Успешного Входа:
- Кнопка "Редактор" станет активной
- Появятся кнопки **"⚙ Настройки"** и **"🚪 Выйти"**
- Карточки товаров получат кнопки редактирования ✏ и удаления ✕

---

## 🆘 Если Всё Ещё Не Работает

### Ошибка: "Неверный email или пароль"
- Проверьте правильность email (буквы, точки, тире)
- Проверьте пароль (учитывается регистр)
- Убедитесь что пользователь создан в Supabase Auth (не в обычной базе)

### Ошибка: Поле email пусто или не заполняется
- Это может быть проблема с браузером
- Попробуйте другой браузер или incognito режим
- Очистите кэш браузера (Ctrl+Shift+Delete)

### Ошибка: Кнопка "Редактор" не реагирует
- Проверьте консоль браузера (F12 → Console)
- Там должны быть ошибки которые подскажут в чём дело
- Если ошибка о Supabase — проверьте переменные GitHub

### Ошибка: "Failed to fetch" или ошибки CORS
- Это означает что Supabase недостижим с GitHub Pages
- Проверьте что URL Supabase правильный (должен быть https://...)
- Проверьте интернет соединение

---

## 📝 Шаги для Создания Пользователя (если нет)

1. **На GitHub:**
   - Settings → Secrets and variables → Actions
   - Запомните значения `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY`

2. **В Supabase:**
   - Откройте https://app.supabase.com
   - Выберите проект (должен быть с этим URL)
   - **Authentication → Users**
   - **Add user** → создайте пользователя с email и паролем

3. **Вернитесь на сайт:**
   - Откройте https://curatornames-ship-it.github.io/menutest.github.io/
   - Нажмите **"✏️ Редактор"**
   - Введите email и пароль
   - Должно работать! ✅

---

## 🔧 Локальное Тестирование

Если на GitHub Pages не работает, тестируйте локально:

```bash
# 1. Перейти в папку
cd C:\Users\Admin\Desktop\cafe-menu-github

# 2. Создать .env.local с правильными переменными
echo NEXT_PUBLIC_SUPABASE_URL=https://[ваш].supabase.co > .env.local
echo NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ... >> .env.local

# 3. Запустить dev сервер
npm run dev

# 4. Открыть http://localhost:3000
```

После этого на локальном сервере вход должен работать!

---

## ✅ Если Всё Работает

Отлично! Теперь вы можете:
- ✏️ Редактировать меню
- ➕ Добавлять/удалять товары
- 🏷️ Управлять категориями
- ⚙️ Редактировать контакты кофейни
- 📱 Загружать QR-код для контактов

Все изменения сохраняются в Supabase и показываются всем посетителям!

---

## 💡 Полезные Ссылки

- **Supabase Console**: https://app.supabase.com
- **GitHub Repo**: https://github.com/curatornames-ship-it/menutest.github.io
- **Сайт**: https://curatornames-ship-it.github.io/menutest.github.io/
- **GitHub Actions**: https://github.com/curatornames-ship-it/menutest.github.io/actions
