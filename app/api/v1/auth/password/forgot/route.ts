import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { forgotPasswordSchema } from '@/lib/validations/auth';
import { sendPasswordResetOTP } from '@/lib/email';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = forgotPasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { email } = validation.data;

    // Rate limiting
    const clientIP = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitKey = `password-reset:${clientIP}:${email}`;
    const rateLimit = checkRateLimit(rateLimitKey, RATE_LIMITS.PASSWORD_RESET);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many password reset requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Check if user exists and has a password (not OAuth-only)
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, password: true },
    });

    // Always return success to prevent email enumeration
    // But only send OTP if user exists with a password
    if (user && user.password) {
      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      // Store OTP in database with PASSWORD_RESET type
      await prisma.emailVerification.create({
        data: {
          email,
          otp,
          type: 'PASSWORD_RESET',
          expiresAt,
        },
      });

      // Send OTP email
      await sendPasswordResetOTP({ email, otp });
    }

    // Always return success message
    return NextResponse.json({
      message: 'If an account exists with this email, a password reset code has been sent.',
      expiresIn: 900, // 15 minutes in seconds
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
