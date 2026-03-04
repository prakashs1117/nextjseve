import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { registerVerifySchema } from '@/lib/validations/auth';
import { sendRegistrationConfirmation } from '@/lib/email';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = registerVerifySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { email, otp, username, password } = validation.data;

    // Find valid OTP with REGISTRATION type
    const verification = await prisma.emailVerification.findFirst({
      where: {
        email,
        otp,
        type: 'REGISTRATION',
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

    // Check if user already exists (in case of race condition)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      // Clean up OTP
      await prisma.emailVerification.delete({
        where: { id: verification.id },
      });

      return NextResponse.json(
        { error: 'Email or username already registered' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        emailVerifiedAt: new Date(),
      },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true,
      },
    });

    // Delete used OTP
    await prisma.emailVerification.delete({
      where: { id: verification.id },
    });

    // Send confirmation email
    await sendRegistrationConfirmation({ email, username });

    return NextResponse.json({
      message: 'Account created successfully',
      user,
    }, { status: 201 });
  } catch (error) {
    console.error('Registration verify error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
