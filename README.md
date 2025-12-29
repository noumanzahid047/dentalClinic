# Dental Land - Clinic Management System

A comprehensive dental clinic management system with a stunning public portfolio and internal operations dashboard.

## Features

### Public Portfolio
- Modern, animated landing page
- Clinic information and services
- Doctor profiles
- Patient inquiry form

### Internal Dashboard (`/dashboard`)
- **Patient Management**: Register, search by phone/name, view history
- **Appointments**: Custom calendar with scheduling
- **Treatment Plans**: Track patient treatments
- **Prescriptions**: Upload and manage handwritten prescriptions
- **Invoicing**: Flexible billing with no predefined prices
- **Expenses**: Track daily and miscellaneous expenses
- **Staff Management**: Manage team members
- **Activity Log**: Complete audit trail of all actions
- **Analytics**: Dashboard with key metrics

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Storage**: Supabase Storage (for prescriptions)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod

## Setup

### 1. Clone and Install

```bash
cd dental-land
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Create storage buckets:
   - `prescriptions` (for prescription uploads)
   - `receipts` (for expense receipts)

### 3. Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Create First User

1. Go to Supabase Dashboard > Authentication > Users
2. Create a new user with email/password
3. After user is created, insert a staff record:

```sql
INSERT INTO staff (id, name, email, role)
VALUES ('user-uuid-here', 'Admin User', 'admin@dentalland.pk', 'admin');
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the portfolio.
Open [http://localhost:3000/login](http://localhost:3000/login) to access the dashboard.

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── dashboard/         # Protected dashboard pages
│   └── login/             # Auth page
├── components/
│   ├── appointments/      # Appointment components
│   ├── dashboard/         # Dashboard layout components
│   ├── expenses/          # Expense components
│   ├── invoices/          # Invoice components
│   ├── patients/          # Patient components
│   ├── portfolio/         # Public website components
│   ├── shared/            # Reusable components
│   └── ui/                # shadcn/ui components
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities and configs
│   ├── constants.ts       # App constants
│   ├── supabase/          # Supabase clients
│   └── utils.ts           # Utility functions
└── types/                 # TypeScript types
```

## Clinic Information

- **Name**: Dental Land
- **Address**: Jugnu Chowk, Abu Dhabi Rd, Rahim Yar Khan, 64200
- **Phone**: +92 333 3747403
- **Hours**: 9AM to 8PM

## Doctors

- Dr. Muhammad Abdullah (BDS, Baqai Medical University Karachi)
- Dr. Muhammad Ahmed (BDS, Baqai Medical University Karachi)
