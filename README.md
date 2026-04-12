# CrabOS

CrabOS is an AI-powered Next.js application that brings autonomous email and calendar management to your workflow.

The platform uses Clerk for authentication, connects with Gmail and Google Calendar, and runs intelligent agent workflows that scan unread emails, extract tasks, draft replies, and schedule events.

## Features

- Secure user authentication with Clerk
- OAuth integration for Gmail and Google Calendar
- Autonomous email processing and priority categorization
- AI-generated task extraction and draft reply creation
- Calendar event creation from time-sensitive messages
- Dashboard status, onboarding progress, and agent run summaries

## Tech Stack

- Next.js 16
- React 19
- Clerk for authentication
- Google APIs for Gmail and Calendar
- Drizzle ORM for database access
- Tailwind CSS + shadcn/ui for styling
- Zod for schema validation

## Getting Started

### Install dependencies

```bash
npm install
```

### Local development

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Environment Variables

Create a `.env` file with the following values:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

You also need Clerk environment configuration for your project, including the published key and secret. Refer to the Clerk docs for setting up `CLERK_*` variables.

## Project Structure

- `app/` — Next.js App Router pages, layouts, and auth flows
- `components/` — reusable UI components and agent controls
- `db/` — Drizzle ORM schema and database query helpers
- `lib/` — Google API helpers, agent logic, and integration code
- `public/` — static assets
