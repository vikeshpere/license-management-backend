# Database Setup Guide

## Quick Setup

### 1. Install PostgreSQL

If you don't have PostgreSQL installed:
- **Windows**: Download from [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)
- **macOS**: `brew install postgresql@14`
- **Linux**: `sudo apt-get install postgresql postgresql-contrib`

### 2. Start PostgreSQL Service

**Windows:**
```powershell
# Check if service is running
Get-Service postgresql*

# Start service if not running
Start-Service postgresql-x64-14  # Adjust version number
```

**macOS/Linux:**
```bash
# Start PostgreSQL
sudo service postgresql start
# or
brew services start postgresql@14
```

### 3. Create Database

Connect to PostgreSQL and create the database:

```bash
# Connect to PostgreSQL (default user is usually 'postgres')
psql -U postgres

# Or if you have a different user
psql -U your_username
```

Then run:
```sql
CREATE DATABASE license_management;
\q
```

### 4. Update .env File

Edit `backend/.env` and update the `DATABASE_URL`:

```env
# Replace with your actual PostgreSQL credentials
DATABASE_URL="postgresql://username:password@localhost:5432/license_management?schema=public"
```

**Common configurations:**

**Default PostgreSQL installation:**
```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/license_management?schema=public"
```

**If you set a custom user:**
```env
DATABASE_URL="postgresql://myuser:mypassword@localhost:5432/license_management?schema=public"
```

**If PostgreSQL is on a different port:**
```env
DATABASE_URL="postgresql://postgres:password@localhost:5433/license_management?schema=public"
```

### 5. Test Connection

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

If you see errors, check:
- PostgreSQL service is running
- Database name is correct
- Username and password are correct
- Port number is correct (default is 5432)

## Troubleshooting

### Error: "Authentication failed"

**Solution**: Check your username and password in `DATABASE_URL`

### Error: "Database does not exist"

**Solution**: Create the database first:
```sql
CREATE DATABASE license_management;
```

### Error: "Connection refused"

**Solution**: 
1. Check if PostgreSQL is running
2. Verify the port number (default: 5432)
3. Check firewall settings

### Error: "Role does not exist"

**Solution**: Create a PostgreSQL user:
```sql
CREATE USER myuser WITH PASSWORD 'mypassword';
ALTER USER myuser CREATEDB;
```

### Finding Your PostgreSQL Credentials

**Windows (if installed via installer):**
- Username is usually `postgres`
- Password was set during installation
- If you forgot, you may need to reset it

**macOS (Homebrew):**
- Usually no password by default
- Try: `DATABASE_URL="postgresql://your_username@localhost:5432/license_management?schema=public"`

**Linux:**
- Default user is usually your system user
- Or use `postgres` user: `sudo -u postgres psql`

## Alternative: Using Docker

If you prefer using Docker:

```bash
# Run PostgreSQL in Docker
docker run --name postgres-license \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=license_management \
  -p 5432:5432 \
  -d postgres:14

# Then use this DATABASE_URL:
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/license_management?schema=public"
```

## Next Steps

After database is set up:
1. Run migrations: `npm run prisma:migrate`
2. Seed database: `npm run prisma:seed`
3. Start server: `npm run start:dev`

