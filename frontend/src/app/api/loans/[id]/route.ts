import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getLoanById, enrichLoan } from '@/lib/data';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const loan = getLoanById(params.id, payload.orgId);
    if (!loan) return NextResponse.json({ success: false, error: 'Loan not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: enrichLoan(loan) });
  } catch (err) {
    console.error('Loan GET error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
