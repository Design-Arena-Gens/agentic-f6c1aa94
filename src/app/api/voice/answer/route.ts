import { NextResponse } from 'next/server';
import { storage } from '@/src/lib/storage';

function twiml(xmlInner: string) {
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${xmlInner}</Response>`;
}

export async function POST(req: Request) {
  const form = await req.formData();
  const callSid = String(form.get('CallSid') || '');
  storage.setCallState(callSid, { stage: 'getName' });
  const body = twiml(
    `<Say>Welcome to our booking line. Please say your name to begin.</Say>`+
    `<Gather input="speech" action="/api/voice/gather" method="POST" language="en-US" speechTimeout="auto" />`
  );
  return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
}

export async function GET() {
  const body = twiml(
    `<Say>Welcome to our booking line. Please say your name to begin.</Say>`+
    `<Gather input="speech" action="/api/voice/gather" method="POST" language="en-US" speechTimeout="auto" />`
  );
  return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
}
