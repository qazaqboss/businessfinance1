import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getApplicationById, updateApplication, enrichApplication } from '@/lib/data';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const app = getApplicationById(params.id, payload.orgId);
    if (!app) return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });

    if (app.status === 'APPROVED' || app.status === 'DECLINED') {
      return NextResponse.json({ success: false, error: 'Application already decided' }, { status: 400 });
    }

    const body = await req.json().catch(() => ({}));
    const now = new Date().toISOString();

    const updated = updateApplication(params.id, payload.orgId, {
      status: 'DECLINED',
      decisionAt: now,
      decisionById: payload.id,
      decisionNotes: body.notes ?? 'Заявка отклонена.',
      updatedAt: now,
    });

    return NextResponse.json({ success: true, data: enrichApplication(updated!) });
  } catch (err) {
    console.error('Decline error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
