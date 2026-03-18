import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../../middleware/auth';
import { AppError, RequestWithUser } from '../../types';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

// GET /api/loans
router.get('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as string | undefined;
    const clientId = req.query.clientId as string | undefined;

    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = { orgId };
    if (status && status !== 'ALL') where.status = status;
    if (clientId) where.clientId = clientId;

    const [total, loans] = await Promise.all([
      prisma.loan.count({ where }),
      prisma.loan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          client: { select: { firstName: true, lastName: true, iin: true } },
          _count: { select: { payments: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: loans,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/loans/:id
router.get('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const loan = await prisma.loan.findFirst({
      where: { id: req.params.id, orgId },
      include: {
        client: true,
        application: true,
        payments: {
          orderBy: { paidAt: 'desc' },
          include: { createdBy: { select: { firstName: true, lastName: true } } },
        },
      },
    });

    if (!loan) {
      throw new AppError('Loan not found', 404);
    }

    res.json({ success: true, data: loan });
  } catch (error) {
    next(error);
  }
});

// GET /api/loans/:id/schedule
router.get('/:id/schedule', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const loan = await prisma.loan.findFirst({
      where: { id: req.params.id, orgId },
    });

    if (!loan) {
      throw new AppError('Loan not found', 404);
    }

    const principal = parseFloat(loan.principalAmount.toString());
    const annualRate = parseFloat(loan.interestRate.toString());
    const monthlyRate = annualRate / 12;
    const term = loan.termMonths;

    // Annuity payment
    const monthlyPayment = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term));

    const schedule = [];
    let balance = principal;
    const startDate = new Date(loan.startDate);

    for (let i = 1; i <= term; i++) {
      const interest = balance * monthlyRate;
      const principalPart = monthlyPayment - interest;
      balance -= principalPart;

      const paymentDate = new Date(startDate);
      paymentDate.setMonth(paymentDate.getMonth() + i);

      schedule.push({
        period: i,
        paymentDate: paymentDate.toISOString().split('T')[0],
        payment: parseFloat(monthlyPayment.toFixed(2)),
        principal: parseFloat(principalPart.toFixed(2)),
        interest: parseFloat(interest.toFixed(2)),
        balance: parseFloat(Math.max(0, balance).toFixed(2)),
      });
    }

    res.json({ success: true, data: schedule });
  } catch (error) {
    next(error);
  }
});

// POST /api/loans/:id/close
router.post('/:id/close', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const loan = await prisma.loan.findFirst({
      where: { id: req.params.id, orgId },
    });

    if (!loan) {
      throw new AppError('Loan not found', 404);
    }

    if (loan.status !== 'ACTIVE') {
      throw new AppError('Only active loans can be closed', 400);
    }

    const updated = await prisma.loan.update({
      where: { id: loan.id },
      data: { status: 'PAID', outstandingBalance: 0 },
    });

    await prisma.auditLog.create({
      data: {
        orgId,
        userId: req.user!.id,
        action: 'CLOSE',
        entity: 'Loan',
        entityId: loan.id,
      },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
