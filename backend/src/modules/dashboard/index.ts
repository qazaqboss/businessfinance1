import { Router, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../../middleware/auth';
import { RequestWithUser } from '../../types';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

// GET /api/dashboard/stats
router.get('/stats', async (req: RequestWithUser, res: Response, next: NextFunction) => {
  try {
    const orgId = req.user!.orgId;

    // Run all aggregations in parallel
    const [
      totalClients,
      activeClients,
      totalApplications,
      approvedApplications,
      declinedApplications,
      pendingApplications,
      totalLoans,
      activeLoans,
      paidLoans,
      defaultedLoans,
      loanAggregates,
      paymentAggregates,
      avgScoreResult,
    ] = await Promise.all([
      prisma.client.count({ where: { orgId } }),
      prisma.client.count({ where: { orgId, status: 'ACTIVE' } }),
      prisma.loanApplication.count({ where: { orgId } }),
      prisma.loanApplication.count({ where: { orgId, status: 'APPROVED' } }),
      prisma.loanApplication.count({ where: { orgId, status: 'DECLINED' } }),
      prisma.loanApplication.count({
        where: { orgId, status: { in: ['SUBMITTED', 'SCORING', 'MANUAL_REVIEW'] } },
      }),
      prisma.loan.count({ where: { orgId } }),
      prisma.loan.count({ where: { orgId, status: 'ACTIVE' } }),
      prisma.loan.count({ where: { orgId, status: 'PAID' } }),
      prisma.loan.count({ where: { orgId, status: 'DEFAULTED' } }),
      prisma.loan.aggregate({
        where: { orgId },
        _sum: { principalAmount: true, outstandingBalance: true },
        _avg: { principalAmount: true },
      }),
      prisma.payment.aggregate({
        where: { orgId, status: 'COMPLETED' },
        _sum: { amount: true },
      }),
      prisma.loanApplication.aggregate({
        where: { orgId, scoreTotal: { not: null } },
        _avg: { scoreTotal: true },
      }),
    ]);

    const totalDisbursed = parseFloat(loanAggregates._sum.principalAmount?.toString() || '0');
    const totalOutstanding = parseFloat(loanAggregates._sum.outstandingBalance?.toString() || '0');
    const avgLoanAmount = parseFloat(loanAggregates._avg.principalAmount?.toString() || '0');
    const totalCollected = parseFloat(paymentAggregates._sum.amount?.toString() || '0');
    const avgScore = Math.round(parseFloat(avgScoreResult._avg.scoreTotal?.toString() || '0'));

    const totalDecided = approvedApplications + declinedApplications;
    const approvalRate = totalDecided > 0 ? Math.round((approvedApplications / totalDecided) * 100) : 0;
    const collectionRate = totalDisbursed > 0 ? Math.round(((totalDisbursed - totalOutstanding) / totalDisbursed) * 100) : 0;

    // Monthly disbursements — last 12 months
    const now = new Date();
    const monthlyDisbursements = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);

      const result = await prisma.loan.aggregate({
        where: {
          orgId,
          disbursedAt: { gte: date, lt: nextDate },
        },
        _sum: { principalAmount: true },
        _count: true,
      });

      monthlyDisbursements.push({
        month: date.toLocaleString('ru', { month: 'short', year: '2-digit' }),
        amount: parseFloat(result._sum.principalAmount?.toString() || '0'),
        count: result._count,
      });
    }

    // Portfolio by risk grade
    const riskGrades = ['A', 'B', 'C', 'D', 'E', 'UNKNOWN'];
    const portfolioByRiskGrade = await Promise.all(
      riskGrades.map(async (grade) => {
        const result = await prisma.loan.aggregate({
          where: { orgId, client: { riskGrade: grade as 'A' | 'B' | 'C' | 'D' | 'E' | 'UNKNOWN' } },
          _sum: { principalAmount: true },
          _count: true,
        });
        return {
          grade,
          count: result._count,
          totalAmount: parseFloat(result._sum.principalAmount?.toString() || '0'),
        };
      })
    );

    // Application funnel
    const statuses = ['SUBMITTED', 'SCORING', 'MANUAL_REVIEW', 'APPROVED', 'DECLINED', 'CANCELLED'];
    const applicationFunnel = await Promise.all(
      statuses.map(async (status) => {
        const count = await prisma.loanApplication.count({
          where: { orgId, status: status as 'SUBMITTED' | 'SCORING' | 'MANUAL_REVIEW' | 'APPROVED' | 'DECLINED' | 'CANCELLED' },
        });
        return { status, count };
      })
    );

    // Recent applications
    const recentApplications = await prisma.loanApplication.findMany({
      where: { orgId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        client: { select: { firstName: true, lastName: true } },
      },
    });

    // Recent payments
    const recentPayments = await prisma.payment.findMany({
      where: { orgId },
      take: 5,
      orderBy: { paidAt: 'desc' },
      include: {
        loan: {
          include: {
            client: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });

    res.json({
      success: true,
      data: {
        totalClients,
        activeClients,
        totalApplications,
        approvedApplications,
        declinedApplications,
        pendingApplications,
        totalLoans,
        activeLoans,
        paidLoans,
        defaultedLoans,
        totalDisbursed,
        totalOutstanding,
        collectionRate,
        approvalRate,
        avgLoanAmount,
        avgScore,
        monthlyDisbursements,
        portfolioByRiskGrade: portfolioByRiskGrade.filter((g) => g.count > 0),
        applicationFunnel,
        recentApplications,
        recentPayments,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
