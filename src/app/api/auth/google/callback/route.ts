
import { google } from 'googleapis';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const NEXT_PUBLIC_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
const JWT_SECRET = process.env.JWT_SECRET;

if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !NEXT_PUBLIC_BASE_URL || !JWT_SECRET) {
  throw new Error("Missing Google OAuth environment variables, NEXT_PUBLIC_BASE_URL, or JWT_SECRET");
}

const oauth2Client = new google.auth.OAuth2(
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  `${NEXT_PUBLIC_BASE_URL}/api/auth/google/callback`
);

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.redirect(`${NEXT_PUBLIC_BASE_URL}/personal-finance?error=GoogleAuthFailed`);
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Fetch user profile information
    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: 'v2',
    });
    const userInfoResponse = await oauth2.userinfo.get();
    
    const userProfile = userInfoResponse.data;

    if (!userProfile.email || !userProfile.name) {
         return NextResponse.redirect(`${NEXT_PUBLIC_BASE_URL}/personal-finance?error=MissingUserInfo`);
    }

    // Create a JWT
    const jwtPayload = {
      id: userProfile.id,
      email: userProfile.email,
      name: userProfile.name,
      picture: userProfile.picture,
    };

    const appToken = jwt.sign(jwtPayload, JWT_SECRET, { expiresIn: '1h' });

    // Redirect to the personal finance page with the token and user name
    const redirectUrl = new URL(`${NEXT_PUBLIC_BASE_URL}/personal-finance`);
    redirectUrl.searchParams.set('token', appToken);
    redirectUrl.searchParams.set('userName', userProfile.name);
    if(userProfile.email) redirectUrl.searchParams.set('userEmail', userProfile.email);


    return NextResponse.redirect(redirectUrl.toString());

  } catch (error) {
    console.error('Error during Google OAuth callback:', error);
    return NextResponse.redirect(`${NEXT_PUBLIC_BASE_URL}/personal-finance?error=GoogleCallbackError`);
  }
}
