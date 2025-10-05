// Serverless endpoint for Vercel — sends confirmation to client + notification to salon using Resend
export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  try {
    const { name, email, phone, gender, service, date, time, notes } = req.body || {};
    if (!name || !email || !service || !date || !time) { res.status(400).json({ error: 'Vereiste velden ontbreken.' }); return; }

    const FROM = process.env.FROM_EMAIL || 'Glow & Laser <afspraken@glowenlaserforyou.nl>';
    const TO = process.env.TO_EMAIL || 'glowenlaserforyou@gmail.com';
    const API_KEY = process.env.RESEND_API_KEY;
    if(!API_KEY){ res.status(500).json({ error: 'RESEND_API_KEY ontbreekt.' }); return; }

    const uid = `${Date.now()}-${Math.random().toString(36).slice(2)}@glowandlaserforyou`;
    const dtstamp = new Date().toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z';
    const [hh,mm] = time.split(':');
    const [yyyy,m2,dd] = date.split('-');
    const start = `${yyyy}${m2}${dd}T${hh}${mm}00`;
    const jsEnd = new Date(`${date}T${time}:00`); jsEnd.setMinutes(jsEnd.getMinutes()+60);
    const eh = String(jsEnd.getHours()).padStart(2,'0'); const em = String(jsEnd.getMinutes()).padStart(2,'0');
    const end = `${yyyy}${m2}${dd}T${eh}${em}00`;

    const ics = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Glow & Laser For You//Booking//NL
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:${uid}
DTSTAMP:${dtstamp}
DTSTART;TZID=Europe/Amsterdam:${start}
DTEND;TZID=Europe/Amsterdam:${end}
SUMMARY:Afspraak Glow & Laser For You — ${service}
DESCRIPTION:Naam: ${name}\\nE-mail: ${email}\\nTelefoon: ${phone||''}\\nGeslacht: ${gender||''}\\nNotities: ${notes||''}
LOCATION:Bredwater 26, 2715 CA Zoetermeer
END:VEVENT
END:VCALENDAR`;
    const icsBase64 = Buffer.from(ics).toString('base64');

    async function sendEmail(payload){
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const j = await resp.json();
      if(!resp.ok){ throw new Error(j?.message || 'Resend API error'); }
      return j;
    }

    const htmlClient = `<div style="font-family:Inter,system-ui,Segoe UI,Roboto,Arial,sans-serif;color:#222">
      <h2 style="margin:0 0 10px">Bevestiging van je afspraak</h2>
      <p>Hi ${name}, bedankt voor je aanvraag bij <strong>Glow & Laser For You</strong>.</p>
      <ul>
        <li><strong>Behandeling:</strong> ${service}</li>
        <li><strong>Datum & tijd (NL):</strong> ${date} ${time}</li>
        <li><strong>Locatie:</strong> Bredwater 26, 2715 CA Zoetermeer</li>
      </ul>
      <p>We kijken ernaar uit je te zien! In de bijlage vind je een <em>agenda-uitnodiging (ICS)</em>.</p>
      <p style="margin-top:18px">Vragen? Reageer op deze e-mail of bel/WhatsApp <a href="tel:+31620258144">+31 6 2025 8144</a>.</p>
      <p>— Team Glow & Laser For You</p>
    </div>`;

    const htmlSalon = `<div style="font-family:Inter,system-ui,Segoe UI,Roboto,Arial,sans-serif;color:#222">
      <h2 style="margin:0 0 10px">Nieuwe afspraak</h2>
      <ul>
        <li><strong>Naam:</strong> ${name}</li>
        <li><strong>E-mail:</strong> ${email}</li>
        <li><strong>Tel:</strong> ${phone||''}</li>
        <li><strong>Geslacht:</strong> ${gender||''}</li>
        <li><strong>Behandeling:</strong> ${service}</li>
        <li><strong>Datum & tijd (NL):</strong> ${date} ${time}</li>
        <li><strong>Notities:</strong> ${notes||''}</li>
      </ul>
    </div>`;

    await sendEmail({
      from: FROM, to: email, reply_to: TO,
      subject: `Bevestiging — Glow & Laser For You (${service}, ${date} ${time})`,
      html: htmlClient,
      attachments: [{ filename: 'afspraak.ics', content: icsBase64 }]
    });

    await sendEmail({
      from: FROM, to: TO,
      subject: `Nieuwe afspraak — ${name} (${service})`,
      html: htmlSalon
    });

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Interne fout' });
  }
}
