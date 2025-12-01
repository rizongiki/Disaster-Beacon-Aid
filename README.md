# Humanitarian Aid Tracking System

A full-stack application for tracking humanitarian aid deliveries from donation to delivery proof.

## Features

- **Donor Management**: Donors can create donations and track their status
- **Admin Dashboard**: Admins can approve donations and create aid packages with QR codes
- **QR Code Generation**: Automatic QR code generation for each package
- **Field Agent App**: Scan QR codes and submit delivery proof with photos and GPS location
- **Real-time Tracking**: Track package status from creation to delivery

## Tech Stack

- **Frontend**: Next.js 14 (TypeScript), Tailwind CSS
- **Backend**: Node.js + Express (TypeScript)
- **Database**: PostgreSQL + Prisma ORM
- **Storage**: AWS S3 for photos
- **Authentication**: JWT-based auth (can be extended to Clerk/Firebase)
- **QR Code**: html5-qrcode library for scanning

## Project Structure

```
aid-tracking/
├── backend/
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── utils/         # Utilities (auth, S3, QR, Prisma)
│   │   └── index.ts       # Entry point
│   ├── prisma/
│   │   └── schema.prisma  # Database schema
│   └── package.json
├── frontend/
│   ├── app/               # Next.js app directory
│   │   ├── donor/         # Donor pages
│   │   ├── admin/         # Admin pages
│   │   ├── agent/         # Field agent pages
│   │   └── ...
│   ├── components/        # Reusable components
│   ├── contexts/          # React contexts
│   ├── lib/               # API client
│   └── package.json
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- AWS S3 bucket (for photo storage)

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment file:
   ```bash
   cp env.example .env
   ```

4. Update `.env` with your configuration:
   - `DATABASE_URL`: PostgreSQL connection string
   - `JWT_SECRET`: A random secret key for JWT tokens
   - `AWS_*`: Your AWS S3 credentials
   - `PORT`: Backend port (default: 3001)

5. Set up database:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

6. Start development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment file:
   ```bash
   cp env.example .env.local
   ```

4. Update `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

5. Start development server:
   ```bash
   npm run dev
   ```

## Usage

### User Roles

1. **Donor**: Create donations and view status
2. **Admin**: Approve donations, create packages, manage packages
3. **Field Agent**: Scan QR codes and submit delivery proofs

### Workflow

1. **Donor** creates a donation
2. **Admin** approves the donation
3. **Admin** creates aid packages linked to the donation (QR codes auto-generated)
4. **Field Agent** scans QR code on package
5. **Field Agent** uploads delivery photo and GPS location
6. **Donor** can view delivery proof on dashboard

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Donations
- `GET /api/donations` - Get all donations (filtered by role)
- `GET /api/donations/:id` - Get single donation
- `POST /api/donations` - Create donation (Donor only)
- `PATCH /api/donations/:id/status` - Update donation status (Admin only)

### Packages
- `GET /api/packages` - Get all packages
- `GET /api/packages/:id` - Get single package
- `GET /api/packages/qr/:qrCode` - Get package by QR code
- `POST /api/packages` - Create package (Admin only)
- `PATCH /api/packages/:id/status` - Update package status (Admin only)

### Deliveries
- `GET /api/deliveries` - Get all delivery proofs
- `GET /api/deliveries/:id` - Get single delivery proof
- `POST /api/deliveries` - Submit delivery proof (Field Agent only)

### Upload
- `POST /api/upload/photo` - Upload delivery photo (multipart/form-data)

## Example API Calls

See [API_EXAMPLES.md](./API_EXAMPLES.md) for detailed examples.

## Development

### Backend Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:studio` - Open Prisma Studio

### Frontend Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Database Schema

### User
- id, email, name, role, password, timestamps

### Donation
- id, donorId, amount, currency, description, status, timestamps

### AidPackage
- id, donationId, qrCode, qrCodeImage, description, status, createdById, timestamps

### DeliveryProof
- id, packageId, agentId, photoUrl, latitude, longitude, notes, submittedAt

## Security Notes

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Role-based access control (RBAC)
- Input validation using Zod
- CORS configured for frontend origin

## Future Enhancements

- Integration with Clerk/Firebase Auth
- Real-time notifications
- Email notifications for status updates
- Mobile apps (React Native)
- Analytics dashboard
- Blockchain integration for transparency

## License

ISC

