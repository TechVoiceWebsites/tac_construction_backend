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

  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => (w[0] ? w[0].toUpperCase() : ''))
      .join('') || 'TC';

  const digits = String(phone).replace(/\D/g, '');
  const waNumber = digits.length === 10 ? `91${digits}` : digits;

  const receivedAt = new Date()
    .toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .toUpperCase();

  const specCards = [
    {
      label: 'Phone Number',
      value: `<a href="tel:${safePhone}" style="color:#0B1F3A;text-decoration:none;font-weight:700;">${safePhone}</a>`,
    },
    safeEmail && {
      label: 'Email Address',
      value: `<a href="mailto:${safeEmail}" style="color:#0084D1;text-decoration:none;font-weight:600;word-break:break-all;">${safeEmail}</a>`,
    },
    safeLocation && { label: 'Site Location', value: safeLocation },
    safeArea && { label: 'Approx. Area', value: safeArea },
    safeBudget && { label: 'Budget Range', value: safeBudget },
    safeTimeline && { label: 'Expected Timeline', value: safeTimeline },
  ].filter(Boolean);

  const specRowsHtml = [];
  for (let i = 0; i < specCards.length; i += 2) {
    const left = specCards[i];
    const right = specCards[i + 1];
    if (right) {
      specRowsHtml.push(`
        <tr>
          <td width="50%" valign="top" style="padding:0 6px 12px 0;">
            <div style="background:#F8FAFC;border:1px solid #E6ECF2;border-radius:10px;padding:14px 16px;">
              <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:#64748B;margin-bottom:6px;">
                ${left.label}
              </div>
              <div style="font-size:14px;font-weight:600;color:#0F172A;line-height:1.45;">
                ${left.value}
              </div>
            </div>
          </td>
          <td width="50%" valign="top" style="padding:0 0 12px 6px;">
            <div style="background:#F8FAFC;border:1px solid #E6ECF2;border-radius:10px;padding:14px 16px;">
              <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:#64748B;margin-bottom:6px;">
                ${right.label}
              </div>
              <div style="font-size:14px;font-weight:600;color:#0F172A;line-height:1.45;">
                ${right.value}
              </div>
            </div>
          </td>
        </tr>
      `);
    } else {
      specRowsHtml.push(`
        <tr>
          <td colspan="2" valign="top" style="padding:0 0 12px 0;">
            <div style="background:#F8FAFC;border:1px solid #E6ECF2;border-radius:10px;padding:14px 16px;">
              <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:#64748B;margin-bottom:6px;">
                ${left.label}
              </div>
              <div style="font-size:14px;font-weight:600;color:#0F172A;line-height:1.45;">
                ${left.value}
              </div>
            </div>
          </td>
        </tr>
      `);
    }
  }

  const htmlTemplate = `
  <!DOCTYPE html>
  <html>
    <body style="margin:0;padding:0;background-color:#F4F6F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#F4F6F9;padding:32px 14px;">
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 16px 40px rgba(11,31,58,0.07);">
              
              <!-- Precision Architectural Brand Accent Bar -->
              <tr>
                <td style="padding:0;line-height:0;font-size:0;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td width="72%" height="4" style="background:#0B1F3A;"></td>
                      <td width="22%" height="4" style="background:#00A3F5;"></td>
                      <td width="6%" height="4" style="background:#E62E2D;"></td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Minimal Brand Header -->
              <tr>
                <td style="padding:24px 30px 20px;border-bottom:1px solid #EEF2F6;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td valign="middle">
                        <table role="presentation" cellpadding="0" cellspacing="0">
                          <tr>
                            <td style="padding-right:12px;">
                              <img
                                src="https://tamilarasanconstruction.com/logo/Logo.jpeg"
                                alt="TAC"
                                height="40"
                                style="display:block;height:40px;width:auto;border-radius:6px;"
                              />
                            </td>
                            <td>
                              <div style="font-size:13px;font-weight:800;letter-spacing:0.6px;color:#0B1F3A;text-transform:uppercase;">
                                Tamilarasan Construction
                              </div>
                              <div style="font-size:11px;color:#64748B;margin-top:2px;">
                                Website Enquiry Desk
                              </div>
                            </td>
                          </tr>
                        </table>
                      </td>
                      <td align="right" valign="middle">
                        <span style="display:inline-block;background:#0B1F3A;color:#FFFFFF;font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;padding:5px 11px;border-radius:999px;">
                          New Enquiry
                        </span>
                        <div style="font-size:10px;font-weight:600;color:#94A3B8;margin-top:6px;letter-spacing:0.3px;">
                          ${receivedAt} IST
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Client Hero Spotlight -->
              <tr>
                <td style="padding:26px 30px 22px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td width="54" valign="middle" style="padding-right:16px;">
                        <div style="width:52px;height:52px;border-radius:14px;background:#0B1F3A;color:#FFFFFF;font-size:18px;font-weight:800;letter-spacing:0.5px;text-align:center;line-height:52px;">
                          ${escapeHtml(initials)}
                        </div>
                      </td>
                      <td valign="middle">
                        <div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#00A3F5;margin-bottom:4px;">
                          Prospective Client
                        </div>
                        <div style="font-size:22px;font-weight:800;color:#0B1F3A;letter-spacing:-0.3px;line-height:1.2;">
                          ${safeName}
                        </div>
                        <div style="margin-top:7px;">
                          <span style="display:inline-block;background:#EFF8FF;border:1px solid #BAE6FD;color:#0369A1;font-size:12px;font-weight:700;padding:4px 12px;border-radius:999px;">
                            ${safeProject}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Bento Spec Grid -->
              <tr>
                <td style="padding:0 30px 10px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${specRowsHtml.join('')}
                  </table>
                </td>
              </tr>

              <!-- Project Brief / Message -->
              ${
                safeMessage
                  ? `
              <tr>
                <td style="padding:4px 30px 24px;">
                  <div style="background:#FFFFFF;border:1px solid #E2E8F0;border-left:3px solid #0B1F3A;border-radius:10px;padding:16px 18px;">
                    <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:#64748B;margin-bottom:8px;">
                      Project Brief &amp; Notes
                    </div>
                    <div style="font-size:14px;line-height:1.7;color:#1E293B;white-space:pre-line;">${safeMessage}</div>
                  </div>
                </td>
              </tr>
              `
                  : ''
              }

              <!-- Executive Quick Actions -->
              <tr>
                <td style="padding:2px 30px 28px;">
                  <table role="presentation" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding-right:10px;">
                        <a href="tel:${safePhone}" style="display:inline-block;background:#0B1F3A;color:#FFFFFF;font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;text-decoration:none;padding:12px 20px;border-radius:8px;">
                          Call Client
                        </a>
                      </td>
                      <td style="padding-right:10px;">
                        <a href="https://wa.me/${waNumber}" style="display:inline-block;background:#0F9D58;color:#FFFFFF;font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;text-decoration:none;padding:12px 20px;border-radius:8px;">
                          WhatsApp
                        </a>
                      </td>
                      ${
                        safeEmail
                          ? `
                      <td>
                        <a href="mailto:${safeEmail}" style="display:inline-block;background:#FFFFFF;color:#0B1F3A;border:1px solid #CBD5E1;font-size:12px;font-weight:700;letter-spacing:0.4px;text-transform:uppercase;text-decoration:none;padding:11px 18px;border-radius:8px;">
                          Reply Email
                        </a>
                      </td>
                      `
                          : ''
                      }
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Minimal Footer -->
              <tr>
                <td style="background:#F8FAFC;border-top:1px solid #EEF2F6;padding:18px 30px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="font-size:11px;color:#64748B;line-height:1.5;">
                        <strong style="color:#0B1F3A;">Tamilarasan Construction</strong> &middot; Madurai, Tamil Nadu
                      </td>
                      <td align="right" style="font-size:11px;">
                        <a href="https://tamilarasanconstruction.com" style="color:#0084D1;text-decoration:none;font-weight:600;">
                          tamilarasanconstruction.com
                        </a>
                      </td>
                    </tr>
                  </table>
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
        subject: `New Enquiry: ${name.trim()} — ${projectType.trim()}`,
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
