import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';
import { authenticate, authorize } from '../../middleware/auth';
import { AppError, RequestWithUser } from '../../types';

const router = Router();
const prisma = new PrismaClient();

interface ScoreBreakdown {
  bki: { score: number; max: number; label: string };
  pti: { score: number; max: number; label: string };
  income: { score: number; max: number; label: string };
  employment: { score: number; max: number; label: string };
  amount: { score: number; max: number; label: string };
  term: { score: number; max: number; label: string };
}

function calculateScore(
  creditScore: number,
  monthlyIncome: number,
  employmentType: string,
  amount: number,
  term: number
): { total: number; breakdown: ScoreBreakdown; riskGrade: string } {
  // BKI/Credit Score (30% = 300pts)
  let bkiScore = 0;
  if (creditScore >= 700) bkiScore = 300;
  else if (creditScore >= 600) bkiScore = 225;
  else if (creditScore >= 500) bkiScore = 150;
  else if (creditScore >= 400) bkiScore = 75;

  // PTI Payment-to-Income (20% = 200pts)
  const monthlyPayment = (amount / term) * 1.2;
  const pti = monthlyPayment / monthlyIncome;
  let ptiScore = 0;
  if (pti <= 0.3) ptiScore = 200;
  else if (pti <= 0.4) ptiScore = 150;
  else if (pti <= 0.5) ptiScore = 100;
  else if (pti <= 0.6) ptiScore = 50;

  // Income Level (15% = 150pts)
  let incomeScore = 0;
  if (monthlyIncome >= 500000) incomeScore = 150;
  else if (monthlyIncome >= 300000) incomeScore = 112;
  else if (monthlyIncome >= 150000) incomeScore = 75;
  else if (monthlyIncome >= 80000) incomeScore = 37;

  // Employment (15% = 150pts)
  let employmentScore = 0;
  if (employmentType === 'EMPLOYED') employmentScore = 150;
  else if (employmentType === 'SELF_EMPLOYED') employmentScore = 100;
  else if (employmentType === 'RETIRED') employmentScore = 75;

  // Amount Risk (10% = 100pts)
  let amountScore = 0;
  if (amount <= 500000) amountScore = 100;
  else if (amount <= 1000000) amountScore = 75;
  else if (amount <= 2000000) amountScore = 50;
  else if (amount <= 5000000) amountScore = 25;

  // Term (10% = 100pts)
  let termScore = 0;
  if (term <= 12) termScore = 100;
  else if (term <= 24) termScore = 75;
  else if (term <= 36) termScore = 50;
  else termScore = 25;

  const total = bkiScore + ptiScore + incomeScore + employmentScore + amountScore + termScore;

  let riskGrade = 'E';
  if (total >= 800) riskGrade = 'A';
  else if (total >= 650) riskGrade = 'B';
  else if (total >= 500) riskGrade = 'C';
  else if (total >= 350) riskGrade = 'D';

  const breakdown: ScoreBreakdown = {
    bki: { score: bkiScore, max: 300, label: 'Кредитная история (BKI)' },
    pti: { score: ptiScore, max: 200, label: 'Долговая нагрузка (PTI)' },
    income: { score: incomeScore, max: 150, label: 'Уровень дохода' },
    employment: { score: employmentScore, max: 150, label: 'Тип занятости' },
    amount: { score: amountScore, max: 100, label: 'Риск суммы' },
    term: { score: termScore, max: 100, label: 'Срок кредита' },
  };

  return { total, breakdown, riskGrade };
}

const createAppSchema = z.object({
  clientId: z.string(),
  amount: z.number().positive(),
  term: z.number().int().min(1).max(120),
  purpose: z.string().min(5),
});

const decisionSchema = z.object({
  notes: z.string().optional(),
});

const assignSchema = z.object({
  userId: z.string(),
});

router.use(authenticate);

// GET /api/applications
router.get('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as string | undefined;
    const clientId = req.query.clientId as string | undefined;
    const assignedTo = req.query.assignedTo as string | undefined;

    const skip = (page - 1) * limit;
    const where: Record<string, unknown> = { orgId };
    if (status && status !== 'ALL') where.status = status;
    if (clientId) where.clientId = clientId;
    if (assignedTo) where.assignedToId = assignedTo;

    const [total, applications] = await Promise.all([
      prisma.loanApplication.count({ where }),
      prisma.loanApplication.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          client: { select: { firstName: true, lastName: true, iin: true } },
          assignedTo: { select: { firstName: true, lastName: true } },
          decisionBy: { select: { firstName: true, lastName: true } },
        },
      }),
    ]);

    res.json({
      success: true,
      data: applications,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/applications
router.post('/', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const data = createAppSchema.parse(req.body);

    const client = await prisma.client.findFirst({ where: { id: data.clientId, orgId } });
    if (!client) throw new AppError('Client not found', 404);
    if (client.status === 'BLACKLISTED') throw new AppError('Client is blacklisted', 403);

    const app = await prisma.loanApplication.create({
      data: {
        orgId,
        clientId: data.clientId,
        amount: data.amount,
        term: data.term,
        purpose: data.purpose,
        status: 'SUBMITTED',
      },
    });

    // Auto-score
    const { total, breakdown, riskGrade } = calculateScore(
      client.creditScore,
      parseFloat(client.monthlyIncome.toString()),
      client.employmentType,
      data.amount,
      data.term
    );

    let newStatus: string;
    if (total >= 700 && data.amount <= 2000000) {
      newStatus = 'APPROVED';
    } else if (total < 350 || data.amount > 10000000) {
      newStatus = 'DECLINED';
    } else {
      newStatus = 'MANUAL_REVIEW';
    }

    const isDecided = newStatus === 'APPROVED' || newStatus === 'DECLINED';
    const updated = await prisma.loanApplication.update({
      where: { id: app.id },
      data: {
        status: newStatus,
        scoreTotal: total,
        scoreBreakdown: JSON.stringify(breakdown),
        ...(isDecided && {
          decisionAt: new Date(),
          decisionById: req.user!.id,
          decisionNotes:
            newStatus === 'APPROVED'
              ? 'Автоматически одобрено по результатам скоринга'
              : 'Автоматически отклонено по результатам скоринга',
        }),
      },
      include: { client: { select: { firstName: true, lastName: true, iin: true } } },
    });

    // If auto-approved, create loan
    if (newStatus === 'APPROVED') {
      const rate = 0.24;
      const startDate = new Date();
      const endDate = new Date(startDate.getTime() + data.term * 30 * 24 * 60 * 60 * 1000);
      const monthlyRate = rate / 12;
      const monthlyPayment = (data.amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -data.term));

      await prisma.loan.create({
        data: {
          orgId,
          applicationId: app.id,
          clientId: data.clientId,
          principalAmount: data.amount,
          outstandingBalance: data.amount,
          interestRate: rate,
          termMonths: data.term,
          startDate,
          endDate,
          status: 'ACTIVE',
          nextPaymentDate: new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000),
          nextPaymentAmount: parseFloat(monthlyPayment.toFixed(2)),
          disbursedAt: new Date(),
        },
      });

      await prisma.client.update({
        where: { id: data.clientId },
        data: { riskGrade },
      });
    }

    await prisma.auditLog.create({
      data: {
        orgId,
        userId: req.user!.id,
        action: 'CREATE',
        entity: 'LoanApplication',
        entityId: app.id,
        metadata: JSON.stringify({ amount: data.amount, score: total }),
      },
    });

    res.status(201).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

// GET /api/applications/:id
router.get('/:id', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const app = await prisma.loanApplication.findFirst({
      where: { id: req.params.id, orgId },
      include: {
        client: true,
        assignedTo: { select: { id: true, firstName: true, lastName: true, role: true } },
        decisionBy: { select: { id: true, firstName: true, lastName: true } },
        loan: true,
      },
    });

    if (!app) throw new AppError('Application not found', 404);

    const result = {
      ...app,
      scoreBreakdown: app.scoreBreakdown ? JSON.parse(app.scoreBreakdown) : null,
    };

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
});

// POST /api/applications/:id/score
router.post('/:id/score', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    const app = await prisma.loanApplication.findFirst({
      where: { id: req.params.id, orgId },
      include: { client: true },
    });
    if (!app) throw new AppError('Application not found', 404);

    const { total, breakdown, riskGrade } = calculateScore(
      app.client.creditScore,
      parseFloat(app.client.monthlyIncome.toString()),
      app.client.employmentType,
      parseFloat(app.amount.toString()),
      app.term
    );

    const updated = await prisma.loanApplication.update({
      where: { id: app.id },
      data: { status: 'SCORING', scoreTotal: total, scoreBreakdown: JSON.stringify(breakdown) },
    });

    res.json({ success: true, data: { ...updated, scoreBreakdown: breakdown, riskGrade } });
  } catch (error) {
    next(error);
  }
});

// POST /api/applications/:id/approve
router.post(
  '/:id/approve',
  authorize('CREDIT_MANAGER', 'UNDERWRITER', 'ADMIN'),
  async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const orgId = req.user!.orgId;
      const { notes } = decisionSchema.parse(req.body);

      const app = await prisma.loanApplication.findFirst({
        where: { id: req.params.id, orgId },
      });
      if (!app) throw new AppError('Application not found', 404);
      if (app.status === 'APPROVED') throw new AppError('Application already approved', 400);
      if (app.status === 'DECLINED') throw new AppError('Cannot approve a declined application', 400);

      const updated = await prisma.loanApplication.update({
        where: { id: app.id },
        data: {
          status: 'APPROVED',
          decisionAt: new Date(),
          decisionById: req.user!.id,
          decisionNotes: notes || 'Одобрено кредитным менеджером',
        },
      });

      // Create loan if not already created
      const existingLoan = await prisma.loan.findUnique({ where: { applicationId: app.id } });
      if (!existingLoan) {
        const rate = 0.24;
        const amount = parseFloat(app.amount.toString());
        const startDate = new Date();
        const endDate = new Date(startDate.getTime() + app.term * 30 * 24 * 60 * 60 * 1000);
        const monthlyRate = rate / 12;
        const monthlyPayment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -app.term));

        await prisma.loan.create({
          data: {
            orgId,
            applicationId: app.id,
            clientId: app.clientId,
            principalAmount: amount,
            outstandingBalance: amount,
            interestRate: rate,
            termMonths: app.term,
            startDate,
            endDate,
            status: 'ACTIVE',
            nextPaymentDate: new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000),
            nextPaymentAmount: parseFloat(monthlyPayment.toFixed(2)),
            disbursedAt: new Date(),
          },
        });
      }

      await prisma.auditLog.create({
        data: {
          orgId,
          userId: req.user!.id,
          action: 'APPROVE',
          entity: 'LoanApplication',
          entityId: app.id,
          metadata: JSON.stringify({ notes }),
        },
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/applications/:id/decline
router.post(
  '/:id/decline',
  authorize('CREDIT_MANAGER', 'UNDERWRITER', 'ADMIN'),
  async (req: RequestWithUser, res: Response, next: NextFunction) => {
    try {
      const orgId = req.user!.orgId;
      const { notes } = decisionSchema.parse(req.body);

      const app = await prisma.loanApplication.findFirst({ where: { id: req.params.id, orgId } });
      if (!app) throw new AppError('Application not found', 404);
      if (app.status === 'APPROVED') throw new AppError('Cannot decline an approved application', 400);

      const updated = await prisma.loanApplication.update({
        where: { id: app.id },
        data: {
          status: 'DECLINED',
          decisionAt: new Date(),
          decisionById: req.user!.id,
          decisionNotes: notes || 'Отклонено кредитным менеджером',
        },
      });

      await prisma.auditLog.create({
        data: {
          orgId,
          userId: req.user!.id,
          action: 'DECLINE',
          entity: 'LoanApplication',
          entityId: app.id,
          metadata: JSON.stringify({ notes }),
        },
      });

      res.json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/applications/:id/assign
router.post('/:id/assign', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;
    const { userId } = assignSchema.parse(req.body);

    const app = await prisma.loanApplication.findFirst({ where: { id: req.params.id, orgId } });
    if (!app) throw new AppError('Application not found', 404);

    const assignee = await prisma.user.findFirst({ where: { id: userId, orgId } });
    if (!assignee) throw new AppError('User not found in organization', 404);

    const updated = await prisma.loanApplication.update({
      where: { id: app.id },
      data: { assignedToId: userId },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

export default router;
