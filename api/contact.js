// Vercel Serverless Function for contact form
// Uses Zoho Mail API to send emails
// Deploy to: /api/contact.js in your Vercel project

const https = require('https');

module.exports = async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, message, projectType } = req.body || {};

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  const zohoToken = Buffer.from('hermes@28core.com:ive1tdFEnD3X').toString('base64');

  const emailData = {
    from: {
      address: 'noreply@dolomitibuild.com',
      name: 'Dolomiti Build Website'
    },
    to: [
      {
        address: 'luigi@28core.com',
        name: 'Luigi Marcon'
      }
    ],
    subject: `New Inquiry from ${name} — Dolomiti Build`,
    body: {
      contentType: 'text/plain',
      content: `New project inquiry from your Dolomiti Build website.

Name: ${name}
Email: ${email}
Project Type: ${projectType || 'Not specified'}

Message:
${message}

---
Sent from dolomitibuild.com contact form`
    }
  };

  const options = {
    hostname: 'mail.zoho.eu',
    port: 443,
    path: '/api/accounts/0/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${zohoToken}`
    }
  };

  return new Promise((resolve, reject) => {
    const request = https.request(options, (response) => {
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        if (response.statusCode >= 200 && response.statusCode < 300) {
          res.status(200).json({ success: true, message: 'Email sent successfully' });
        } else {
          console.error('Zoho error:', data);
          res.status(500).json({ error: 'Failed to send email' });
        }
        resolve();
      });
    });

    request.on('error', (err) => {
      console.error('Request error:', err);
      res.status(500).json({ error: 'Failed to send email' });
      resolve();
    });

    request.write(JSON.stringify(emailData));
    request.end();
  });
};
