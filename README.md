# License Management System - Backend

A production-grade NestJS backend for managing licenses, subscriptions, and customers with comprehensive API support for both web frontend and mobile SDKs.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)
- [Modules Overview](#modules-overview)
- [Authentication](#authentication)
- [Business Rules](#business-rules)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## Features

- ✅ **JWT Authentication** - Secure token-based authentication for frontend
- ✅ **API Key Authentication** - Separate authentication flow for SDKs
- ✅ **Role-Based Access Control** - Admin and Customer roles with proper guards
- ✅ **Subscription Lifecycle Management** - Complete workflow from request to expiration
- ✅ **Customer Management** - Full CRUD operations with soft deletes
- ✅ **Subscription Pack Management** - Create and manage subscription plans
- ✅ **Audit Logging** - Comprehensive audit trail for all actions
- ✅ **Rate Limiting** - Per API key rate limiting for SDK endpoints
- ✅ **Swagger Documentation** - Auto-generated API documentation
- ✅ **Data Validation** - Class-validator for request validation
- ✅ **Error Handling** - Global exception filters
- ✅ **Database Migrations** - Prisma migrations for schema management

## Tech Stack

- **Framework**: NestJS 10.x
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: TypeORM 0.3.x
- **Authentication**: JWT (Passport.js)
- **Documentation**: Swagger/OpenAPI
- **Validation**: class-validator, class-transformer
- **Rate Limiting**: @nestjs/throttler

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18.x or higher
- **npm** 9.x or higher (or yarn/pnpm)
- **PostgreSQL** 14.x or higher
- **Git** (for version control)

## Installation

1. **Clone the repository** (if applicable) or navigate to the backend directory:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create environment file**:
```bash
# Copy from example file
cp .env.example .env
```

4. **Configure environment variables** (see [Configuration](#configuration) section)

5. **Install dependencies** (if TypeORM packages are new):
```bash
npm install
```

## Configuration

Create a `.env` file in the backend root directory. You can copy from `.env.example` if it exists, or use the template below:

### Complete .env.example Template

```env
# ============================================
# License Management System - Backend
# Environment Configuration
# ============================================
# Copy this file to .env and update with your actual values
# DO NOT commit .env to version control

# ============================================
# Database Configuration
# ============================================
# PostgreSQL connection string
# Format: postgresql://username:password@host:port/database?schema=public
# Example: postgresql://postgres:mypassword@localhost:5432/license_management?schema=public
DATABASE_URL="postgresql://user:password@localhost:5432/license_management?schema=public"

# ============================================
# JWT Authentication Configuration
# ============================================
# Secret key for signing JWT tokens
# IMPORTANT: Use a strong, random string in production (minimum 32 characters)
# Generate with: openssl rand -base64 32
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars

# JWT token expiration time in seconds
# Default: 3600 (1 hour)
JWT_EXPIRES_IN=3600

# Secret key for refresh tokens (if implementing refresh token flow)
# Generate with: openssl rand -base64 32
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production

# Refresh token expiration time in seconds
# Default: 86400 (24 hours)
JWT_REFRESH_EXPIRES_IN=86400

# ============================================
# Application Configuration
# ============================================
# Server port
# Default: 8080
PORT=8080

# Environment mode: development, staging, production
NODE_ENV=development

# Frontend URL for CORS configuration
# Used to allow cross-origin requests from frontend
FRONTEND_URL=http://localhost:5173

# ============================================
# Rate Limiting Configuration
# ============================================
# Time window for rate limiting in seconds
# Default: 60 (1 minute)
THROTTLE_TTL=60

# Maximum number of requests per time window
# Default: 100 requests per minute
THROTTLE_LIMIT=100

# ============================================
# Optional: Logging Configuration
# ============================================
# Log level: error, warn, info, debug, verbose
# LOG_LEVEL=info

# ============================================
# Optional: Database Connection Pool
# ============================================
# Maximum number of database connections
# DB_POOL_MAX=10

# ============================================
# Optional: Email Configuration (if implementing email features)
# ============================================
# SMTP_HOST=smtp.gmail.com
# SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASS=your-app-password
# SMTP_FROM=noreply@example.com

# ============================================
# Optional: File Upload Configuration
# ============================================
# Maximum file size in bytes (e.g., 10485760 = 10MB)
# MAX_FILE_SIZE=10485760

# Upload directory path
# UPLOAD_DIR=./uploads

# ============================================
# Optional: Redis Configuration (if using Redis)
# ============================================
# REDIS_HOST=localhost
# REDIS_PORT=6379
# REDIS_PASSWORD=
# REDIS_DB=0

# ============================================
# Optional: Monitoring & Analytics
# ============================================
# Sentry DSN for error tracking
# SENTRY_DSN=

# Application name for monitoring
# APP_NAME=license-management-backend

# ============================================
# Production-Specific Settings
# ============================================
# Uncomment and configure for production:

# Trust proxy (for reverse proxy setups)
# TRUST_PROXY=true

# HTTPS configuration
# HTTPS_ENABLED=false
# SSL_CERT_PATH=/path/to/cert.pem
# SSL_KEY_PATH=/path/to/key.pem

# ============================================
# Security Settings
# ============================================
# Enable helmet security headers
# HELMET_ENABLED=true

# Allowed origins for CORS (comma-separated)
# CORS_ORIGINS=http://localhost:5173,https://yourdomain.com
```

### Environment Variables Explained

#### Required Variables

- **DATABASE_URL**: PostgreSQL connection string
  - Format: `postgresql://username:password@host:port/database?schema=public`
  - Example: `postgresql://postgres:mypassword@localhost:5432/license_management?schema=public`

- **JWT_SECRET**: Secret key for signing JWT tokens
  - **IMPORTANT**: Use a strong, random string in production (minimum 32 characters)
  - Generate with: `openssl rand -base64 32`
  - Never use default or weak secrets in production

- **JWT_EXPIRES_IN**: Token expiration time in seconds
  - Default: `3600` (1 hour)
  - Adjust based on security requirements

- **PORT**: Server port
  - Default: `8080`
  - Change if port is already in use

- **NODE_ENV**: Environment mode
  - Options: `development`, `staging`, `production`
  - Affects logging, error handling, and optimizations

- **FRONTEND_URL**: Frontend URL for CORS
  - Used to allow cross-origin requests
  - Development: `http://localhost:5173`
  - Production: `https://yourdomain.com`

#### Optional Variables

- **THROTTLE_TTL**: Rate limit time window (seconds)
- **THROTTLE_LIMIT**: Maximum requests per window
- **LOG_LEVEL**: Logging verbosity
- **DB_POOL_MAX**: Database connection pool size

### Creating .env File

```bash
# Copy example file (if exists)
cp .env.example .env

# Or create manually
touch .env
# Then add the variables above
```

### Environment-Specific Files

You can use different `.env` files for different environments:

- `.env` - Default (loaded in all cases)
- `.env.development` - Development overrides
- `.env.production` - Production overrides
- `.env.local` - Local overrides (gitignored)

## Database Setup

### 1. Create PostgreSQL Database

**Option 1: Using psql command line:**
```bash
# Connect to PostgreSQL (adjust username as needed)
psql -U postgres

# Create database
CREATE DATABASE license_management;

# Exit psql
\q
```

**Option 2: Using pgAdmin or another GUI tool:**
- Open pgAdmin
- Connect to your PostgreSQL server
- Right-click on "Databases" → "Create" → "Database"
- Name: `license_management`
- Click "Save"

**Option 3: Using SQL:**
```sql
CREATE DATABASE license_management;
```

**Important**: Make sure PostgreSQL is running before proceeding.

### 2. Run Migrations

```bash
npm run migration:run
```

This will:
- Create all tables
- Set up indexes
- Configure relationships
- Apply all pending migrations

**Note**: For development, TypeORM can auto-sync schema (configured in `database.module.ts`). In production, always use migrations.

### 3. Seed Database (Optional)

Populate the database with initial data:

```bash
npm run seed
```

This creates:
- Admin user: `admin@example.com` / `admin123`
- Customer user: `customer@example.com` / `customer123`
- Sample subscription packs (Premium, Basic, Pro)
- Sample subscription for the customer

### 4. Generate New Migration (When Schema Changes)

After modifying entities, generate a new migration:

```bash
npm run migration:generate -- -n MigrationName
```

Then run the migration:

```bash
npm run migration:run
```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

The server will start on `http://localhost:8080` with hot-reload enabled.

### Production Mode

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Debug Mode

```bash
npm run start:debug
```

## API Documentation

Once the server is running, access the Swagger documentation at:

**http://localhost:8080/api-docs**

The Swagger UI provides:
- Interactive API testing
- Request/response schemas
- Authentication testing
- Endpoint descriptions

### API Base URLs

- **Frontend APIs**: `/api/v1/**`
- **SDK APIs**: `/sdk/v1/**`
- **Public Auth**: `/api/admin/login`, `/api/customer/login`, `/api/customer/signup`

## Architecture

### Project Structure

```
backend/
├── src/
│   ├── auth/                 # Authentication module
│   │   ├── dto/             # Data transfer objects
│   │   ├── strategies/      # Passport strategies (JWT, Local)
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   ├── users/               # User management
│   ├── customers/           # Customer CRUD
│   ├── subscription-packs/  # Subscription pack management
│   ├── subscriptions/       # Subscription lifecycle
│   ├── api-keys/            # API key management for SDK
│   ├── sdk-api/             # SDK-specific endpoints
│   ├── audit-logs/          # Audit logging service
│   ├── dashboard/           # Dashboard data aggregation
│   ├── common/              # Shared utilities
│   │   ├── decorators/      # Custom decorators
│   │   ├── guards/          # Auth guards
│   │   ├── filters/         # Exception filters
│   │   └── dto/             # Common DTOs
│   ├── prisma/              # Prisma service
│   ├── app.module.ts        # Root module
│   ├── app.controller.ts
│   ├── app.service.ts
│   └── main.ts              # Application entry point
├── src/
│   ├── database/
│   │   ├── entities/        # TypeORM entities
│   │   ├── migrations/      # Database migrations
│   │   ├── data-source.ts   # TypeORM data source
│   │   ├── database.module.ts  # Database module
│   │   └── seed.ts          # Database seeder
├── .env.example             # Environment template
├── package.json
├── tsconfig.json
└── nest-cli.json
```

## Modules Overview

### 1. Auth Module

Handles authentication for both admin and customer users.

**Endpoints:**
- `POST /api/admin/login` - Admin login
- `POST /api/customer/login` - Customer login
- `POST /api/customer/signup` - Customer registration

**Features:**
- JWT token generation
- Password hashing with bcrypt
- Role-based authentication

### 2. Users Module

Manages user accounts (used internally by Auth module).

### 3. Customers Module

Full CRUD operations for customer management (Admin only).

**Endpoints:**
- `GET /api/v1/admin/customers` - List customers (with pagination & search)
- `POST /api/v1/admin/customers` - Create customer
- `GET /api/v1/admin/customers/:id` - Get customer details
- `PATCH /api/v1/admin/customers/:id` - Update customer
- `DELETE /api/v1/admin/customers/:id` - Soft delete customer

### 4. Subscription Packs Module

Manage subscription plans/packages (Admin only).

**Endpoints:**
- `GET /api/v1/admin/subscription-packs` - List packs
- `POST /api/v1/admin/subscription-packs` - Create pack
- `PATCH /api/v1/admin/subscription-packs/:id` - Update pack
- `DELETE /api/v1/admin/subscription-packs/:id` - Soft delete pack

**Pack Attributes:**
- Name, Description, SKU (unique), Price, Validity (1-12 months)

### 5. Subscriptions Module

Manages subscription lifecycle and assignments.

**Admin Endpoints:**
- `GET /api/v1/admin/subscriptions` - List all subscriptions
- `POST /api/v1/admin/subscriptions/:id/approve` - Approve request
- `POST /api/v1/admin/customers/:id/assign-subscription` - Assign subscription

**Customer Endpoints:**
- `GET /api/v1/customer/subscription` - Get current subscription
- `POST /api/v1/customer/subscription` - Request subscription
- `DELETE /api/v1/customer/subscription` - Deactivate subscription
- `GET /api/v1/customer/subscription-history` - Get history

### 6. API Keys Module

Manages API keys for SDK authentication.

**Features:**
- Generate unique API keys
- Validate API keys
- Track last usage
- Expiration support

### 7. SDK API Module

Lightweight endpoints optimized for mobile/desktop SDKs.

**Endpoints:**
- `POST /sdk/auth/login` - SDK authentication (generates API key)
- `GET /sdk/v1/subscription` - Get current subscription
- `POST /sdk/v1/subscription` - Request subscription
- `DELETE /sdk/v1/subscription` - Deactivate subscription
- `GET /sdk/v1/subscription/history` - Get history

### 8. Audit Logs Module

Tracks all system actions for compliance and debugging.

**Logged Actions:**
- User logins
- Customer CRUD operations
- Subscription state changes
- Admin actions
- SDK key usage

### 9. Dashboard Module

Aggregates data for admin dashboard.

**Endpoint:**
- `GET /api/v1/admin/dashboard` - Get dashboard statistics

## Authentication

### Frontend Authentication (JWT)

1. **Login** - User provides email/password
2. **Token Generation** - Server generates JWT with user info
3. **Token Storage** - Frontend stores token in localStorage
4. **Request Headers** - Frontend sends token in `Authorization: Bearer <token>`
5. **Token Validation** - JwtAuthGuard validates token on protected routes

### SDK Authentication (API Key)

1. **SDK Login** - Customer provides email/password via SDK
2. **API Key Generation** - Server generates unique API key
3. **Key Storage** - SDK stores key securely
4. **Request Headers** - SDK sends key in `X-API-Key: <key>`
5. **Key Validation** - ApiKeyGuard validates key and attaches user info

### Guards

- **JwtAuthGuard** - Validates JWT tokens for frontend routes
- **RolesGuard** - Enforces role-based access (Admin/Customer)
- **ApiKeyGuard** - Validates API keys for SDK routes

## Business Rules

### Subscription Lifecycle

1. **Requested** - Customer requests a subscription
2. **Approved** - Admin approves the request
3. **Active** - Admin assigns/activates the subscription
4. **Inactive** - Subscription deactivated by customer/admin
5. **Expired** - Subscription validity period ended

### Key Rules

1. **Single Active Subscription**: Only one active subscription per customer at any time
2. **Approval Required**: Customer requests require admin approval
3. **Automatic Expiration**: Subscriptions expire based on validity period
4. **Data Isolation**: Customers can only access their own data
5. **Soft Deletes**: Customers and packs are soft-deleted (not permanently removed)

## Testing

### Unit Tests

```bash
npm run test
```

### E2E Tests

```bash
npm run test:e2e
```

### Test Coverage

```bash
npm run test:cov
```

## Deployment

### Production Checklist

- [ ] Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET`
- [ ] Configure production database
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS for production frontend URL
- [ ] Set up SSL/TLS certificates
- [ ] Configure rate limiting appropriately
- [ ] Set up database backups
- [ ] Configure logging and monitoring
- [ ] Set up health check endpoints
- [ ] Review and update security headers

### Docker Deployment (Example)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npm", "run", "start:prod"]
```

### Environment-Specific Configuration

Use different `.env` files for different environments:
- `.env.development`
- `.env.staging`
- `.env.production`

## Troubleshooting

### Common Issues

#### 1. Database Connection Error

**Error**: `Can't reach database server`

**Solution**:
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Ensure database exists
- Check firewall settings

#### 2. Prisma Client Not Generated

**Error**: `@prisma/client did not initialize yet`

**Solution**:
```bash
npm run prisma:generate
```

#### 3. JWT Token Invalid

**Error**: `Unauthorized` or `Invalid token`

**Solution**:
- Verify `JWT_SECRET` matches between restarts
- Check token expiration
- Ensure token is sent in `Authorization` header

#### 4. CORS Errors

**Error**: `CORS policy blocked`

**Solution**:
- Update `FRONTEND_URL` in `.env`
- Check CORS configuration in `main.ts`

#### 5. Migration Errors

**Error**: Migration conflicts

**Solution**:
```bash
# Reset database (WARNING: Deletes all data)
npm run prisma:migrate reset

# Or create new migration
npm run prisma:migrate dev --name your_migration_name
```

### Debugging

Enable debug logging:

```bash
DEBUG=* npm run start:dev
```

Or use NestJS debug mode:

```bash
npm run start:debug
```

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [JWT Best Practices](https://jwt.io/introduction)

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation at `/api-docs`
3. Check audit logs for error details
4. Review application logs

## License

Proprietary - All rights reserved

