
import { config } from 'dotenv';
config({ path: '.env' });

import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';

// IMPORTANT: This application uses Google AI services which require an API key.
// The Genkit GoogleAI plugin will attempt to use an API key from your environment.
//
// Please ensure you have a .env file in the root of your project with EITHER:
// GEMINI_API_KEY=YOUR_ACTUAL_API_KEY
// OR
// GOOGLE_API_KEY=YOUR_ACTUAL_API_KEY
//
// Replace YOUR_ACTUAL_API_KEY with the key you obtained from Google AI Studio (https://aistudio.google.com/app/apikey).
//
// The application's AI features (like Rate Prediction and Voice Assistant) will not function correctly without this key.
// After adding the key to your .env file, you MUST restart your development server for the changes to take effect.
//
// For more details, see the Genkit documentation: https://firebase.google.com/docs/genkit/plugins/google-genai

export const ai = genkit({
  plugins: [
    googleAI({
      // apiKey: 'YOUR_API_KEY_HERE' // Option 1: Pass API key directly (less secure and NOT recommended for production).
                                   // If you were to use this, replace YOUR_API_KEY_HERE with your actual key.
                                   // However, it's strongly recommended to use environment variables as described above.
    }), // Option 2 (Recommended & Default): Genkit with the googleAI plugin
        // automatically attempts to use GEMINI_API_KEY or GOOGLE_API_KEY
        // from your environment variables (e.g., .env file) if `apiKey` is not specified here.
  ],
  model: 'googleai/gemini-2.0-flash', // Default model for text generation
});
