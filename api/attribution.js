'use strict';
// Optional Vercel Node function. Only map a consented click to a random
// reference. The WhatsApp text is never sent to this endpoint by the form.
const validURL = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
module.exports = async function attribution(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const end = code => res.status(code).end();
  const url = process.env.CALIDRY_LOG_URL || '';
  const secret = process.env.CALIDRY_LOG_SECRET || '';
  if (process.env.CALIDRY_MEASUREMENT !== '1' || !validURL.test(url) || secret.length < 32) return end(404);
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return end(405);
  }
  const origins = ['https://www.calidry.care', 'https://calidry.care'];
  if (process.env.VERCEL_URL) origins.push('https://' + process.env.VERCEL_URL);
  if (!origins.includes(req.headers.origin)) return end(403);
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return end(415);
  if (Number(req.headers['content-length']) > 2048) return end(413);
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (Buffer.byteLength(JSON.stringify(body)) > 2048) return end(413);
  } catch { return end(400); }
  if (!body || body.consent !== true || Object.keys(body).length !== 3 ||
      typeof body.ref !== 'string' || !/^CD-[A-HJ-NP-Z2-9]{8}$/.test(body.ref) ||
      typeof body.gclid !== 'string' || !/^[A-Za-z0-9_][A-Za-z0-9_-]{5,511}$/.test(body.gclid)) return end(400);
  try {
    const upstream = await fetch(url, {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({secret, ref: body.ref, gclid: body.gclid, consent: true})
    });
    if (!upstream.ok || (await upstream.json()).ok !== true) return end(502);
    return end(204);
  } catch { return end(502); }
};
