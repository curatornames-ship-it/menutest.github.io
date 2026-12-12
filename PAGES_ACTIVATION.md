# ⚠️ GitHub Pages Setup - Быстрое Включение

## 🔧 Как Активировать GitHub Pages

Сейчас GitHub Actions не может найти Pages конфигурацию. Нужно активировать вручную:

### Шаг 1: Откройте Settings репозитория
1. Откройте: https://github.com/curatornames-ship-it/menutest.github.io
2. Нажмите на вкладку **Settings** (справа сверху)

### Шаг 2: Перейдите в Pages
1. В левом меню найдите **Pages** (нижняя часть)
2. Нажмите на **Pages**

### Шаг 3: Активируйте GitHub Pages
1. **Build and deployment** раздел
2. **Source**: Выберите **GitHub Actions**
   - Это позволит GitHub Pages использовать результаты из workflow
3. Нажмите **Save** (если появится кнопка)

### Шаг 4: Добавьте переменные окружения
1. В левом меню найдите **Secrets and variables**
2. Нажмите на **Actions**
3. Нажмите **New repository variable** и добавьте:

**Переменная 1:**
```
Name: NEXT_PUBLIC_SUPABASE_URL
Value: https://[ваш-проект].supabase.co
```

**Переменная 2:**
```
Name: NEXT_PUBLIC_SUPABASE_ANON_KEY
Value: eyJ... (ваш публичный ключ anon из Supabase)
```

> ⚠️ **ВАЖНО**: Используйте только **публичный ключ** (`anon`), **НЕ** `service_role`!

### Шаг 5: Запустите Workflow вручную
1. Перейдите на вкладку **Actions**
2. В левом меню выберите **Deploy to GitHub Pages**
3. Нажмите **Run workflow**
4. Выберите branch **master**
5. Нажмите **Run workflow**

---

## ✅ Что Произойдёт

1. GitHub Actions запустит workflow `deploy.yml`
2. Next.js соберёт статический сайт
3. Результат загрузится в GitHub Pages
4. Сайт будет доступен через ~5-10 минут на:
   ```
   https://curatornames-ship-it.github.io/menutest.github.io/
   ```

---

## 🔍 Проверка Статуса

### Во время деплоя:
1. Откройте репозиторий
2. Нажмите на **Actions**
3. Смотрите статус **"Deploy to GitHub Pages"**:
   - 🟡 **In progress** = идёт сборка
   - 🟢 **Success** = готово!
   - 🔴 **Failed** = ошибка (посмотрите логи)

### После деплоя:
1. Перейдите в **Settings → Pages**
2. Должна появиться ссылка **"Visit site"**
3. Нажмите на неё

---

## 🆘 Если GitHub Actions Не Запускается

### Проблема: "No workflows found"

**Решение:**
1. Убедитесь, что файл `.github/workflows/deploy.yml` есть в репозитории
2. Проверьте, что он не пустой
3. Попробуйте пушить новый commit:
   ```bash
   git commit --allow-empty -m "Trigger workflow"
   git push
   ```

### Проблема: "Build failed"

**Решение:**
1. Откройте лог workflow (Actions → Deploy to GitHub Pages → failed run)
2. Ищите ошибку в логе
3. Обычно это означает:
   - Переменные `NEXT_PUBLIC_SUPABASE_URL` или `NEXT_PUBLIC_SUPABASE_ANON_KEY` не установлены
   - Или установлены неправильно

### Проблема: "GitHub Actions permissions denied"

**Решение:**
1. Перейдите в **Settings → Actions → General**
2. **Actions permissions**: Выберите **Allow all actions and reusable workflows**
3. Нажмите **Save**

---

## 📋 Финальный Чек-лист

- [ ] Settings → Pages → Source = **GitHub Actions**
- [ ] Settings → Secrets and variables → Actions добавлены переменные
- [ ] `.github/workflows/deploy.yml` существует в репозитории
- [ ] Actions permissions разрешены
- [ ] Workflow запущен вручную или произошёл пуш на `master`
- [ ] GitHub Actions shows ✅ успешно

---

## 🎯 После Всего Этого

Когда workflow успешно завершится:
1. Сайт будет доступен на GitHub Pages
2. При каждом пуше на `master` автоматически обновляется
3. Используйте как обычно! 🚀

**Готово!** 🎉
