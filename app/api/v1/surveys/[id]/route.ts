import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { updateSurveySchema } from '@/lib/validations/survey';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const survey = await prisma.survey.findUnique({
      where: { id },
      include: {
        event: { select: { title: true, slug: true } },
        questions: { orderBy: { order: 'asc' } },
        _count: { select: { responses: true } },
      },
    });

    if (!survey) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }

    return NextResponse.json({ survey });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch survey' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const data = updateSurveySchema.parse(body);

    const survey = await prisma.survey.update({
      where: { id },
      data: {
        ...data,
        closesAt: data.closesAt ? new Date(data.closesAt) : undefined,
      },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json({ survey });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update survey' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    await prisma.survey.delete({ where: { id } });

    return NextResponse.json({ message: 'Survey deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete survey' }, { status: 500 });
  }
}
