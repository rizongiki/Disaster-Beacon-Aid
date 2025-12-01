# Project Structure

## Complete File Tree

```
aid-tracking/
├── README.md                 # Main documentation
├── SETUP.md                  # Detailed setup instructions
├── API_EXAMPLES.md           # API usage examples
├── PROJECT_STRUCTURE.md      # This file
├── .gitignore               # Git ignore rules
│
├── backend/                  # Express + TypeScript backend
│   ├── package.json
│   ├── tsconfig.json
│   ├── env.example           # Environment variables template
│   ├── .gitignore
│   │
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   │
│   └── src/
│       ├── index.ts          # Server entry point
│       │
│       ├── routes/           # API routes
│       │   ├── auth.ts       # Authentication (register, login)
│       │   ├── donations.ts  # Donation CRUD
│       │   ├── packages.ts   # Package management + QR codes
│       │   ├── deliveries.ts # Delivery proof submission
│       │   └── upload.ts     # Photo upload to S3
│       │
│       └── utils/            # Utility functions
│           ├── prisma.ts     # Prisma client singleton
│           ├── auth.ts       # JWT authentication middleware
│           ├── s3.ts         # AWS S3 upload functions
│           └── qr.ts         # QR code generation
│
└── frontend/                 # Next.js 14 frontend
    ├── package.json
    ├── tsconfig.json
    ├── next.config.js
    ├── tailwind.config.ts
    ├── postcss.config.js
    ├── middleware.ts         # Next.js middleware
    ├── env.example           # Environment variables template
    ├── .gitignore
    │
    ├── app/                  # Next.js app directory
    │   ├── layout.tsx        # Root layout with AuthProvider
    │   ├── page.tsx          # Home page
    │   ├── globals.css       # Global styles
    │   │
    │   ├── login/
    │   │   └── page.tsx      # Login page
    │   │
    │   ├── register/
    │   │   └── page.tsx      # Registration page
    │   │
    │   ├── donor/
    │   │   └── dashboard/
    │   │       └── page.tsx  # Donor dashboard
    │   │
    │   ├── admin/
    │   │   └── dashboard/
    │   │       └── page.tsx  # Admin dashboard
    │   │
    │   └── agent/
    │       └── scanner/
    │           └── page.tsx  # QR scanner + delivery form
    │
    ├── components/
    │   └── Layout.tsx        # Reusable layout component
    │
    ├── contexts/
    │   └── AuthContext.tsx   # Authentication context
    │
    └── lib/
        └── api.ts            # Axios API client
```

## Key Features by Component

### Backend Routes

**auth.ts**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

**donations.ts**
- `GET /api/donations` - List donations (role-filtered)
- `GET /api/donations/:id` - Get single donation
- `POST /api/donations` - Create donation (Donor only)
- `PATCH /api/donations/:id/status` - Update status (Admin only)

**packages.ts**
- `GET /api/packages` - List all packages
- `GET /api/packages/:id` - Get single package
- `GET /api/packages/qr/:qrCode` - Get package by QR code
- `POST /api/packages` - Create package with QR (Admin only)
- `PATCH /api/packages/:id/status` - Update status (Admin only)

**deliveries.ts**
- `GET /api/deliveries` - List delivery proofs
- `GET /api/deliveries/:id` - Get single delivery proof
- `POST /api/deliveries` - Submit delivery proof (Field Agent only)

**upload.ts**
- `POST /api/upload/photo` - Upload photo to S3

### Frontend Pages

**Home (/)**
- Landing page with login/register links
- Auto-redirects based on user role if logged in

**Login (/login)**
- Email/password login form
- Redirects to appropriate dashboard on success

**Register (/register)**
- User registration with role selection
- Supports Donor, Admin, Field Agent roles

**Donor Dashboard (/donor/dashboard)**
- Create donations
- View donation status
- View package status
- View delivery proofs with photos and locations

**Admin Dashboard (/admin/dashboard)**
- Approve/reject donations
- Create aid packages (auto-generates QR codes)
- View all packages
- Update package status

**Field Agent Scanner (/agent/scanner)**
- QR code scanner using camera
- Delivery proof form
- Photo upload
- GPS location capture
- Submit delivery proof

## Database Schema

### Models

1. **User**
   - Authentication and role management
   - Roles: DONOR, ADMIN, FIELD_AGENT

2. **Donation**
   - Created by donors
   - Status: PENDING, APPROVED, REJECTED
   - Links to multiple packages

3. **AidPackage**
   - Created by admins
   - Has unique QR code
   - Status: CREATED, IN_TRANSIT, DELIVERED
   - Links to donation and delivery proof

4. **DeliveryProof**
   - Created by field agents
   - Contains photo URL, GPS coordinates
   - Links to package and agent

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Storage**: AWS S3
- **Auth**: JWT (bcrypt for passwords)
- **QR**: qrcode npm package

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **QR Scanner**: html5-qrcode
- **Forms**: React Hook Form (ready for use)

## Data Flow

1. **Donor creates donation** → Status: PENDING
2. **Admin approves donation** → Status: APPROVED
3. **Admin creates package** → QR code auto-generated
4. **Field agent scans QR** → Fetches package details
5. **Field agent submits proof** → Uploads photo, GPS, notes
6. **Package status updates** → Status: DELIVERED
7. **Donor views proof** → Sees photo and location on dashboard

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Role-based access control (RBAC)
- Input validation with Zod
- CORS configuration
- SQL injection protection (Prisma)
- File type validation for uploads

## Environment Variables

### Backend
- `DATABASE_URL` - PostgreSQL connection
- `JWT_SECRET` - JWT signing secret
- `AWS_*` - S3 credentials
- `PORT` - Server port
- `FRONTEND_URL` - CORS origin

### Frontend
- `NEXT_PUBLIC_API_URL` - Backend API URL

