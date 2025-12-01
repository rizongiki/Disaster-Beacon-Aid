import express, { Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticateToken, requireRole, AuthRequest } from '../utils/auth';

const router = express.Router();

const createDonationSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().default('USD'),
  description: z.string().optional(),
});

// Get all donations (filtered by user role)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const where: any = {};
    
    // Donors can only see their own donations
    if (req.userRole === 'DONOR') {
      where.donorId = req.userId;
    }
    // Admins and field agents can see all

    const donations = await prisma.donation.findMany({
      where,
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        packages: {
          include: {
            deliveryProof: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ donations });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get single donation
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const donation = await prisma.donation.findUnique({
      where: { id: req.params.id },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        packages: {
          include: {
            deliveryProof: true,
            createdBy: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    // Check permissions
    if (req.userRole === 'DONOR' && donation.donorId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ donation });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create donation (Donors only)
router.post('/', authenticateToken, requireRole('DONOR'), async (req: AuthRequest, res: Response) => {
  try {
    const { amount, currency, description } = createDonationSchema.parse(req.body);

    const donation = await prisma.donation.create({
      data: {
        donorId: req.userId!,
        amount,
        currency,
        description,
        status: 'PENDING',
      },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        packages: true,
      },
    });

    res.status(201).json({ donation });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update donation status (Admin only)
router.patch('/:id/status', authenticateToken, requireRole('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { status } = z.object({
      status: z.enum(['PENDING', 'APPROVED', 'REJECTED']),
    }).parse(req.body);

    const donation = await prisma.donation.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        donor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        packages: true,
      },
    });

    res.json({ donation });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
});

export default router;

