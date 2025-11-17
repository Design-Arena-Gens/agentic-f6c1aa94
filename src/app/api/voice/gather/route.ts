import { NextResponse } from 'next/server';
import { storage } from '@/src/lib/storage';
import { parseUtterance } from '@/src/lib/nlp';

function twiml(xmlInner: string) {
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${xmlInner}</Response>`;
}

function say(text: string) { return `<Say>${text}</Say>`; }
function gather(prompt: string) {
  return `${say(prompt)}<Gather input="speech" action="/api/voice/gather" method="POST" language="en-US" speechTimeout="auto" />`;
}

export async function POST(req: Request) {
  const form = await req.formData();
  const callSid = String(form.get('CallSid') || '');
  const speech = String(form.get('SpeechResult') || form.get('TranscriptionText') || '').trim();
  const state = storage.getCallState(callSid);

  if (!speech) {
    const body = twiml(gather('Sorry, I did not catch that. Please repeat.'));
    return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
  }

  const parsed = await parseUtterance(speech);

  // Advance state machine
  if (state.stage === 'getName') {
    const name = parsed.name || speech.split(' ').slice(0, 2).join(' ');
    storage.setCallState(callSid, { ...state, stage: 'getService', name });
    const body = twiml(gather(`Thanks ${name}. What service would you like to book?`));
    return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
  }

  if (state.stage === 'getService') {
    const service = parsed.service || speech;
    storage.setCallState(callSid, { ...state, stage: 'getDate', service });
    const body = twiml(gather(`Great. What date would you like? You can say today, tomorrow, or a day of the week.`));
    return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
  }

  if (state.stage === 'getDate') {
    const dateISO = parsed.dateISO;
    if (!dateISO) {
      const body = twiml(gather('Sorry, please say a date like today, tomorrow, next Monday, or August 12th.'));
      return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
    }
    storage.setCallState(callSid, { ...state, stage: 'getTime', date: dateISO });
    const body = twiml(gather(`Thanks. What time would you like on ${dateISO}?`));
    return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
  }

  if (state.stage === 'getTime') {
    const time24 = parsed.time24;
    if (!time24) {
      const body = twiml(gather('Please say a time like 2 PM or 14 30.'));
      return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
    }
    const nextState = { ...state, stage: 'confirm', time: time24 } as const;
    storage.setCallState(callSid, nextState);
    const body = twiml(gather(`Confirming, ${state.name} booking a ${state.service} on ${nextState.date} at ${time24}. Say confirm to save, or say change to modify.`));
    return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
  }

  if (state.stage === 'confirm') {
    const lower = speech.toLowerCase();
    if (lower.includes('confirm') || lower.includes('yes') || lower.includes('okay')) {
      const name = state.name ?? 'Guest';
      const service = state.service ?? 'service';
      const date = state.date ?? '';
      const time = state.time ?? '';
      const startsAt = `${date}T${time}:00`;
      await storage.createBooking({
        id: `${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
        createdAt: new Date().toISOString(),
        name,
        service,
        startsAt,
        source: 'phone',
        callSid,
      });
      storage.clearCallState(callSid);
      const body = twiml(say('Your booking has been saved. We look forward to seeing you. Goodbye.'));
      return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
    } else if (lower.includes('change')) {
      storage.setCallState(callSid, { ...state, stage: 'getService' });
      const body = twiml(gather('Okay, what service would you like?'));
      return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
    } else {
      const body = twiml(gather('Please say confirm to save, or change to modify.'));
      return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
    }
  }

  // Fallback: reset
  storage.setCallState(callSid, { stage: 'getName' });
  const body = twiml(gather('Let\'s start over. Please say your name.'));
  return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
}

export async function GET() {
  const body = twiml(gather('Please speak after the beep.'));
  return new NextResponse(body, { headers: { 'Content-Type': 'application/xml' } });
}
