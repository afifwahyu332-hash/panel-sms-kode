// Proxy API untuk Vercel — meneruskan panggilan dari browser ke layanan SMS / geocoding.
// Dipakai karena browser memblokir panggilan langsung ke API tersebut (CORS).
// Cara pakai: deploy folder ini ke Vercel, lalu isi URL proxy di Pengaturan aplikasi:
//   https://namadomainmu.vercel.app/api/sms
// Hanya host di ALLOW yang boleh diteruskan.

var ALLOW = [
  'api.sms-activate.ae',
  '5sim.net',
  'maps.googleapis.com',
  'nominatim.openstreetmap.org'
];

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Gunakan POST' });
    return;
  }
  var body = req.body || {};
  var url = body.url;
  var method = body.method || 'GET';
  var headers = body.headers || {};
  var u;
  try { u = new URL(url); } catch (e) { res.status(400).json({ error: 'URL tidak valid' }); return; }
  if (ALLOW.indexOf(u.hostname) === -1) {
    res.status(403).json({ error: 'Host tidak diizinkan: ' + u.hostname });
    return;
  }
  try {
    var r = await fetch(u.toString(), { method: method, headers: headers });
    var text = await r.text();
    res.status(200).json({ status: r.status, body: text });
  } catch (e) {
    res.status(502).json({ error: String(e && e.message ? e.message : e) });
  }
};
