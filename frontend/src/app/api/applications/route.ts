import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getApplications, createApplication, enrichApplication, getClientById, runScoring } from '@/lib/data';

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

    let apps = getApplications(payload.orgId);

    if (status) apps = apps.filter((a) => a.status === status);
    if (clientId) apps = apps.filter((a) => a.clientId === clientId);

    const total = apps.length;
    const pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = apps
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(start, start + limit)
      .map(enrichApplication);

    return NextResponse.json({
      success: true,
      data,
      pagination: { page, limit, total, pages },
    });
  } catch (err) {
    console.error('Applications GET error:', err);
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
    const { clientId, amount, term, purpose } = body;

    if (!clientId || !amount || !term || !purpose) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    const client = getClientById(clientId, payload.orgId);
    if (!client) return NextResponse.json({ success: false, error: 'Client not found' }, { status: 404 });

    const scoring = runScoring(client, amount, term);
    const now = new Date().toISOString();

    let status = 'SUBMITTED';
    if (scoring.recommendation === 'APPROVE') status = 'APPROVED';
    else if (scoring.recommendation === 'MANUAL_REVIEW') status = 'MANUAL_REVIEW';
    else status = 'DECLINED';

    const app = createApplication({
      orgId: payload.orgId,
      clientId,
      assignedToId: null,
      amount,
      term,
      purpose,
      status,
      scoreTotal: scoring.total,
      scoreBreakdown: scoring.breakdown,
      decisionAt: status !== 'SUBMITTED' ? now : null,
      decisionById: status !== 'SUBMITTED' ? payload.id : null,
      decisionNotes: status === 'APPROVED'
        ? 'Автоматически одобрено скорингом.'
        : status === 'DECLINED'
        ? 'Автоматически отклонено скорингом.'
        : null,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, data: enrichApplication(app) }, { status: 201 });
  } catch (err) {
    console.error('Applications POST error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
