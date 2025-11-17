import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/src/lib/storage';
import { Booking } from '@/src/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const list = await storage.listBookings();
  return NextResponse.json({ bookings: list });
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const { name, service, startsAt, source = 'web' } = data;
  if (!name || !service || !startsAt) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }
  const booking: Booking = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
    createdAt: new Date().toISOString(),
    name,
    service,
    startsAt,
    source,
  };
  await storage.createBooking(booking);
  return NextResponse.json({ booking });
}
