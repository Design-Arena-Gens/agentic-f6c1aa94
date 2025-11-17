import { NextRequest, NextResponse } from 'next/server';
import { parseUtterance } from '@/src/lib/nlp';

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const utterance = String(form.get('utterance') || '');
  const parsed = await parseUtterance(utterance);
  return NextResponse.json({ parsed });
}
