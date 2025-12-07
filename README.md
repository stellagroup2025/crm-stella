# Acme CRM - Modern B2B SaaS

A high-performance, minimalist CRM built for speed and UX excellence. Designed for Sales teams to manage Accounts, Contacts, and Deals with zero friction.

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Backend / Auth**: Supabase (PostgreSQL + RLS + Auth)
- **State Management**: Server Actions + React State (Server State preferred)
- **CRM Features**: Kanban Board (DnD), Data Tables (TanStack), optimistic updates.

## Features

- **Authentication**: Secure Login/Register via Supabase Auth.
- **Accounts**: Manage companies with filters and detailed views.
- **Contacts**: Track stakeholders linked to accounts.
- **Deals**: Visual Kanban board to track opportunities through the pipeline.
- **Security**: Row Level Security (RLS) ensures data isolation (Sales/Manager/Admin roles).
- **Responsive**: Mobile-first design.

## Project Structure

- `src/core`: Domain Entities and Interfaces (Clean Architecture - Domain Layer).
- `src/application`: Business Logic, Services, and Server Actions (Application Layer).
- `src/infrastructure`: External services (Supabase, Repositories).
- `src/ui`: UI Components (Presentation Layer).
- `src/app`: Next.js Routes and Pages.
- `supabase`: DB Migrations and Config.

## Getting Started

### Prerequisites

1. Node.js 18+
2. Supabase Project

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env.local` and fill in Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
   
### Database Setup

1. Run the migration SQL located in `supabase/migrations/*_initial_schema.sql` in your Supabase SQL Editor.
2. This will create all tables, RLS policies, and triggers.

### Running Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

Optimized for Vercel. Connect your repository and add environment variables.

## Quality & Architecture Decisions

See `QUALITY_CHECKLIST.md` for detailed breakdown of architectural decisions, UX choices, and performance optimizations.
