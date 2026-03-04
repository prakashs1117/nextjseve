import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // First fetch to check if anonymous
    const surveyCheck = await prisma.survey.findUnique({
      where: { id },
      select: { isAnonymous: true },
    });

    if (!surveyCheck) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }

    const survey = await prisma.survey.findUnique({
      where: { id },
      include: {
        event: { select: { title: true, slug: true } },
        questions: { orderBy: { order: 'asc' } },
        responses: {
          include: {
            answers: true,
            ...(surveyCheck.isAnonymous ? {} : { userId: true }),
          },
        },
      },
    });

    if (!survey) {
      return NextResponse.json({ error: 'Survey not found' }, { status: 404 });
    }

    // Calculate statistics per question
    const statistics = survey.questions.map(question => {
      const answers = survey.responses.flatMap(r =>
        r.answers.filter(a => a.questionId === question.id)
      );

      let stats: any = {
        questionId: question.id,
        questionText: question.questionText,
        questionType: question.questionType,
        totalResponses: answers.length,
      };

      if (['radio', 'checkbox'].includes(question.questionType)) {
        const options = question.options as string[] || [];
        stats.distribution = options.map(option => ({
          option,
          count: answers.filter(a => {
            if (question.questionType === 'checkbox') {
              return Array.isArray(a.answerValue) && a.answerValue.includes(option);
            }
            return a.answerText === option;
          }).length,
        }));
      } else if (['rating', 'scale'].includes(question.questionType)) {
        const values = answers.map(a => Number(a.answerValue || 0)).filter(v => !isNaN(v));
        stats.average = values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
        stats.min = Math.min(...values);
        stats.max = Math.max(...values);
      } else {
        stats.responses = answers.map(a => a.answerText);
      }

      return stats;
    });

    return NextResponse.json({
      survey: {
        id: survey.id,
        title: survey.title,
        description: survey.description,
        totalResponses: survey.responses.length,
      },
      statistics,
    });
  } catch (error) {
    console.error('Get survey results error:', error);
    return NextResponse.json({ error: 'Failed to fetch survey results' }, { status: 500 });
  }
}
