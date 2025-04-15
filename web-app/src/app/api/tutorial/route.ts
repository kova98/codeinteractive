import { PrismaClient } from '@prisma/client';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const prisma = new PrismaClient();
  const { searchParams } = new URL(request.url);
  const tutorialId = searchParams.get('tutorial');

  if (!tutorialId) {
    return new Response('Tutorial ID is required', { status: 400 });
  }

  try {
    const steps = await prisma.tutorialStep.findMany({
      where: {
        tutorialId: tutorialId,
      },
      orderBy: [{ chapter: 'asc' }, { part: 'asc' }],
    });

    // Extract unique chapters from steps
    const chapters = Array.from(new Set(steps.map((step) => step.chapter)))
      .map((chapterNum) => ({
        value: chapterNum,
        label: steps.find((s) => s.chapter === chapterNum)?.label.split(':')[0] ?? `Chapter ${chapterNum}`,
      }))
      .sort((a, b) => a.value - b.value);

    return Response.json({ steps, chapters });
  } catch (error) {
    console.error('Error fetching tutorial data:', error);
    return new Response('Error fetching tutorial data', { status: 500 });
  }
}
