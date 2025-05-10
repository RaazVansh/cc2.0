
import xss from 'xss';

export const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return xss(input);
  }
  return input; // Return non-string types as is
};
