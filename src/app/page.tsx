export default function HomePage() {
  return (
    <div className="grid">
      <section className="card">
        <h2>Phone Call Webhooks</h2>
        <p>
          Configure your phone provider (e.g., Twilio) to call the voice webhook:
        </p>
        <ul>
          <li>
            Answer URL:{' '}
            <code>https://agentic-f6c1aa94.vercel.app/api/voice/answer</code>
          </li>
          <li>
            Gather URL:{' '}
            <code>https://agentic-f6c1aa94.vercel.app/api/voice/gather</code>
          </li>
        </ul>
      </section>

      <section className="card">
        <h2>Test the NLP Parser</h2>
        <p>Try a sentence like: "Book a haircut for John tomorrow at 2pm".</p>
        <form action="/api/nlp/test" method="post">
          <label className="label" htmlFor="utterance">Utterance</label>
          <input className="input" id="utterance" name="utterance" placeholder="Describe your booking..." />
          <button className="btn" type="submit">Parse</button>
        </form>
      </section>

      <section className="card">
        <h2>Admin</h2>
        <p>View and create bookings from the UI.</p>
        <a className="btn" href="/bookings">Open Bookings</a>
      </section>
    </div>
  );
}
