/**
 * Optional Cloudflare Worker for `/api/contact` on mahamudul.me.
 * Set `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` (or `RESEND_API_KEY`) in Worker Secrets.
 */
export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        }
      })
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 })
    }

    const { name, email, message } = await request.json().catch(() => ({}))
    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: 'Missing fields' }), { status: 400 })
    }

    // Forward instantly to Telegram if configured
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: `📩 *New Portfolio Inquiry*\n*Name:* ${name}\n*Email:* ${email}\n*Message:* ${message}`,
          parse_mode: 'Markdown'
        })
      })
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    })
  }
}
