import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../../middleware/auth';
import { AppError, RequestWithUser } from '../../types';

const router = Router();
const prisma = new PrismaClient();

const EMPLOYMENT_TYPES = ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED'] as const;

const createClientSchema = z.object({
  iin: z.string().length(12).regex(/^\d{12}$/),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  phone: z.string().min(10).max(20),
  email: z.string().email().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  monthlyIncome: z.number().positive(),
  creditScore: z.number().min(0).max(1000).optional().default(0),
  notes: z.string().optional().nullable(),
});

const updateClientSchema = createClientSchema.partial();

router.use(authenticate);

// GET /api/clients
router.get('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string | undefined;
    const status = req.query.status as string | undefined;

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { orgId };
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { phone: { contains: search } },
        { iin: { contains: search } },
      ];
    }

    const [total, clients] = await Promise.all([
      prisma.client.count({ where }),
      prisma.client.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { loans: true, applications: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: clients,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/clients
router.post('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const data = createClientSchema.parse(req.body);

    const existing = await prisma.client.findFirst({
      where: { orgId, iin: data.iin },
    });
    if (existing) {
      throw new AppError('Client with this IIN already exists in your organization', 409);
    }

    const client = await prisma.client.create({
      data: {
        orgId,
        iin: data.iin,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        email: data.email ?? null,
        address: data.address ?? null,
        city: data.city ?? null,
        employmentType: data.employmentType,
        monthlyIncome: data.monthlyIncome,
        creditScore: data.creditScore ?? 0,
        notes: data.notes ?? null,
        createdById: req.user!.id,
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId,
        userId: req.user!.id,
        action: 'CREATE',
        entity: 'Client',
        entityId: client.id,
        metadata: JSON.stringify({ iin: client.iin }),
      },
    });

    res.status(201).json({ success: true, data: client });
  } catch (error) {
    next(error);
  }
});

// GET /api/clients/:id
router.get('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const client = await prisma.client.findFirst({
      where: { id: req.params.id, orgId },
      include: {
        applications: {
          orderBy: { createdAt: 'desc' },
          include: { assignedTo: { select: { firstName: true, lastName: true } } },
        },
        loans: {
          orderBy: { createdAt: 'desc' },
          include: { _count: { select: { payments: true } } },
        },
        createdBy: { select: { firstName: true, lastName: true } },
      },
    });

    if (!client) {
      throw new AppError('Client not found', 404);
    }

    res.json({ success: true, data: client });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/clients/:id
router.patch('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const data = updateClientSchema.parse(req.body);

    const client = await prisma.client.findFirst({ where: { id: req.params.id, orgId } });
    if (!client) {
      throw new AppError('Client not found', 404);
    }

    if (data.iin && data.iin !== client.iin) {
      const existing = await prisma.client.findFirst({ where: { orgId, iin: data.iin } });
      if (existing) {
        throw new AppError('Client with this IIN already exists', 409);
      }
    }

    const updateData: Record<string, unknown> = {};
    if (data.iin !== undefined) updateData.iin = data.iin;
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if ('email' in data) updateData.email = data.email ?? null;
    if ('address' in data) updateData.address = data.address ?? null;
    if ('city' in data) updateData.city = data.city ?? null;
    if (data.employmentType !== undefined) updateData.employmentType = data.employmentType;
    if (data.monthlyIncome !== undefined) updateData.monthlyIncome = data.monthlyIncome;
    if (data.creditScore !== undefined) updateData.creditScore = data.creditScore;
    if ('notes' in data) updateData.notes = data.notes ?? null;
    // Allow direct status update (e.g. blacklist)
    if (req.body.status !== undefined) updateData.status = req.body.status;

    const updated = await prisma.client.update({
      where: { id: req.params.id },
      data: updateData,
    });

    await prisma.auditLog.create({
      data: {
        orgId,
        userId: req.user!.id,
        action: 'UPDATE',
        entity: 'Client',
        entityId: updated.id,
        metadata: JSON.stringify(updateData),
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/clients/:id — soft delete (archive)
router.delete('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const client = await prisma.client.findFirst({ where: { id: req.params.id, orgId } });
    if (!client) {
      throw new AppError('Client not found', 404);
    }

    await prisma.client.update({
      where: { id: req.params.id },
      data: { status: 'ARCHIVED' },
    });

    await prisma.auditLog.create({
      data: {
        orgId,
        userId: req.user!.id,
        action: 'ARCHIVE',
        entity: 'Client',
        entityId: client.id,
      },
    });

    res.json({ success: true, message: 'Client archived successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
