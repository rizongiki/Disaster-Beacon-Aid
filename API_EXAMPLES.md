# API Examples

This document provides example API calls for the Aid Tracking system.

## Base URL

- Development: `http://localhost:3001/api`
- Production: `https://your-domain.com/api`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Example Requests

### 1. Register a User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "donor@example.com",
    "password": "password123",
    "name": "John Doe",
    "role": "DONOR"
  }'
```

Response:
```json
{
  "user": {
    "id": "uuid",
    "email": "donor@example.com",
    "name": "John Doe",
    "role": "DONOR",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt-token-here"
}
```

### 2. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "donor@example.com",
    "password": "password123"
  }'
```

### 3. Create Donation (Donor)

```bash
curl -X POST http://localhost:3001/api/donations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "amount": 1000,
    "currency": "USD",
    "description": "Food aid for refugees"
  }'
```

Response:
```json
{
  "donation": {
    "id": "uuid",
    "donorId": "uuid",
    "amount": 1000,
    "currency": "USD",
    "description": "Food aid for refugees",
    "status": "PENDING",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "packages": []
  }
}
```

### 4. Get All Donations

```bash
curl -X GET http://localhost:3001/api/donations \
  -H "Authorization: Bearer <token>"
```

### 5. Approve Donation (Admin)

```bash
curl -X PATCH http://localhost:3001/api/donations/{donationId}/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin-token>" \
  -d '{
    "status": "APPROVED"
  }'
```

### 6. Create Package (Admin)

```bash
curl -X POST http://localhost:3001/api/packages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <admin-token>" \
  -d '{
    "donationId": "donation-uuid",
    "description": "Food package #1"
  }'
```

Response:
```json
{
  "package": {
    "id": "uuid",
    "donationId": "uuid",
    "qrCode": "package-uuid-random-string",
    "qrCodeImage": "data:image/png;base64,...",
    "description": "Food package #1",
    "status": "CREATED",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 7. Get Package by QR Code

```bash
curl -X GET http://localhost:3001/api/packages/qr/{qrCode} \
  -H "Authorization: Bearer <token>"
```

### 8. Upload Delivery Photo

```bash
curl -X POST http://localhost:3001/api/upload/photo \
  -H "Authorization: Bearer <token>" \
  -F "photo=@/path/to/photo.jpg"
```

Response:
```json
{
  "photoUrl": "https://bucket.s3.region.amazonaws.com/delivery-photos/user-id/uuid.jpg"
}
```

### 9. Submit Delivery Proof (Field Agent)

```bash
curl -X POST http://localhost:3001/api/deliveries \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <agent-token>" \
  -d '{
    "packageId": "package-uuid",
    "photoUrl": "https://bucket.s3.region.amazonaws.com/...",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "notes": "Delivered successfully to refugee camp"
  }'
```

Response:
```json
{
  "deliveryProof": {
    "id": "uuid",
    "packageId": "uuid",
    "agentId": "uuid",
    "photoUrl": "https://...",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "notes": "Delivered successfully to refugee camp",
    "submittedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### 10. Get Delivery Proofs

```bash
curl -X GET http://localhost:3001/api/deliveries \
  -H "Authorization: Bearer <token>"
```

## JavaScript/TypeScript Examples

### Using Axios

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Create donation
const createDonation = async (amount: number, currency: string) => {
  const response = await api.post('/donations', {
    amount,
    currency,
  });
  return response.data.donation;
};

// Upload photo
const uploadPhoto = async (file: File) => {
  const formData = new FormData();
  formData.append('photo', file);
  
  const response = await api.post('/upload/photo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.photoUrl;
};

// Submit delivery proof
const submitDeliveryProof = async (
  packageId: string,
  photoUrl: string,
  latitude: number,
  longitude: number
) => {
  const response = await api.post('/deliveries', {
    packageId,
    photoUrl,
    latitude,
    longitude,
  });
  return response.data.deliveryProof;
};
```

### Using Fetch API

```typescript
const API_URL = 'http://localhost:3001/api';

async function createDonation(amount: number, token: string) {
  const response = await fetch(`${API_URL}/donations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      amount,
      currency: 'USD',
    }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create donation');
  }
  
  const data = await response.json();
  return data.donation;
}

async function uploadPhoto(file: File, token: string) {
  const formData = new FormData();
  formData.append('photo', file);
  
  const response = await fetch(`${API_URL}/upload/photo`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });
  
  if (!response.ok) {
    throw new Error('Failed to upload photo');
  }
  
  const data = await response.json();
  return data.photoUrl;
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message here"
}
```

Common status codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Pagination (Future)

Pagination will be added in future versions:

```
GET /api/donations?page=1&limit=10
```

