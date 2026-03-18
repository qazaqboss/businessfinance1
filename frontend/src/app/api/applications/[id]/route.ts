import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getApplicationById, enrichApplication } from '@/lib/data';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const app = getApplicationById(params.id, payload.orgId);
    if (!app) return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: enrichApplication(app) });
  } catch (err) {
    console.error('Application GET error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
