import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { submitSurveyResponseSchema } from '@/lib/validations/survey';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;

    const survey = await prisma.survey.findUnique({
      where: { id },
      include: { questions: true },
    });

    if (!survey) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }

    if (!survey.isActive) {
      return NextResponse.json({ error: 'Survey is closed' }, { status: 400 });
    }

    if (survey.closesAt && new Date() > survey.closesAt) {
      return NextResponse.json({ error: 'Survey deadline has passed' }, { status: 400 });
    }

    // Check if user already responded (if not anonymous)
    if (!survey.isAnonymous && user) {
      const existingResponse = await prisma.surveyResponse.findFirst({
        where: { surveyId: id, userId: user.id },
      });
      if (existingResponse) {
        return NextResponse.json({ error: 'You have already submitted this survey' }, { status: 400 });
      }
    }

    const body = await request.json();
    const { answers } = submitSurveyResponseSchema.parse(body);

    // Validate required questions
    const requiredQuestionIds = survey.questions.filter(q => q.isRequired).map(q => q.id);
    const answeredQuestionIds = answers.map(a => a.questionId);
    const missingRequired = requiredQuestionIds.filter(id => !answeredQuestionIds.includes(id));

    if (missingRequired.length > 0) {
      return NextResponse.json({ error: 'All required questions must be answered' }, { status: 400 });
    }

    const response = await prisma.surveyResponse.create({
      data: {
        surveyId: id,
        userId: survey.isAnonymous ? undefined : user?.id,
        answers: {
          create: answers.map(a => ({
            questionId: a.questionId,
            answerText: a.answerText,
            answerValue: a.answerValue,
          })),
        },
      },
      include: { answers: true },
    });

    return NextResponse.json({ response, message: 'Survey submitted successfully' }, { status: 201 });
  } catch (error: any) {
    console.error('Submit survey error:', error);
    return NextResponse.json({ error: error.message || 'Failed to submit survey' }, { status: 400 });
  }
}
