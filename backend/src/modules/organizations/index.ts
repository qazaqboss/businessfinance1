import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize } from '../../middleware/auth';
import { AppError, RequestWithUser } from '../../types';

const router = Router();
const prisma = new PrismaClient();

const createOrgSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/),
  plan: z.string().optional().default('basic'),
  settings: z.record(z.unknown()).optional(),
});

const updateOrgSchema = createOrgSchema.partial();

// All routes require ADMIN
router.use(authenticate, authorize('ADMIN'));

// GET /api/organizations
router.get('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const organizations = await prisma.organization.findMany({
      include: { _count: { select: { users: true, clients: true, loans: true } } },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: organizations });
  } catch (error) {
    next(error);
  }
});

// POST /api/organizations
router.post('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const data = createOrgSchema.parse(req.body);

    const existing = await prisma.organization.findUnique({ where: { slug: data.slug } });
    if (existing) {
      throw new AppError('Organization with this slug already exists', 409);
    }

    const org = await prisma.organization.create({
      data: {
        name: data.name,
        slug: data.slug,
        plan: data.plan,
        settings: JSON.stringify(data.settings || {}),
      },
    });

    res.status(201).json({ success: true, data: org });
  } catch (error) {
    next(error);
  }
});

// GET /api/organizations/:id
router.get('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const org = await prisma.organization.findUnique({
      where: { id: req.params.id },
      include: {
        _count: { select: { users: true, clients: true, loans: true, applications: true } },
      },
    });

    if (!org) {
      throw new AppError('Organization not found', 404);
    }

    res.json({ success: true, data: org });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/organizations/:id
router.patch('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const data = updateOrgSchema.parse(req.body);

    const org = await prisma.organization.findUnique({ where: { id: req.params.id } });
    if (!org) {
      throw new AppError('Organization not found', 404);
    }

    const updated = await prisma.organization.update({
      where: { id: req.params.id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.slug && { slug: data.slug }),
        ...(data.plan && { plan: data.plan }),
        ...(data.settings && { settings: JSON.stringify(data.settings) }),
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
