# Debug Guide - Защо не се генерира код

## Стъпка по стъпка проверка

### 1. Проверете дали Inngest Dev Server вижда функциите

Отворете в браузъра: **http://localhost:8288**

Трябва да видите:
- Dashboard на Inngest
- Списък с функции (трябва да виждате "code-agent")
- Ако не виждате функциите, Inngest Dev Server не може да се свърже с вашия endpoint

### 2. Проверете дали endpoint-ът работи

```bash
curl http://localhost:3000/api/inngest
```

Трябва да получите JSON отговор с информация за функциите.

### 3. Проверете логовете на сървъра

Когато изпратите съобщение, проверете терминала където работи `npm run start`:

**Трябва да виждате:**
```
🚀 Code agent function started { projectId: '...' }
📦 Creating E2B sandbox...
✅ Sandbox created: ...
🤖 Running code agent network...
```

**Ако НЕ виждате тези логове:**
- Inngest не извиква функцията
- Проверете дали Inngest Dev Server е стартиран
- Проверете дали endpoint-ът `/api/inngest` е достъпен

### 4. Проверете логовете на Inngest Dev Server

В терминала където работи `npx inngest dev`, трябва да виждате:
- Когато се изпраща събитие
- Когато се изпълнява функция
- Грешки ако има такива

### 5. Проверете базата данни

```bash
npx prisma studio
```

Проверете таблицата `Message`:
- Има ли нови записи след изпращане на съобщение?
- Има ли записи с `type: "ERROR"`?
- Какво е съдържанието на тези записи?

### 6. Проверете environment variables

При production build, environment variables трябва да са налични:

```bash
# Проверете дали всички са зададени
echo $DEEPSEEK_API_KEY
echo $E2B_API_KEY
echo $DATABASE_URL
```

### 7. Тествайте изпращането на събитие ръчно

Създайте тестов скрипт:

```typescript
// test-inngest-event.ts
import { inngest } from "./src/inngest/client";

async function testEvent() {
  console.log("Изпращане на тестово събитие...");
  
  const result = await inngest.send({
    name: "code-agent/run",
    data: {
      value: "Create a simple hello world page",
      projectId: "test-project-id",
    },
  });
  
  console.log("Резултат:", result);
}

testEvent();
```

## Често срещани проблеми и решения

### Проблем: Не виждам логове "🚀 Code agent function started"
**Причина:** Inngest не извиква функцията
**Решение:** 
- Проверете дали Inngest Dev Server е стартиран
- Проверете дали endpoint-ът `/api/inngest` работи
- Проверете дали събитието се изпраща правилно

### Проблем: Виждам логове, но функцията се проваля
**Причина:** Грешка в изпълнението на функцията
**Решение:**
- Проверете логовете за конкретни грешки
- Проверете дали всички environment variables са зададени
- Проверете дали E2B template съществува

### Проблем: Функцията работи, но не виждам резултат в UI
**Причина:** Frontend не polling-ва правилно или има проблем с базата данни
**Решение:**
- Проверете дали frontend-ът polling-ва (refetchInterval: 2000)
- Проверете базата данни дали има нови записи
- Проверете конзолата на браузъра за грешки

