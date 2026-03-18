import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../../middleware/auth';
import { AppError, RequestWithUser } from '../../types';

const router = Router();
const prisma = new PrismaClient();

const PAYMENT_METHODS = ['CASH', 'BANK_TRANSFER', 'ONLINE', 'CARD'] as const;

const createPaymentSchema = z.object({
  loanId: z.string(),
  amount: z.number().positive(),
  method: z.enum(PAYMENT_METHODS).optional().default('CASH'),
  paidAt: z.string().datetime().optional(),
  notes: z.string().optional().nullable(),
});

router.use(authenticate);

// GET /api/payments
router.get('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const loanId = req.query.loanId as string | undefined;

    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = { orgId };
    if (loanId) where.loanId = loanId;

    const [total, payments] = await Promise.all([
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        skip,
        take: limit,
        orderBy: { paidAt: 'desc' },
        include: {
          loan: {
            include: {
              client: { select: { firstName: true, lastName: true, iin: true } },
            },
          },
          createdBy: { select: { firstName: true, lastName: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: payments,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments
router.post('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const data = createPaymentSchema.parse(req.body);

    const loan = await prisma.loan.findFirst({
      where: { id: data.loanId, orgId },
    });

    if (!loan) {
      throw new AppError('Loan not found', 404);
    }

    if (loan.status !== 'ACTIVE') {
      throw new AppError('Loan is not active', 400);
    }

    const outstanding = parseFloat(loan.outstandingBalance.toString());
    const annualRate = parseFloat(loan.interestRate.toString());
    const monthlyRate = annualRate / 12;

    const interest = parseFloat((outstanding * monthlyRate).toFixed(2));
    let principal = parseFloat((data.amount - interest).toFixed(2));
    if (principal < 0) principal = 0;

    const newBalance = parseFloat(Math.max(0, outstanding - principal).toFixed(2));

    const currentNextPayment = loan.nextPaymentDate || new Date();
    const nextPaymentDate = new Date(currentNextPayment);
    nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

    const payment = await prisma.payment.create({
      data: {
        orgId,
        loanId: data.loanId,
        amount: data.amount,
        principal,
        interest,
        penalty: 0,
        method: data.method,
        status: 'COMPLETED',
        paidAt: data.paidAt ? new Date(data.paidAt) : new Date(),
        notes: data.notes ?? null,
        createdById: req.user!.id,
      },
    });

    const newStatus = newBalance <= 0 ? 'PAID' : 'ACTIVE';
    await prisma.loan.update({
      where: { id: data.loanId },
      data: {
        outstandingBalance: newBalance,
        status: newStatus,
        nextPaymentDate: newStatus === 'ACTIVE' ? nextPaymentDate : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        orgId,
        userId: req.user!.id,
        action: 'PAYMENT',
        entity: 'Payment',
        entityId: payment.id,
        metadata: JSON.stringify({ amount: data.amount, principal, interest, newBalance, loanStatus: newStatus }),
      },
    });

    res.status(201).json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

// GET /api/payments/:id
router.get('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const payment = await prisma.payment.findFirst({
      where: { id: req.params.id, orgId },
      include: {
        loan: {
          include: {
            client: { select: { firstName: true, lastName: true, iin: true } },
          },
        },
        createdBy: { select: { firstName: true, lastName: true } },
      },
    });

    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
});

export default router;
