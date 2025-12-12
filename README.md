# IB Vibe AI

AI-powered development platform that lets you create web applications by chatting with AI agents in real-time sandboxes.

## Features

- 🤖 AI-powered code generation with AI agents
- 💻 Real-time Next.js application development in E2B sandboxes
- 🔄 Live preview & code preview with split-pane interface
- 📁 File explorer with syntax highlighting and code theme
- 💬 Conversational project development with message history
- 🎯 Smart usage tracking and rate limiting
- 💳 Subscription management with pro features
- 🔐 Authentication with Clerk
- ⚙️ Background job processing with Inngest
- 🗃️ Project management and persistence

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS v4
- Shadcn/ui
- tRPC
- Prisma ORM
- PostgreSQL
- OpenAI, Anthropic or Grok
- E2B Code Interpreter
- Clerk Authentication
- Inngest
- Prisma
- Radix UI
- Lucide React

## Building E2B Template (REQUIRED)

Before running the application, you must build the E2B template that the AI agents use to create sandboxes.

**Prerequisites:**
- Docker must be installed and running (the template build command uses Docker CLI)

```bash
# Install E2B CLI
npm i -g @e2b/cli
# or
brew install e2b

# Login to E2B
e2b auth login

# Navigate to the sandbox template directory
cd sandbox-templates/nextjs

# Build the template (replace 'your-template-name' with your desired name)
e2b template build --name your-template-name --cmd "/compile_page.sh"
```

After building the template, update the template name in `src/inngest/functions.ts`:

```typescript
// Replace "ib-vibe-ai-nextjs" with your template name
const sandbox = await Sandbox.create("your-template-name");
```

## Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp env.example .env
# Fill in your API keys and database URL

# Set up database
npx prisma migrate dev # Enter name "init" for migration

# Start development server
npm run dev

# IMPORTANT: For Inngest functions to work, you need to run Inngest Dev Server
# In a separate terminal, run Inngest Dev Server (uses npx, no installation needed)
# For production builds, explicitly specify the URL:
npx inngest dev -u http://localhost:3000/api/inngest
```

## Environment Variables

Create a `.env` file with the following variables:

```bash
DATABASE_URL=""
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# OpenAI
OPENAI_API_KEY=""

# E2B
E2B_API_KEY=""

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=""
CLERK_SECRET_KEY=""
NEXT_PUBLIC_CLERK_SIGN_IN_URL="/sign-in"
NEXT_PUBLIC_CLERK_SIGN_UP_URL="/sign-up"
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL="/"
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL="/"
```

## Additional Commands

```bash
# Database
npm run postinstall        # Generate Prisma client
npx prisma studio          # Open database studio
npx prisma migrate dev     # Migrate schema changes
npx prisma migrate reset   # Reset database (Only for development)

# Build
npm run build          # Build for production
npm run start          # Start production server
npm run lint           # Run ESLint
```

## Production Deployment

For production builds (`npm run build` + `npm run start`), you need to:

1. **Set up Inngest Cloud** (recommended) or use Inngest Dev Server:
   - Sign up at https://app.inngest.com
   - Get your `INNGEST_SIGNING_KEY` from the dashboard
   - Add it to your environment variables

2. **Configure environment variables** for production:
   ```bash
   DATABASE_URL="your-production-database-url"
   NEXT_PUBLIC_APP_URL="https://your-domain.com"
   DEEPSEEK_API_KEY="your-deepseek-api-key"
   E2B_API_KEY="your-e2b-api-key"
   INNGEST_SIGNING_KEY="your-inngest-signing-key"
   # ... other variables
   ```

3. **Important**: Inngest functions run asynchronously in the background. 
   - When you send a message, it triggers an Inngest event
   - The function processes the request and saves the result to the database
   - The frontend polls for new messages using the `messages.getMany` query
   - Make sure your frontend is polling/refreshing to see new messages

4. **Check Inngest Dashboard** for function execution logs and errors

## Project Structure

- `src/app/` - Next.js app router pages and layouts
- `src/components/` - Reusable UI components and file explorer
- `src/modules/` - Feature-specific modules (projects, messages, usage)
- `src/inngest/` - Background job functions and AI agent logic
- `src/lib/` - Utilities and database client
- `src/trpc/` - tRPC router and client setup
- `prisma/` - Database schema and migrations
- `sandbox-templates/` - E2B sandbox configuration

## How It Works

1. **Project Creation**: Users create projects and describe what they want to build
2. **AI Processing**: Messages are sent to GPT-4 agents via Inngest background jobs
3. **Code Generation**: AI agents use E2B sandboxes to generate and test Next.js applications
4. **Real-time Updates**: Generated code and previews are displayed in split-pane interface
5. **File Management**: Users can browse generated files with syntax highlighting
6. **Iteration**: Conversational development allows for refinements and additions

---

Created by **Ivaylo Borisov**

- Email: [ivaylo@borisov.eu](mailto:ivaylo@borisov.eu)
- Facebook: [https://www.facebook.com/einsteineee/](https://www.facebook.com/einsteineee/)
- Instagram: [https://www.instagram.com/iborisov93/](https://www.instagram.com/iborisov93/)
