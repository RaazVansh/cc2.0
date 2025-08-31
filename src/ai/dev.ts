import { config } from 'dotenv';
config({ path: '.env' });

// The rest of your imports that define and register flows.
// For example:
// import './my-flow.ts';
// import './another-flow.ts';

import '@/ai/flows/geo-aware-currency-suggestions.ts';
import '@/ai/flows/ai-voice-assistant.ts';
import '@/ai/flows/ai-powered-rate-prediction.ts';
