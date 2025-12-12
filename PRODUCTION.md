# Production Build Guide

## Проблем: Не се връщат отговори при `npm run build` + `npm run start`

При production build, Inngest функциите се изпълняват асинхронно в background. Ето какво трябва да знаете:

## Решение 1: Използвайте Inngest Cloud (Препоръчително)

1. **Регистрирайте се в Inngest Cloud:**
   - Отидете на https://app.inngest.com
   - Създайте акаунт и ново приложение

2. **Вземете вашия Signing Key:**
   - В dashboard-а, отидете на Settings → Keys
   - Копирайте `Signing Key`

3. **Добавете environment variable:**
   ```bash
   INNGEST_SIGNING_KEY="вашият-signing-key"
   ```

4. **Конфигурирайте App URL:**
   ```bash
   NEXT_PUBLIC_APP_URL="https://your-domain.com"
   ```

5. **Синхронизирайте функциите:**
   - Inngest Cloud автоматично ще открие функциите ви
   - Или използвайте Inngest CLI: `npx inngest dev --sync`

## Решение 2: Използвайте Inngest Dev Server (за локално тестване)

Дори при production build, можете да използвате Inngest Dev Server:

```bash
# Терминал 1: Build и стартирайте production сървъра
npm run build
npm run start

# Терминал 2: Стартирайте Inngest Dev Server с правилния URL
npx inngest dev -u http://localhost:3000/api/inngest
```

Inngest Dev Server ще проксира заявките към вашия production сървър.
**Важно:** Винаги използвайте `-u` флага, за да посочите правилния URL на endpoint-а.

## Решение 3: Проверете дали frontend-ът polling-ва правилно

Frontend-ът автоматично проверява за нови съобщения на всеки 2 секунди (виж `messages-container.tsx`):

```typescript
refetchInterval: 2000, // Проверява на всеки 2 секунди
```

## Проверка на проблеми

1. **Проверете логовете на сървъра:**
   - При изпращане на съобщение, трябва да виждате: `🚀 Code agent function started`
   - Ако не виждате това, Inngest не извиква функцията

2. **Проверете дали endpoint-ът работи:**
   ```bash
   curl http://localhost:3000/api/inngest
   ```
   Трябва да получите JSON отговор от Inngest.

3. **Проверете environment variables:**
   - Уверете се, че `DEEPSEEK_API_KEY` е зададен
   - Уверете се, че `E2B_API_KEY` е зададен
   - Уверете се, че `DATABASE_URL` е зададен

4. **Проверете базата данни:**
   - Проверете дали се създават нови записи в таблицата `Message`
   - Ако има записи с `type: "ERROR"`, проверете съдържанието

## Често срещани проблеми

### Проблем: "DEEPSEEK_API_KEY is not set"
**Решение:** Добавете `DEEPSEEK_API_KEY` в `.env` файла или environment variables на платформата.

### Проблем: Inngest не извиква функциите
**Решение:** 
- При production: Използвайте Inngest Cloud
- При локално тестване: Стартирайте `inngest dev`

### Проблем: Функциите се изпълняват, но не се виждат резултатите
**Решение:** 
- Проверете дали frontend-ът polling-ва (refetchInterval: 2000)
- Проверете дали имате правилни права за достъп до базата данни
- Проверете логовете на сървъра за грешки

## Production Deployment Checklist

- [ ] `DEEPSEEK_API_KEY` е зададен
- [ ] `E2B_API_KEY` е зададен  
- [ ] `DATABASE_URL` е зададен
- [ ] `NEXT_PUBLIC_APP_URL` е зададен (за production domain)
- [ ] `INNGEST_SIGNING_KEY` е зададен (ако използвате Inngest Cloud)
- [ ] Inngest Cloud е конфигуриран или Inngest Dev Server работи
- [ ] Базата данни е достъпна
- [ ] E2B template `ib-vibe-ai-new` съществува

