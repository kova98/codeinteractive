import { NextRequest } from 'next/server';
import path from 'node:path';
import { promises as fs } from 'fs';

export async function GET(req: NextRequest) {
  const part = req.nextUrl.searchParams.get('part');
  const chapter = req.nextUrl.searchParams.get('chapter');
  const tutorial = req.nextUrl.searchParams.get('tutorial');

  let filePath = path.join(process.cwd(), `src/app/tutorials/${tutorial}/_steps/${chapter}.${part}.md`);
  const markdown = await fs.readFile(filePath, 'utf8');

  return new Response(markdown, { status: 200 });
}
