# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Finanscım is a personal finance tracking application with .NET 8 backend and React frontend.

## Build Commands

### Backend
```bash
# Build entire solution
dotnet build

# Run API
dotnet run --project src/Finanscim.API

# Run with watch
dotnet watch run --project src/Finanscim.API
```

### Frontend
```bash
cd finanscim-web
npm install
npm run dev    # Development
npm run build  # Production build
```

### Docker
```bash
docker-compose up -d        # Start all services
docker-compose down         # Stop all services
docker-compose logs -f      # View logs
```

## Architecture

### Backend (Clean Architecture)
- **Domain** (`src/Finanscim.Domain`): Entities, Enums, Domain Events
- **Application** (`src/Finanscim.Application`): CQRS with MediatR, DTOs, Interfaces, Validators
- **Infrastructure** (`src/Finanscim.Infrastructure`): EF Core DbContext, RabbitMQ Consumers, Services
- **API** (`src/Finanscim.API`): Controllers, Middleware, DI Configuration

### Frontend (Feature-based)
- **app/**: Redux store configuration
- **features/**: Auth, Transactions, Categories, Dashboard, Budgets (each with RTK Query API)
- **pages/**: Route components
- **layouts/**: MainLayout with sidebar navigation

## Key Patterns

- **CQRS**: Commands and Queries separated via MediatR
- **Result Pattern**: All handlers return `Result<T>` for consistent error handling
- **Event-Driven**: RabbitMQ with MassTransit for async operations (welcome emails, budget alerts)
- **RTK Query**: API caching and state management in frontend

## Database

- MySQL with EF Core
- Migrations: `dotnet ef migrations add <Name> --project src/Finanscim.Infrastructure --startup-project src/Finanscim.API`
- Update: `dotnet ef database update --project src/Finanscim.Infrastructure --startup-project src/Finanscim.API`

## API Endpoints

- Auth: `/api/auth/*` (register, login, refresh, me)
- Categories: `/api/categories` (CRUD)
- Transactions: `/api/transactions` (CRUD with filtering)
- Dashboard: `/api/dashboard`
- Budgets: `/api/budgets`
- Reports: `/api/reports/monthly`

## Environment Configuration

- Backend: `src/Finanscim.API/appsettings.json`
- Frontend: `finanscim-web/.env` (VITE_API_URL)
