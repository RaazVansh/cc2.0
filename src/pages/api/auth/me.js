
import { verifyJWT } from '../../../lib/jwt';
import cookie from 'cookie';

export default function handler(req, res) {
  if (!req.headers.cookie) {
    return res.status(401).json({ error: 'Not authenticated, no cookies found' });
  }
  const cookies = cookie.parse(req.headers.cookie || '');
  const token = cookies.token;

  if (!token) return res.status(401).json({ error: 'Not authenticated, no token found' });

  try {
    const user = verifyJWT(token);
    res.status(200).json(user);
  } catch (err) {
    // If token is invalid or expired, clear it
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
       res.setHeader('Set-Cookie', cookie.serialize('token', '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'Lax',
        path: '/',
        expires: new Date(0),
      }));
    }
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
