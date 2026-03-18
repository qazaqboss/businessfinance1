import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken } from '@/lib/jwt';
import { getClients, createClient } from '@/lib/data';

export async function GET(req: NextRequest) {
  try {
    const token = extractToken(req.headers.get('authorization'));
    if (!token) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload) return NextResponse.json({ success: false, error: 'Invalid token' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') ?? '1', 10);
    const limit = parseInt(searchParams.get('limit') ?? '20', 10);
    const search = searchParams.get('search') ?? '';
    const status = searchParams.get('status') ?? '';

    let clients = getClients(payload.orgId);

    if (search) {
      const q = search.toLowerCase();
      clients = clients.filter(
        (c) =>
          c.firstName.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          c.iin.includes(q) ||
          c.phone.includes(q)
      );
    }

    if (status) {
      clients = clients.filter((c) => c.status === status);
    }

    const total = clients.length;
    const pages = Math.ceil(total / limit);
    const start = (page - 1) * limit;
    const data = clients.slice(start, start + limit);

    return NextResponse.json({
      success: true,
      data,
      pagination: { page, limit, total, pages },
    });
  } catch (err) {
    console.error('Clients GET error:', err);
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
    const now = new Date().toISOString();

    const client = createClient({
      orgId: payload.orgId,
      iin: body.iin,
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone,
      email: body.email ?? null,
      city: body.city ?? null,
      address: body.address ?? null,
      employmentType: body.employmentType ?? 'EMPLOYED',
      monthlyIncome: body.monthlyIncome ?? 0,
      creditScore: body.creditScore ?? 500,
      riskGrade: body.riskGrade ?? 'C',
      status: 'ACTIVE',
      createdById: payload.id,
      notes: body.notes ?? null,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json({ success: true, data: client }, { status: 201 });
  } catch (err) {
    console.error('Clients POST error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
