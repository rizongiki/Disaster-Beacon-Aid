import express, { Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticateToken, requireRole, AuthRequest } from '../utils/auth';
import { generateQRCode } from '../utils/qr';

const router = express.Router();

const createPackageSchema = z.object({
  donationId: z.string().uuid(),
  description: z.string().optional(),
});

// Get all packages
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const packages = await prisma.aidPackage.findMany({
      include: {
        donation: {
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        deliveryProof: {
          include: {
            agent: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ packages });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get single package by ID
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const package_ = await prisma.aidPackage.findUnique({
      where: { id: req.params.id },
      include: {
        donation: {
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        deliveryProof: {
          include: {
            agent: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!package_) {
      return res.status(404).json({ error: 'Package not found' });
    }

    res.json({ package: package_ });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get package by QR code
router.get('/qr/:qrCode', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const package_ = await prisma.aidPackage.findUnique({
      where: { qrCode: req.params.qrCode },
      include: {
        donation: {
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        deliveryProof: true,
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!package_) {
      return res.status(404).json({ error: 'Package not found' });
    }

    res.json({ package: package_ });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create package (Admin only)
router.post('/', authenticateToken, requireRole('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { donationId, description } = createPackageSchema.parse(req.body);

    // Verify donation exists and is approved
    const donation = await prisma.donation.findUnique({
      where: { id: donationId },
    });

    if (!donation) {
      return res.status(404).json({ error: 'Donation not found' });
    }

    if (donation.status !== 'APPROVED') {
      return res.status(400).json({ error: 'Donation must be approved before creating packages' });
    }

    // Generate QR code
    const { qrCode, qrCodeImage } = await generateQRCode();

    // Create package with QR code
    const package_ = await prisma.aidPackage.create({
      data: {
        donationId,
        description,
        createdById: req.userId!,
        qrCode,
        qrCodeImage,
        status: 'CREATED',
      },
      include: {
        donation: {
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json({ package: package_ });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
});

// Update package status
router.patch('/:id/status', authenticateToken, requireRole('ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { status } = z.object({
      status: z.enum(['CREATED', 'IN_TRANSIT', 'DELIVERED']),
    }).parse(req.body);

    const package_ = await prisma.aidPackage.update({
      where: { id: req.params.id },
      data: { status },
      include: {
        donation: {
          include: {
            donor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        deliveryProof: true,
        createdBy: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.json({ package: package_ });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
});

export default router;

