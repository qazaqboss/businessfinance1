import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getLoans, enrichLoan } from '@/lib/data';

export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') ?? '1', 10);
    const limit = parseInt(searchParams.get('limit') ?? '20', 10);
    const status = searchParams.get('status') ?? '';
    const clientId = searchParams.get('clientId') ?? '';

    let loans = getLoans(payload.orgId);

    if (status) loans = loans.filter((l) => l.status === status);
    if (clientId) loans = loans.filter((l) => l.clientId === clientId);

    const total = loans.length;
    const pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = loans.slice(start, start + limit).map(enrichLoan);

    return NextResponse.json({
      success: true,
      data,
      pagination: { page, limit, total, pages },
    });
  } catch (err) {
    console.error('Loans GET error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
