
import { oauth2Client } from '../../../lib/google';
import { google } from 'googleapis';
import { createJWT } from '../../../lib/jwt';
import { serialize } from 'cookie';
import { sanitizeInput } from '../../../lib/sanitize';

export default async function handler(req, res) {
  const { code } = req.query;

  if (!code) {
    return res.status(400).json({ error: 'Authorization code missing' });
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data } = await oauth2.userinfo.get();

    const user = {
      name: sanitizeInput(data.name),
      email: sanitizeInput(data.email),
      picture: sanitizeInput(data.picture),
    };

    const token = createJWT(user);

    res.setHeader(
      'Set-Cookie',
      serialize('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Lax',
        path: '/',
        maxAge: 60 * 60, // 1 hour
      })
    );

    res.redirect('/'); // Redirect to home page after successful login
  } catch (error) {
    console.error('Error during Google OAuth callback:', error);
    // Redirect to an error page or home page with an error query parameter
    const redirectUrl = `/?error=${encodeURIComponent(error.message || 'GoogleCallbackError')}`;
    res.redirect(redirectUrl);
  }
}
