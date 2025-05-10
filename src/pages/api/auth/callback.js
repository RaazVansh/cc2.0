
import { oauth2Client } from '../../../lib/google';
import { google } from 'googleapis';
import { createJWT } from '../../../lib/jwt';
import { serialize } from 'cookie';

export default async function handler(req, res) {
  const { code } = req.query;
  if (!code) {
    // Handle missing code, maybe redirect to an error page or home
    return res.redirect('/?error=MissingAuthCode');
  }
  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data } = await oauth2.userinfo.get();

    const token = createJWT({
      name: data.name,
      email: data.email,
      picture: data.picture,
    });

    res.setHeader('Set-Cookie', serialize('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      path: '/',
      maxAge: 60 * 60, // 1 hour
    }));

    res.redirect('/');
  } catch (error) {
    console.error('Error during Google OAuth callback:', error);
    // Handle error, maybe redirect to an error page or home
    res.redirect('/?error=GoogleCallbackError');
  }
}
