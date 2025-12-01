import express, { Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { authenticateToken, requireRole, AuthRequest } from '../utils/auth';

const router = express.Router();

const createDeliveryProofSchema = z.object({
  packageId: z.string().uuid(),
  photoUrl: z.string().url(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  notes: z.string().optional(),
});

// Get all delivery proofs
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const where: any = {};
    
    // Field agents can only see their own deliveries
    if (req.userRole === 'FIELD_AGENT') {
      where.agentId = req.userId;
    }

    const deliveryProofs = await prisma.deliveryProof.findMany({
      where,
      include: {
        package: {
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
          },
        },
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        submittedAt: 'desc',
      },
    });

    res.json({ deliveryProofs });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get single delivery proof
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const deliveryProof = await prisma.deliveryProof.findUnique({
      where: { id: req.params.id },
      include: {
        package: {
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
          },
        },
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!deliveryProof) {
      return res.status(404).json({ error: 'Delivery proof not found' });
    }

    // Check permissions
    if (req.userRole === 'FIELD_AGENT' && deliveryProof.agentId !== req.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ deliveryProof });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create delivery proof (Field Agent only)
router.post('/', authenticateToken, requireRole('FIELD_AGENT'), async (req: AuthRequest, res: Response) => {
  try {
    const { packageId, photoUrl, latitude, longitude, notes } = createDeliveryProofSchema.parse(req.body);

    // Verify package exists
    const package_ = await prisma.aidPackage.findUnique({
      where: { id: packageId },
    });

    if (!package_) {
      return res.status(404).json({ error: 'Package not found' });
    }

    // Check if delivery proof already exists
    const existingProof = await prisma.deliveryProof.findUnique({
      where: { packageId },
    });

    if (existingProof) {
      return res.status(400).json({ error: 'Delivery proof already exists for this package' });
    }

    // Create delivery proof
    const deliveryProof = await prisma.deliveryProof.create({
      data: {
        packageId,
        agentId: req.userId!,
        photoUrl,
        latitude,
        longitude,
        notes,
      },
      include: {
        package: {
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
          },
        },
        agent: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Update package status to DELIVERED
    await prisma.aidPackage.update({
      where: { id: packageId },
      data: { status: 'DELIVERED' },
    });

    res.status(201).json({ deliveryProof });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: error.message });
  }
});

export default router;

