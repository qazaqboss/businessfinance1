import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getPayments, getPaymentsByLoan, createPayment, enrichPayment, getLoanById } from '@/lib/data';

export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') ?? '1', 10);
    const limit = parseInt(searchParams.get('limit') ?? '20', 10);
    const loanId = searchParams.get('loanId') ?? '';

    let payments = loanId
      ? getPaymentsByLoan(loanId, payload.orgId)
      : getPayments(payload.orgId);

    payments = payments
      .slice()
      .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime());

    const total = payments.length;
    const pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = payments.slice(start, start + limit).map(enrichPayment);

    return NextResponse.json({
      success: true,
      data,
      pagination: { page, limit, total, pages },
    });
  } catch (err) {
    console.error('Payments GET error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const body = await req.json();
    const { loanId, amount, method, paidAt, notes } = body;

    if (!loanId || !amount) {
      return NextResponse.json({ success: false, error: 'loanId and amount are required' }, { status: 400 });
    }

    const loan = getLoanById(loanId, payload.orgId);
    if (!loan) return NextResponse.json({ success: false, error: 'Loan not found' }, { status: 404 });

    const monthlyRate = loan.interestRate / 12;
    const interest = parseFloat((loan.outstandingBalance * monthlyRate).toFixed(2));
    const principal = parseFloat(Math.min(amount - interest, loan.outstandingBalance).toFixed(2));
    const now = new Date().toISOString();

    const payment = createPayment({
      orgId: payload.orgId,
      loanId,
      amount,
      principal,
      interest,
      penalty: 0,
      method: method ?? 'BANK_TRANSFER',
      status: 'COMPLETED',
      paidAt: paidAt ?? now,
      notes: notes ?? null,
      createdById: payload.id,
      createdAt: now,
    });

    return NextResponse.json({ success: true, data: enrichPayment(payment) }, { status: 201 });
  } catch (err) {
    console.error('Payments POST error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
