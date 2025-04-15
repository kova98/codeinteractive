import { NextRequest } from 'next/server';
import { start, initCourse } from '@/lib/api-provider';

export async function POST(request: NextRequest) {
  try {
    const { action, courseId, userId } = await request.json();

    switch (action) {
      case 'start':
        const startResult = await start({ courseId, userId });
        return Response.json({ success: true, data: startResult });

      case 'init':
        const initResult = await initCourse({ user: userId, course: courseId });
        return Response.json({ success: true, data: initResult });

      default:
        return Response.json({ success: false, error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Course API error:', error);
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 