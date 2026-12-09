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
        to: 'techvoicewebsitedevelopment@gmail.com',
        ...(email && { reply_to: email }),
        subject: `New Quote Request from ${name} - ${projectType}`,
        html: `
          <div style="font-family: sans-serif; max-width: 560px; margin: auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
            <div style="background: #0a1c2e; color: #ffffff; padding: 18px 20px; border-bottom: 3px solid #00A3F5;">
              <h2 style="margin: 0; font-size: 18px; text-transform: uppercase;">New Quote Request – TAC</h2>
            </div>
            <div style="padding: 20px;">
              <p><strong>Name:</strong> ${name}</p>
              <p><strong>Phone:</strong> <a href="tel:${phone}">${phone}</a></p>
              <p><strong>Email:</strong> ${email || 'Not provided'}</p>
              <p><strong>Project Type:</strong> ${projectType}</p>
              <p><strong>Site Location:</strong> ${location || 'Not specified'}</p>
              <p><strong>Approx. Area:</strong> ${area ? `${area} sq.ft` : 'Not specified'}</p>
              <p><strong>Budget Range:</strong> ${budget || 'Not selected'}</p>
              <p><strong>Timeline:</strong> ${timeline || 'Not selected'}</p>
              <p><strong>Details:</strong></p>
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb;">
                ${message || 'No additional details provided'}
              </div>
            </div>
            <div style="padding: 12px 20px; background: #f8fafc; font-size: 12px; color: #9ca3af;">
              This email was sent from the Tamilarasan Construction website enquiry form.
            </div>
          </div>
        `,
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
