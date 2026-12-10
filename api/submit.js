var FIELDS = [
  'step',
  'answer',
  'who',
  'industries',
  'bundle',
  'size',
  'device',
  'page',
  'source',
  'medium',
  'campaign',
  'referrer'
];

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }

  var endpoint = process.env.APPS_SCRIPT_URL;
  if (!endpoint) {
    return res.status(500).json({ ok: false });
  }

  var body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (e) {
      body = {};
    }
  }
  if (!body || typeof body !== 'object') body = {};

  var row = {};
  FIELDS.forEach(function (field) {
    var value = body[field];
    row[field] = (value === undefined || value === null ? '' : String(value)).slice(0, 200);
  });
  row.country = String(req.headers['x-vercel-ip-country'] || '').slice(0, 200);

  try {
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row)
    });
  } catch (e) {}

  return res.status(200).json({ ok: true });
};
