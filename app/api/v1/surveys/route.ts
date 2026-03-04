import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { createSurveySchema } from '@/lib/validations/survey';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');
    const activeOnly = searchParams.get('activeOnly') === 'true';

    const where: any = {};
    if (eventId) where.eventId = eventId;
    if (activeOnly) where.isActive = true;

    const surveys = await prisma.survey.findMany({
      where,
      include: {
        event: { select: { title: true, slug: true } },
        _count: { select: { responses: true, questions: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ surveys });
  } catch (error) {
    console.error('Get surveys error:', error);
    return NextResponse.json({ error: 'Failed to fetch surveys' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { eventId, title, description, isAnonymous, closesAt, questions } = createSurveySchema.parse(body);

    const survey = await prisma.survey.create({
      data: {
        eventId,
        title,
        description,
        isAnonymous: isAnonymous ?? false,
        closesAt: closesAt ? new Date(closesAt) : undefined,
        questions: {
          create: questions.map((q, idx) => ({
            questionText: q.questionText,
            questionType: q.questionType,
            options: q.options || undefined,
            isRequired: q.isRequired ?? false,
            order: q.order ?? idx,
          })),
        },
      },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    return NextResponse.json({ survey }, { status: 201 });
  } catch (error: any) {
    console.error('Create survey error:', error);
    return NextResponse.json({ error: error.message || 'Failed to create survey' }, { status: 400 });
  }
}
