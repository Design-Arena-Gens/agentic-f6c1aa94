export default function DocsPage() {
  return (
    <div className="card">
      <h2>Setup Guide</h2>
      <ol>
        <li>Deploy this app to Vercel.</li>
        <li>Buy a phone number on Twilio (or similar).</li>
        <li>Set the Voice webhook for the number to <code>/api/voice/answer</code>.</li>
        <li>The flow uses speech recognition and will collect name, service, date and time.</li>
        <li>Bookings are stored in Redis if configured; otherwise ephemeral fallback is used.</li>
      </ol>
      <p>Environment variables (optional):</p>
      <ul>
        <li><code>UPSTASH_REDIS_REST_URL</code>, <code>UPSTASH_REDIS_REST_TOKEN</code> for persistent storage</li>
        <li><code>OPENAI_API_KEY</code> to enhance NLP extraction</li>
      </ul>
    </div>
  );
}
