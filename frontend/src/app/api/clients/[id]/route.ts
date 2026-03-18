import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getClientById, updateClient, getApplications, getLoans } from '@/lib/data';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const client = getClientById(params.id, payload.orgId);
    if (!client) return NextResponse.json({ success: false, error: 'Client not found' }, { status: 404 });

    const applications = getApplications(payload.orgId).filter((a) => a.clientId === params.id);
    const loans = getLoans(payload.orgId).filter((l) => l.clientId === params.id);

    return NextResponse.json({
      success: true,
      data: {
        ...client,
        applications,
        loans,
        _count: { applications: applications.length, loans: loans.length },
      },
    });
  } catch (err) {
    console.error('Client GET error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const body = await req.json();
    const updated = updateClient(params.id, payload.orgId, body);

    if (!updated) return NextResponse.json({ success: false, error: 'Client not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('Client PATCH error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const updated = updateClient(params.id, payload.orgId, { status: 'ARCHIVED' });
    if (!updated) return NextResponse.json({ success: false, error: 'Client not found' }, { status: 404 });

    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    console.error('Client DELETE error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
