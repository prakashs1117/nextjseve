import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { resetPasswordSchema } from '@/lib/validations/auth';
import { sendPasswordChanged } from '@/lib/email';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = resetPasswordSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { email, otp, newPassword } = validation.data;

    // Find valid OTP with PASSWORD_RESET type
    const verification = await prisma.emailVerification.findFirst({
      where: {
        email,
        otp,
        type: 'PASSWORD_RESET',
        expiresAt: {
          gt: new Date(),
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!verification) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        username: true,
        password: true,
      },
    });

    if (!user) {
      // Clean up OTP
      await prisma.emailVerification.delete({
        where: { id: verification.id },
      });

      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    if (!user.password) {
      // OAuth-only user - cannot reset password
      await prisma.emailVerification.delete({
        where: { id: verification.id },
      });

      return NextResponse.json(
        { error: 'This account uses social login. Password reset is not available.' },
        { status: 400 }
      );
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password, delete OTP, and delete all refresh tokens (force logout) in a transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      }),
      prisma.emailVerification.delete({
        where: { id: verification.id },
      }),
      prisma.refreshToken.deleteMany({
        where: { userId: user.id },
      }),
    ]);

    // Send confirmation email
    await sendPasswordChanged({ email, username: user.username });

    return NextResponse.json({
      message: 'Password reset successfully. You can now sign in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
