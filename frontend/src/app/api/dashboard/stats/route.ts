import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import {
  getClients,
  getApplications,
  getLoans,
  getPayments,
  enrichApplication,
  enrichPayment,
} from '@/lib/data';

export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const { orgId } = payload;
    const clients = getClients(orgId);
    const applications = getApplications(orgId);
    const loans = getLoans(orgId);
    const payments = getPayments(orgId);

    const activeClients = clients.filter((c) => c.status === 'ACTIVE').length;
    const approvedApps = applications.filter((a) => a.status === 'APPROVED').length;
    const declinedApps = applications.filter((a) => a.status === 'DECLINED').length;
    const pendingApps = applications.filter(
      (a) => a.status === 'SUBMITTED' || a.status === 'MANUAL_REVIEW' || a.status === 'SCORING'
    ).length;
    const activeLoans = loans.filter((l) => l.status === 'ACTIVE').length;
    const paidLoans = loans.filter((l) => l.status === 'PAID').length;
    const defaultedLoans = loans.filter((l) => l.status === 'DEFAULTED').length;

    const totalDisbursed = loans.reduce((sum, l) => sum + l.principalAmount, 0);
    const totalOutstanding = loans.reduce((sum, l) => sum + l.outstandingBalance, 0);
    const avgLoanAmount = loans.length > 0 ? totalDisbursed / loans.length : 0;

    const scoredApps = applications.filter((a) => a.scoreTotal !== null);
    const avgScore =
      scoredApps.length > 0
        ? scoredApps.reduce((sum, a) => sum + (a.scoreTotal ?? 0), 0) / scoredApps.length
        : 0;

    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
    const collectionRate =
      totalDisbursed > 0 ? Math.min(100, (totalPaid / totalDisbursed) * 100) : 0;
    const approvalRate =
      applications.length > 0 ? (approvedApps / applications.length) * 100 : 0;

    // Monthly disbursements — last 6 months
    const now = new Date();
    const monthlyDisbursements = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonthDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthLoans = loans.filter((l) => {
        const d = new Date(l.disbursedAt ?? l.startDate);
        return d >= monthDate && d < nextMonthDate;
      });
      const monthName = monthDate.toLocaleString('ru', { month: 'short', year: '2-digit' });
      monthlyDisbursements.push({
        month: monthName,
        amount: monthLoans.reduce((sum, l) => sum + l.principalAmount, 0),
        count: monthLoans.length,
      });
    }

    // Portfolio by risk grade
    const gradeMap: Record<string, { count: number; totalAmount: number }> = {};
    loans.forEach((l) => {
      // find client
      const clients2 = getClients(orgId);
      const client = clients2.find((c) => c.id === l.clientId);
      const grade = client?.riskGrade ?? 'UNKNOWN';
      if (!gradeMap[grade]) gradeMap[grade] = { count: 0, totalAmount: 0 };
      gradeMap[grade].count++;
      gradeMap[grade].totalAmount += l.principalAmount;
    });
    const portfolioByRiskGrade = Object.entries(gradeMap).map(([grade, v]) => ({
      grade,
      count: v.count,
      totalAmount: v.totalAmount,
    }));

    // Application funnel
    const funnelStatuses = ['SUBMITTED', 'MANUAL_REVIEW', 'APPROVED', 'DECLINED'];
    const applicationFunnel = funnelStatuses.map((status) => ({
      status,
      count: applications.filter((a) => a.status === status).length,
    }));

    // Recent applications (last 5)
    const recentApplications = applications
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map(enrichApplication);

    // Recent payments (last 5)
    const recentPayments = payments
      .slice()
      .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime())
      .slice(0, 5)
      .map(enrichPayment);

    return NextResponse.json({
      success: true,
      data: {
        totalClients: clients.length,
        activeClients,
        totalApplications: applications.length,
        approvedApplications: approvedApps,
        declinedApplications: declinedApps,
        pendingApplications: pendingApps,
        totalLoans: loans.length,
        activeLoans,
        paidLoans,
        defaultedLoans,
        totalDisbursed,
        totalOutstanding,
        collectionRate: parseFloat(collectionRate.toFixed(1)),
        approvalRate: parseFloat(approvalRate.toFixed(1)),
        avgLoanAmount: parseFloat(avgLoanAmount.toFixed(0)),
        avgScore: parseFloat(avgScore.toFixed(0)),
        monthlyDisbursements,
        portfolioByRiskGrade,
        applicationFunnel,
        recentApplications,
        recentPayments,
      },
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
