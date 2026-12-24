// Proxy API untuk Vercel — meneruskan panggilan dari browser ke layanan SMS / geocoding.
// Dipakai karena browser memblokir panggilan langsung ke API tersebut (CORS).
// Cara pakai: deploy folder ini ke Vercel, lalu isi URL proxy di Pengaturan aplikasi:
//   https://namadomainmu.vercel.app/api/sms
//
// API KEY LANGSUNG DI VERCEL (disarankan):
//   Di dashboard Vercel → Project → Settings → Environment Variables,
//   tambah SMS_API_KEY = <API key layanan SMS kamu>, centang Production, lalu Redeploy.
//   Kalau SMS_API_KEY terisi, proxy menyuntikkan key itu ke tiap panggilan
//   (parameter api_key untuk SMS-Activate, header Bearer untuk 5sim dan SMSCode),
//   jadi kolom API key di aplikasi boleh dikosongkan — key tidak tersimpan di browser.
//   Key yang dikirim dari aplikasi (bila diisi) tetap dipakai; key Vercel hanya
//   dipakai bila aplikasi tidak mengirim key.
//   Dua pengguna: SMS_API_KEY untuk Boy, SMS_API_KEY_BOY2 untuk Boy 2.
//   Aplikasi mengirim profile ('boy'/'boy2') di tiap panggilan, proxy memakai key yang cocok.
// Layanan yang didukung: SMS-Activate, 5sim, SMSCode (smscode.gg).
// Hanya host di ALLOW yang boleh diteruskan.

var ALLOW = [
  'api.sms-activate.ae',
  '5sim.net',
  'api.smscode.gg',
  'maps.googleapis.com',
  'nominatim.openstreetmap.org'
];

module.exports = async function (req, res) {
  // CORS: aplikasi Android (Capacitor, origin https://localhost) memanggil proxy ini lintas origin.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Gunakan POST' });
    return;
  }
  var body = req.body || {};
  var url = body.url;
  var method = body.method || 'GET';
  var headers = body.headers || {};
  var fwdBody = (body.body !== undefined && body.body !== null) ? body.body : undefined;
  var u;
  try { u = new URL(url); } catch (e) { res.status(400).json({ error: 'URL tidak valid' }); return; }
  if (ALLOW.indexOf(u.hostname) === -1) {
    res.status(403).json({ error: 'Host tidak diizinkan: ' + u.hostname });
    return;
  }
  // Suntikkan API key dari environment Vercel bila aplikasi tidak mengirim key.
  // Profil pengguna: 'boy' (default) memakai SMS_API_KEY, 'boy2' memakai SMS_API_KEY_BOY2.
  var serverKey = (body.profile === 'boy2') ? (process.env.SMS_API_KEY_BOY2 || '') : (process.env.SMS_API_KEY || '');
  if (serverKey) {
    if (u.hostname === 'api.sms-activate.ae' && !u.searchParams.get('api_key')) {
      u.searchParams.set('api_key', serverKey);
    }
    if (u.hostname === '5sim.net' || u.hostname === 'api.smscode.gg') {
      var auth = headers.Authorization || '';
      if (!auth || auth.trim() === 'Bearer') {
        headers.Authorization = 'Bearer ' + serverKey;
      }
    }
  }
  try {
    var opts = { method: method, headers: headers };
    if (method !== 'GET' && method !== 'HEAD' && fwdBody !== undefined) opts.body = fwdBody;
    var r = await fetch(u.toString(), opts);
    var text = await r.text();
    res.status(200).json({ status: r.status, body: text });
  } catch (e) {
    res.status(502).json({ error: String(e && e.message ? e.message : e) });
  }
};
