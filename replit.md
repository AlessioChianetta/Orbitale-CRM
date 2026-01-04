# SalesTracker Pro CRM System

## Overview

SalesTracker Pro is a comprehensive sales tracking and CRM (Customer Relationship Management) system built for managing daily sales activities, lead tracking, goal setting, and financial projections. The application helps sales professionals monitor their performance, manage leads, and optimize their sales processes through detailed analytics and customizable views.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state
- **UI Framework**: Radix UI components with Tailwind CSS
- **Forms**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with custom design system

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database ORM**: Drizzle ORM
- **Database**: PostgreSQL (Supabase)
- **Session Management**: Express sessions with PostgreSQL storage
- **File Uploads**: Multer for CSV lead imports
- **Environment**: Development uses tsx, production uses esbuild

### Database Design
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Centralized in `shared/schema.ts` for type safety
- **Connection**: Node-postgres with connection pooling
- **Migrations**: Drizzle Kit for schema management

## Key Components

### 1. User Management
- Basic authentication system
- User sessions with PostgreSQL storage
- Commercial user profiles with sales tracking

### 2. Daily Activity Tracking
- Call logging and response tracking
- Appointment scheduling and completion
- Demo scheduling and outcomes
- Sales closure tracking with revenue
- Time-based activity metrics

### 3. Lead Management (CRM)
- CSV import functionality for bulk lead upload
- Lead categorization and contact information
- Activity logging per lead (calls, appointments, demos)
- Status tracking through sales funnel
- Custom notes and interaction history

### 4. Goals and Performance
- Daily, monthly, and annual goal setting
- Real-time progress tracking against goals
- Conversion rate calculations
- Performance analytics and reporting

### 5. Custom Views and Filtering
- Dynamic filter system for lead segmentation
- Saved custom views for different use cases
- Advanced filtering by call status, appointment history, and lead characteristics

### 6. Financial Projections
- Revenue forecasting based on activity levels
- Conversion rate analysis
- Goal-based planning calculations
- Performance trend analysis

## Data Flow

### 1. Lead Import Process
1. CSV file upload via Multer
2. Server-side parsing and validation
3. Batch insert into leads table
4. Real-time UI updates via React Query

### 2. Activity Logging
1. Daily activity form submission
2. Server validation with Zod schemas
3. Database update via Drizzle ORM
4. Automatic recalculation of metrics and progress

### 3. Real-time Updates
1. Client-side queries with TanStack Query
2. Optimistic updates for better UX
3. Automatic cache invalidation
4. Error handling with toast notifications

## External Dependencies

### Database Service
- **Provider**: Supabase (PostgreSQL)
- **Connection**: Pooled connections via node-postgres
- **Environment Variables**: DATABASE_URL for connection string

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Production build optimization
- **Vite**: Development server with HMR
- **Tailwind CSS**: Utility-first styling

### UI Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **Date-fns**: Date manipulation and formatting
- **React Hook Form**: Form handling and validation

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js 20
- **Database**: PostgreSQL 16
- **Port**: 5000 (configurable)
- **Hot Reload**: Vite development server
- **Environment Loading**: Custom CommonJS loader for .env

### Production Build
1. **Frontend**: Vite builds to `dist/public`
2. **Backend**: ESBuild bundles server to `dist/index.js`
3. **Static Files**: Express serves built frontend
4. **Database**: Connection via environment variables

### Replit Configuration
- **Modules**: nodejs-20, web, postgresql-16
- **Run Command**: `npm run dev`
- **Build Command**: `npm run build`
- **Start Command**: `npm run start`
- **Port Mapping**: 5000 → 80

## Changelog

```
Changelog:
- June 23, 2025. Initial setup
- June 23, 2025. Completed major CRM improvements:
  * Lead list displays as vertical cards instead of grid layout
  * Added view selector dropdown for custom lead filters
  * Implemented full CRUD operations for leads (edit/delete functionality)
  * Dashboard auto-refreshes every 30 seconds
  * Fixed appointment double-counting in activity tracking
  * Enhanced lead cards with comprehensive contact information display
- July 01, 2025. Major CRM LEADS optimization:
  * Integrated advanced filtering system with 10+ filter types (opportunity status, call status, appointments, demos, activity, categories, dates)
  * Added intelligent duplicate detection during CSV import with 3 handling strategies (skip/update/create)
  * Created CRMFilters component for unified filter and view management
  * Implemented ImportCSVDialog for better import UX with duplicate preview
  * Fixed empty state messages to distinguish between no leads vs filtered results
  * Added lead duplicate tracking table in database schema
  * Created filtered leads API endpoint for real-time filtering
  * Integrated filter panel directly in CRM page (replaced separate views page)
  * Added filter summary badges and quick reset functionality
- August 09, 2025. Enhanced Lead Data Structure and API:
  * Added business_name field to separate contact person name from business name
  * Updated database schema with new business_name column (name = contact person, business_name = locale/business)
  * Modified CSV import format to support separate Name and Business Name columns
  * Enhanced all API endpoints (POST, PUT, GET) to handle business_name field
  * Created comprehensive API documentation with examples and curl commands
  * Implemented PUT /api/leads/:id endpoint for lead updates
  * Updated lead data validation and storage to support both contact and business information
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```