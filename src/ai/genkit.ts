import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

export const ai = genkit({
  plugins: [
    googleAI({
      // apiKey: 'YOUR_API_KEY_HERE' // Option 1: Pass API key directly (less secure).
                                   // If you uncomment this, replace YOUR_API_KEY_HERE.
                                   // However, it's recommended to use environment variables.
    }), // Option 2 (Recommended & Default): Genkit with the googleAI plugin
        // automatically attempts to use GEMINI_API_KEY or GOOGLE_API_KEY
        // from your environment variables (e.g., .env file) if `apiKey` is not specified here.
  ],
  model: 'googleai/gemini-2.0-flash', // Default model for text generation
});
