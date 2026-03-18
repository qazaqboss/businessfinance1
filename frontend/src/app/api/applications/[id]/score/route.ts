import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getApplicationById, updateApplication, getClientById, runScoring, enrichApplication } from '@/lib/data';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const app = getApplicationById(params.id, payload.orgId);
    if (!app) return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });

    const client = getClientById(app.clientId, payload.orgId);
    if (!client) return NextResponse.json({ success: false, error: 'Client not found' }, { status: 404 });

    const scoring = runScoring(client, app.amount, app.term);
    const now = new Date().toISOString();

    let newStatus = app.status;
    if (app.status === 'SUBMITTED' || app.status === 'SCORING') {
      if (scoring.recommendation === 'APPROVE') newStatus = 'APPROVED';
      else if (scoring.recommendation === 'MANUAL_REVIEW') newStatus = 'MANUAL_REVIEW';
      else newStatus = 'DECLINED';
    }

    const updated = updateApplication(params.id, payload.orgId, {
      status: newStatus,
      scoreTotal: scoring.total,
      scoreBreakdown: scoring.breakdown,
      decisionAt: newStatus !== 'MANUAL_REVIEW' ? now : null,
      decisionById: newStatus !== 'MANUAL_REVIEW' ? payload.id : null,
      decisionNotes: newStatus === 'APPROVED'
        ? 'Одобрено скорингом.'
        : newStatus === 'DECLINED'
        ? 'Отклонено скорингом.'
        : null,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, data: enrichApplication(updated!) });
  } catch (err) {
    console.error('Score error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
