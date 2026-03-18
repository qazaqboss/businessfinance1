import { NextRequest, NextResponse } from 'next/server';
import { getUserByEmail, getOrganization } from '@/lib/data';
import { signToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = getUserByEmail(email);

    if (!user || user.password !== password) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const org = getOrganization(user.orgId);

    const tokenPayload = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      orgId: user.orgId,
      organization: {
        id: org?.id ?? user.orgId,
        name: org?.name ?? '',
        slug: org?.slug ?? '',
      },
    };

    const token = signToken(tokenPayload);

    return NextResponse.json({
      success: true,
      data: {
        token,
        user: tokenPayload,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
