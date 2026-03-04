import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { verifyAccessToken } from '@/lib/jwt';
import { prisma } from '@/lib/prisma';

export interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
  role: 'USER' | 'ADMIN';
}

/**
 * Dual authentication: Supports both NextAuth session (web) and JWT bearer token (mobile)
 * Returns the authenticated user or null if not authenticated
 */
export async function getAuthenticatedUser(
  request: NextRequest
): Promise<AuthenticatedUser | null> {
  // 1. Try NextAuth session first (for web admin panel)
  try {
    const session = await auth();
    if (session?.user) {
      return {
        id: (session.user as any).id,
        email: session.user.email!,
        username: (session.user as any).username,
        role: (session.user as any).role,
      };
    }
  } catch (error) {
    console.error('Session auth error:', error);
  }

  // 2. Try JWT bearer token (for mobile API)
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = verifyAccessToken(token);

      if (payload && payload.userId) {
        const user = await prisma.user.findUnique({
          where: { id: payload.userId },
          select: {
            id: true,
            email: true,
            username: true,
            role: true,
          },
        });

        if (user) {
          return {
            id: user.id,
            email: user.email,
            username: user.username,
            role: user.role as 'USER' | 'ADMIN',
          };
        }
      }
    }
  } catch (error) {
    console.error('JWT auth error:', error);
  }

  return null;
}

/**
 * Require authentication (either session or JWT)
 * Returns authenticated user or NextResponse with error
 */
export async function requireAuth(
  request: NextRequest
): Promise<AuthenticatedUser | NextResponse> {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }
  return user;
}

/**
 * Require admin role (either session or JWT)
 * Returns authenticated admin user or NextResponse with error
 */
export async function requireAdmin(
  request: NextRequest
): Promise<AuthenticatedUser | NextResponse> {
  const authResult = await requireAuth(request);

  if (authResult instanceof NextResponse) {
    return authResult;
  }

  if (authResult.role !== 'ADMIN') {
    return NextResponse.json(
      { error: 'Admin access required' },
      { status: 403 }
    );
  }

  return authResult;
}
