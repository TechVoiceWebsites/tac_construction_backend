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
  let {
    name,
    company,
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

  // Auto-split Company Name if sent inside message from Contact form
  if (!company && typeof message === 'string' && message.startsWith('Company / Organisation:')) {
    const match = message.match(/^Company \/ Organisation:\s*(.+?)(?:\r?\n\r?\n|\r?\n|$)([\s\S]*)$/);
    if (match) {
      company = match[1].trim();
      message = (match[2] || '').trim();
    }
  }

  const safeName = escapeHtml(name.trim());
  const safeCompany = company ? escapeHtml(company.trim()) : '';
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

  const renderCard = (label, value, extraValueStyle = '') => `
    <div style="background:#F8FAFC;border:1px solid #E6ECF2;border-radius:10px;padding:13px 16px;">
      <div style="font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:#64748B;margin-bottom:5px;">
        ${label}
      </div>
      <div style="font-size:14px;font-weight:600;color:#0F172A;line-height:1.45;${extraValueStyle}">
        ${value}
      </div>
    </div>
  `;

  const rows = [];

  // Row 1: Full Name (Left) | Phone Number (Right)
  rows.push(`
    <tr>
      <td width="50%" valign="top" style="padding:0 6px 12px 0;">
        ${renderCard('Full Name', `<span style="color:#0B1F3A;font-weight:700;">${safeName}</span>`)}
      </td>
      <td width="50%" valign="top" style="padding:0 0 12px 6px;">
        ${renderCard('Phone Number', `<a href="tel:${safePhone}" style="color:#0B1F3A;text-decoration:none;font-weight:700;">${safePhone}</a>`)}
      </td>
    </tr>
  `);

  // Row 2: Email Address (Left) | Company Name (Right)
  if (safeEmail && safeCompany) {
    rows.push(`
      <tr>
        <td width="55%" valign="top" style="padding:0 6px 12px 0;">
          ${renderCard(
            'Email Address',
            `<a href="mailto:${safeEmail}" style="color:#0084D1;text-decoration:none;font-weight:600;font-size:13px;word-break:break-word;">${safeEmail}</a>`
          )}
        </td>
        <td width="45%" valign="top" style="padding:0 0 12px 6px;">
          ${renderCard('Company Name', `<span style="color:#0B1F3A;font-weight:700;">${safeCompany}</span>`)}
        </td>
      </tr>
    `);
  } else if (safeEmail) {
    rows.push(`
      <tr>
        <td colspan="2" valign="top" style="padding:0 0 12px 0;">
          ${renderCard('Email Address', `<a href="mailto:${safeEmail}" style="color:#0084D1;text-decoration:none;font-weight:600;">${safeEmail}</a>`)}
        </td>
      </tr>
    `);
  } else if (safeCompany) {
    rows.push(`
      <tr>
        <td colspan="2" valign="top" style="padding:0 0 12px 0;">
          ${renderCard('Company Name', `<span style="color:#0B1F3A;font-weight:700;">${safeCompany}</span>`)}
        </td>
      </tr>
    `);
  }

  // Row 3+: Site Location (City) & Optional Specs
  const extraSpecs = [
    safeLocation && { label: 'Site Location', value: safeLocation },
    safeArea && { label: 'Approx. Area', value: safeArea },
    safeBudget && { label: 'Budget Range', value: safeBudget },
    safeTimeline && { label: 'Expected Timeline', value: safeTimeline },
  ].filter(Boolean);

  for (let i = 0; i < extraSpecs.length; i += 2) {
    const left = extraSpecs[i];
    const right = extraSpecs[i + 1];
    if (right) {
      rows.push(`
        <tr>
          <td width="50%" valign="top" style="padding:0 6px 12px 0;">
            ${renderCard(left.label, left.value)}
          </td>
          <td width="50%" valign="top" style="padding:0 0 12px 6px;">
            ${renderCard(right.label, right.value)}
          </td>
        </tr>
      `);
    } else {
      rows.push(`
        <tr>
          <td colspan="2" valign="top" style="padding:0 0 12px 0;">
            ${renderCard(left.label, left.value)}
          </td>
        </tr>
      `);
    }
  }

  // Comments directly below Site Location / Specs
  if (safeMessage) {
    rows.push(`
      <tr>
        <td colspan="2" valign="top" style="padding:0 0 12px 0;">
          ${renderCard('Comments', safeMessage, 'font-weight:500;color:#1E293B;line-height:1.65;white-space:pre-line;')}
        </td>
      </tr>
    `);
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
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Section Title & Project Type Pill -->
              <tr>
                <td style="padding:24px 30px 16px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td valign="middle">
                        <div style="font-size:17px;font-weight:800;color:#0B1F3A;letter-spacing:-0.2px;">
                          Enquiry Details
                        </div>
                      </td>
                      <td align="right" valign="middle">
                        <span style="display:inline-block;background:#EFF8FF;border:1px solid #BAE6FD;color:#0369A1;font-size:12px;font-weight:700;padding:5px 13px;border-radius:999px;">
                          ${safeProject}
                        </span>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Clean Spec & Comments Grid -->
              <tr>
                <td style="padding:0 30px 16px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    ${rows.join('')}
                  </table>
                </td>
              </tr>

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
