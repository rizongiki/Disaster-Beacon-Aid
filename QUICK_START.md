# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL installed and running
- AWS account (for S3)

## Step 1: Database Setup

Create a PostgreSQL database:

```bash
createdb aid_tracking
```

## Step 2: Backend Setup

```bash
cd backend
npm install
cp env.example .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/aid_tracking"
JWT_SECRET="change-this-in-production"
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-key"
AWS_SECRET_ACCESS_KEY="your-secret"
S3_BUCKET_NAME="your-bucket"
FRONTEND_URL="http://localhost:3000"
```

Initialize database:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

Start backend:
```bash
npm run dev
```

Backend runs on: http://localhost:3001

## Step 3: Frontend Setup

```bash
cd frontend
npm install
cp env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Start frontend:
```bash
npm run dev
```

Frontend runs on: http://localhost:3000

## Step 4: Create Test Users

Visit: http://localhost:3000/register

Create three users:
1. **Donor**: Email `donor@test.com`, Role: Donor
2. **Admin**: Email `admin@test.com`, Role: Admin
3. **Field Agent**: Email `agent@test.com`, Role: Field Agent

## Step 5: Test the Flow

1. **Login as Donor** → Create a donation
2. **Login as Admin** → Approve donation → Create package
3. **Login as Field Agent** → Scan QR code → Submit delivery proof
4. **Login as Donor** → View delivery proof

## Common Issues

**Port already in use:**
- Backend: Change `PORT` in `.env`
- Frontend: Change port: `npm run dev -- -p 3001`

**Database connection error:**
- Check PostgreSQL is running
- Verify connection string format
- Ensure database exists

**Camera not working:**
- Use HTTPS or localhost
- Grant browser camera permissions
- Try different browser

## Next Steps

- Read [README.md](./README.md) for full documentation
- See [API_EXAMPLES.md](./API_EXAMPLES.md) for API usage
- Check [SETUP.md](./SETUP.md) for detailed setup

Happy coding! 🚀

