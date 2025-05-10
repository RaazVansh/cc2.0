
import { getGoogleAuthURL } from '../../../lib/google';

export default function handler(req, res) {
  const url = getGoogleAuthURL();
  res.redirect(url);
}
