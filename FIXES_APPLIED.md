# Исправления проблемы "Failed to fetch" в ethers.js

## Проблема
Приложение падало с ошибкой `TypeError: Failed to fetch` при загрузке любой страницы. Ошибка возникала в ethers.js при попытке инициализации Web3Modal.

## Причина
1. **Отсутствовал файл `.env.local`** с переменными окружения
2. **Невалидный WalletConnect Project ID** - использовалось значение по умолчанию `'YOUR_PROJECT_ID'`
3. **Web3Modal пытался инициализироваться** с невалидным ID и падал при запросе к API WalletConnect
4. **Отсутствовала обработка ошибок** при недоступности Web3Modal

## Применённые исправления

### 1. Создан файл `/home/user/polysi/frontend/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=placeholder_get_real_id_from_walletconnect
```

### 2. Обновлен `frontend/src/providers/Web3Provider.tsx`
- ✅ Убрано значение по умолчанию `'YOUR_PROJECT_ID'`
- ✅ Добавлена проверка на валидность `projectId` перед инициализацией
- ✅ Обёрнут `createWeb3Modal` в try-catch для обработки ошибок
- ✅ Добавлены информативные предупреждения в консоль

**Изменения:**
```typescript
// Было:
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID';
createWeb3Modal({ ... }); // Всегда инициализировался

// Стало:
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;
if (projectId && projectId !== 'placeholder_get_real_id_from_walletconnect') {
  try {
    createWeb3Modal({ ... });
  } catch (error) {
    console.warn('Web3Modal initialization failed:', error);
  }
} else {
  console.warn('WalletConnect Project ID not configured');
}
```

### 3. Обновлен `frontend/src/hooks/useWeb3Wallet.ts`
- ✅ Добавлена проверка доступности Web3Modal hooks
- ✅ Graceful fallback если Web3Modal не инициализирован
- ✅ Информативные сообщения об ошибках для пользователя
- ✅ Новое поле в return: `web3ModalAvailable`

**Изменения:**
```typescript
// Добавлен try-catch вокруг Web3Modal hooks
try {
  const modal = useWeb3Modal();
  const account = useWeb3ModalAccount();
  const provider = useWeb3ModalProvider();
  // ...
} catch (error) {
  console.warn('Web3Modal hooks not available:', error);
  setWeb3ModalAvailable(false);
}

// Проверка перед использованием
if (!web3ModalAvailable || !open) {
  throw new Error('Wallet connection not available. Please configure NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID');
}
```

### 4. Обновлен `frontend/.env.example`
- ✅ Добавлены подробные инструкции по получению WalletConnect Project ID
- ✅ Указано, что это обязательный параметр для работы кошелька

## Как получить настоящий WalletConnect Project ID

### Шаг 1: Перейдите на WalletConnect Cloud
🔗 https://cloud.walletconnect.com

### Шаг 2: Создайте аккаунт или войдите
- Можно использовать GitHub
- Или email

### Шаг 3: Создайте новый проект
1. Нажмите "Create New Project"
2. Введите название: "PolySynapse" (или любое другое)
3. Выберите тип: "App"

### Шаг 4: Скопируйте Project ID
1. После создания проекта вы увидите **Project ID**
2. Скопируйте этот ID
3. Вставьте в `.env.local`:
```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_real_project_id_here
```

### Шаг 5: Перезапустите dev сервер
```bash
cd frontend
npm run dev
```

## Результат

### ✅ Теперь приложение:
1. **Загружается без ошибок** даже без валидного WalletConnect Project ID
2. **Показывает предупреждения в консоли** вместо падения
3. **Gracefully отключает wallet-функции** если Web3Modal недоступен
4. **Информирует пользователя** о необходимости настройки через toast-уведомления

### 🔧 Для полной функциональности:
- Получите настоящий WalletConnect Project ID
- Обновите `.env.local`
- Перезапустите dev сервер

### 📝 Примечание:
Даже без настоящего Project ID, приложение теперь **работает и не падает**. Wallet-функции просто будут недоступны до получения настоящего ID.

## Тестирование

### 1. Установите зависимости (если ещё не установлены):
```bash
cd /home/user/polysi
npm install
cd frontend
npm install
```

### 2. Запустите dev сервер:
```bash
cd frontend
npm run dev
```

### 3. Откройте в браузере:
```
http://localhost:3000
```

### 4. Проверьте:
- ✅ Страницы загружаются без ошибки "Failed to fetch"
- ✅ В консоли есть предупреждение о WalletConnect Project ID (это нормально)
- ✅ UI отображается корректно
- ❌ Кнопки подключения кошелька показывают сообщение о необходимости настройки (это ожидаемо)

## Файлы с изменениями

1. ✅ `frontend/.env.local` (создан)
2. ✅ `frontend/src/providers/Web3Provider.tsx` (обновлён)
3. ✅ `frontend/src/hooks/useWeb3Wallet.ts` (обновлён)
4. ✅ `frontend/.env.example` (обновлён)

## Коммит изменений

Все изменения готовы к коммиту в ветку:
```
claude/review-project-pages-011CV4NBFhwQLi9QsTMV6Wsw
```
