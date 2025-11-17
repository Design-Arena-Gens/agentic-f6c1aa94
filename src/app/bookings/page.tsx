'use client';

import { useEffect, useState } from 'react';

interface Booking {
  id: string;
  createdAt: string;
  name: string;
  service: string;
  startsAt: string;
  source: 'phone' | 'web';
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [name, setName] = useState('');
  const [service, setService] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);

  async function refresh() {
    const res = await fetch('/api/bookings', { cache: 'no-store' });
    const data = await res.json();
    setBookings(data.bookings ?? []);
  }

  useEffect(() => { refresh(); }, []);

  async function createBooking(ev: React.FormEvent) {
    ev.preventDefault();
    setLoading(true);
    try {
      const startsAt = `${date}T${time}:00`;
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, service, startsAt, source: 'web' })
      });
      if (!res.ok) throw new Error('Failed');
      setName(''); setService(''); setDate(''); setTime('');
      await refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid">
      <section className="card">
        <h2>Create Booking</h2>
        <form onSubmit={createBooking}>
          <label className="label" htmlFor="bname">Name</label>
          <input className="input" id="bname" value={name} onChange={e=>setName(e.target.value)} required />

          <label className="label" htmlFor="bservice">Service</label>
          <input className="input" id="bservice" value={service} onChange={e=>setService(e.target.value)} required />

          <label className="label" htmlFor="bdate">Date</label>
          <input className="input" id="bdate" type="date" value={date} onChange={e=>setDate(e.target.value)} required />

          <label className="label" htmlFor="btime">Time</label>
          <input className="input" id="btime" type="time" value={time} onChange={e=>setTime(e.target.value)} required />

          <button className="btn" type="submit" disabled={loading}>{loading? 'Saving...' : 'Save Booking'}</button>
        </form>
      </section>

      <section className="card">
        <h2>Bookings</h2>
        <table>
          <thead>
            <tr>
              <th>Created</th>
              <th>Name</th>
              <th>Service</th>
              <th>Starts</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b.id}>
                <td>{new Date(b.createdAt).toLocaleString()}</td>
                <td>{b.name}</td>
                <td>{b.service}</td>
                <td>{new Date(b.startsAt).toLocaleString()}</td>
                <td>{b.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
