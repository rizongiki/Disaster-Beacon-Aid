# Setup Guide

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install

# Copy environment file
cp env.example .env

# Edit .env with your database and AWS credentials
# DATABASE_URL=postgresql://user:password@localhost:5432/aid_tracking
# JWT_SECRET=your-secret-key
# AWS credentials...

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev --name init

# Start server
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Copy environment file
cp env.example .env.local

# Edit .env.local
# NEXT_PUBLIC_API_URL=http://localhost:3001/api

# Start dev server
npm run dev
```

## Database Setup

### PostgreSQL Installation

**macOS (Homebrew):**
```bash
brew install postgresql
brew services start postgresql
createdb aid_tracking
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo -u postgres createdb aid_tracking
```

**Windows:**
Download and install from [postgresql.org](https://www.postgresql.org/download/windows/)

### Database Connection String Format

```
postgresql://username:password@localhost:5432/aid_tracking?schema=public
```

## AWS S3 Setup

1. Create an AWS account
2. Create an S3 bucket
3. Create IAM user with S3 access
4. Get access key ID and secret access key
5. Update `.env` file with credentials:
   ```
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-key-id
   AWS_SECRET_ACCESS_KEY=your-secret-key
   S3_BUCKET_NAME=your-bucket-name
   ```

## Testing the Setup

### 1. Test Backend

```bash
# Health check
curl http://localhost:3001/api/health

# Register a user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User","role":"DONOR"}'
```

### 2. Test Frontend

1. Open http://localhost:3000
2. Register a new user
3. Login with your credentials
4. Try creating a donation (if logged in as donor)

## Creating Test Users

### Using Prisma Studio

```bash
cd backend
npx prisma studio
```

This opens a GUI at http://localhost:5555 where you can:
- View and edit database records
- Create test users directly in the database

### Using API

```bash
# Create Donor
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"donor@test.com","password":"password123","name":"John Donor","role":"DONOR"}'

# Create Admin
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123","name":"Admin User","role":"ADMIN"}'

# Create Field Agent
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"agent@test.com","password":"password123","name":"Field Agent","role":"FIELD_AGENT"}'
```

## Troubleshooting

### Backend won't start

- Check if PostgreSQL is running
- Verify DATABASE_URL in .env is correct
- Check if port 3001 is available
- Run `npx prisma generate` if Prisma errors occur

### Frontend won't start

- Check if backend is running on port 3001
- Verify NEXT_PUBLIC_API_URL in .env.local
- Delete `.next` folder and restart: `rm -rf .next && npm run dev`

### Database connection errors

- Verify PostgreSQL is running: `pg_isready`
- Check database exists: `psql -l`
- Verify connection string format

### S3 upload errors

- Verify AWS credentials are correct
- Check bucket name and region
- Ensure IAM user has PutObject permission

### QR scanner not working

- Ensure camera permissions are granted
- Try on HTTPS or localhost (required for camera access)
- Check browser console for errors

## Production Deployment

### Backend

1. Set `NODE_ENV=production` in environment
2. Build: `npm run build`
3. Run migrations: `npx prisma migrate deploy`
4. Start: `npm start`

### Frontend

1. Set production API URL in `.env.local`
2. Build: `npm run build`
3. Start: `npm start`

## Environment Variables Checklist

### Backend (.env)
- [ ] DATABASE_URL
- [ ] PORT (optional, defaults to 3001)
- [ ] NODE_ENV
- [ ] JWT_SECRET
- [ ] JWT_EXPIRES_IN (optional)
- [ ] AWS_REGION
- [ ] AWS_ACCESS_KEY_ID
- [ ] AWS_SECRET_ACCESS_KEY
- [ ] S3_BUCKET_NAME
- [ ] FRONTEND_URL

### Frontend (.env.local)
- [ ] NEXT_PUBLIC_API_URL

