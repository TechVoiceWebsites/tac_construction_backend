const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    'https://tac-constructions.netlify.app',
    'https://tamilarasanconstruction.com',
    'https://www.tamilarasanconstruction.com',
    'http://localhost:5173'
  ],
  methods: ['POST', 'GET', 'OPTIONS'],
  credentials: true
}));
app.use(express.json());

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

app.get('/', (req, res) => {
  res.status(200).send('TAC Construction Backend is running.');
});

app.post('/api/enquiry', async (req, res) => {
  const {
    name,
    phone,
    email,
    projectType,
    location,
    area,
    budget,
    timeline,
    message
  } = req.body;

  if (!name || !phone || !projectType) {
    return res.status(400).json({ message: 'Name, phone number and project type are required.' });
  }

  const safeName = escapeHtml(name.trim());
  const safePhone = escapeHtml(phone.trim());
  const safeEmail = email ? escapeHtml(email.trim()) : '';
  const safeProject = escapeHtml(projectType.trim());
  const safeLocation = location ? escapeHtml(location.trim()) : '';
  const safeArea = area ? escapeHtml(`${area} sq.ft`) : '';
  const safeBudget = budget ? escapeHtml(budget.trim()) : '';
  const safeTimeline = timeline ? escapeHtml(timeline.trim()) : '';
  const safeMessage = message ? escapeHtml(message.trim()) : '';

  const digits = String(phone).replace(/\D/g, '');
  const waNumber = digits.length === 10 ? `91${digits}` : digits;

  const receivedAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const detailRows = [
    { label: 'Client Name', value: `<strong>${safeName}</strong>` },
    {
      label: 'Phone Number',
      value: `<a href="tel:${safePhone}" style="color:#0084d1;text-decoration:none;font-weight:600;">${safePhone}</a>`,
    },
    safeEmail && {
      label: 'Email Address',
      value: `<a href="mailto:${safeEmail}" style="color:#0084d1;text-decoration:none;font-weight:600;">${safeEmail}</a>`,
    },
    {
      label: 'Project Type',
      value: `<span style="display:inline-block;background:#e0f4ff;color:#0369a1;font-weight:700;font-size:12px;padding:4px 10px;border-radius:999px;">${safeProject}</span>`,
    },
    safeLocation && { label: 'Site Location', value: safeLocation },
    safeArea && { label: 'Approx. Area', value: safeArea },
    safeBudget && { label: 'Budget Range', value: safeBudget },
    safeTimeline && { label: 'Expected Timeline', value: safeTimeline },
  ].filter(Boolean);

  const rowsHtml = detailRows
    .map(
      (row, idx) => `
      <tr>
        <td style="padding:12px 16px;width:36%;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;color:#64748b;background:#f8fafc;border-bottom:${idx === detailRows.length - 1 ? 'none' : '1px solid #e2e8f0'};vertical-align:top;">
          ${row.label}
        </td>
        <td style="padding:12px 16px;font-size:14px;color:#0f172a;background:#ffffff;border-bottom:${idx === detailRows.length - 1 ? 'none' : '1px solid #e2e8f0'};vertical-align:top;">
          ${row.value}
        </td>
      </tr>
    `
    )
    .join('');

  const htmlTemplate = `
  <!DOCTYPE html>
  <html>
    <body style="margin:0;padding:0;background-color:#f1f5f9;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:28px 14px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 10px 30px rgba(10,28,46,0.08);">
              
              <!-- Header -->
              <tr>
                <td style="background:#0a1c2e;padding:26px 28px;border-bottom:4px solid #00A3F5;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td>
                        <span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#38bdf8;margin-bottom:6px;">
                          TAMILARASAN CONSTRUCTION
                        </span>
                        <h1 style="margin:0;font-size:22px;line-height:1.25;font-weight:800;color:#ffffff;letter-spacing:-0.2px;">
                          New Website Enquiry
                        </h1>
                        <p style="margin:6px 0 0;font-size:12px;color:#94a3b8;">
                          Received on ${receivedAt} IST
                        </p>
                      </td>
                      <td align="right" valign="top">
                        <span style="display:inline-block;background:rgba(0,163,245,0.16);border:1px solid rgba(56,189,248,0.4);color:#7dd3fc;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;padding:6px 12px;border-radius:999px;">
                          New Lead
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Intro Lead Strip -->
              <tr>
                <td style="padding:22px 28px 10px;">
                  <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;">
                    You have received a new enquiry from <strong style="color:#0a1c2e;">${safeName}</strong> regarding <strong style="color:#0084d1;">${safeProject}</strong>.
                  </p>
                </td>
              </tr>

              <!-- Details Card Table -->
              <tr>
                <td style="padding:12px 28px 18px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;border-collapse:separate;border-spacing:0;">
                    ${rowsHtml}
                  </table>
                </td>
              </tr>

              <!-- Project Details / Message -->
              ${
                safeMessage
                  ? `
              <tr>
                <td style="padding:0 28px 22px;">
                  <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;margin-bottom:8px;">
                    Project Details / Message
                  </div>
                  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #00A3F5;border-radius:8px;padding:14px 16px;font-size:14px;line-height:1.65;color:#1e293b;white-space:pre-line;">${safeMessage}</div>
                </td>
              </tr>
              `
                  : ''
              }

              <!-- Quick Action Buttons -->
              <tr>
                <td style="padding:4px 28px 28px;">
                  <table role="presentation" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding-right:10px;">
                        <a href="tel:${safePhone}" style="display:inline-block;background:#0a1c2e;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:11px 18px;border-radius:8px;">
                          &#128222; Call Client
                        </a>
                      </td>
                      <td style="padding-right:10px;">
                        <a href="https://wa.me/${waNumber}" style="display:inline-block;background:#16a34a;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;padding:11px 18px;border-radius:8px;">
                          &#128172; WhatsApp
                        </a>
                      </td>
                      ${
                        safeEmail
                          ? `
                      <td>
                        <a href="mailto:${safeEmail}" style="display:inline-block;background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;font-size:13px;font-weight:700;text-decoration:none;padding:10px 16px;border-radius:8px;">
                          &#9993; Reply Email
                        </a>
                      </td>
                      `
                          : ''
                      }
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:16px 28px;text-align:center;">
                  <p style="margin:0;font-size:12px;color:#64748b;">
                    Sent automatically from <strong style="color:#0a1c2e;">tamilarasanconstruction.com</strong> enquiry form.
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'TAC Website Enquiry <noreply@tamilarasanconstruction.com>',
        // to: [process.env.NOTIFY_EMAIL || 'tamilarasanconstructionmdu777@gmail.com'],
        to: ['techvoicewebsitedevelopment@gmail.com'],
        ...(email && { reply_to: email.trim() }),
        subject: `New Enquiry: ${name.trim()} (${projectType.trim()})`,
        html: htmlTemplate,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Resend Error:', errText);
      return res.status(500).json({ message: 'Failed to send enquiry.' });
    }

    res.status(200).json({ message: 'Enquiry sent successfully!' });
  } catch (error) {
    console.error('Email Error:', error);
    res.status(500).json({ message: 'Failed to send enquiry.' });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
