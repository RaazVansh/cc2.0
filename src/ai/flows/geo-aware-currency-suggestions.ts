// 'use server'
'use server';

/**
 * @fileOverview Provides currency suggestions based on the user's geographic location.
 *
 * - geoAwareCurrencySuggestions - A function that suggests relevant currency conversions based on location.
 * - GeoAwareCurrencySuggestionsInput - The input type for the geoAwareCurrencySuggestions function.
 * - GeoAwareCurrencySuggestionsOutput - The return type for the geoAwareCurrencySuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeoAwareCurrencySuggestionsInputSchema = z.object({
  latitude: z.number().describe('The latitude of the user.'),
  longitude: z.number().describe('The longitude of the user.'),
});
export type GeoAwareCurrencySuggestionsInput = z.infer<typeof GeoAwareCurrencySuggestionsInputSchema>;

const GeoAwareCurrencySuggestionsOutputSchema = z.object({
  suggestedCurrencies: z
    .array(z.string())
    .describe(
      'An array of currency codes (e.g., USD, EUR, JPY) that are relevant to the user\s current location.'
    ),
  reason: z.string().describe('The reason for suggesting these currencies.'),
});
export type GeoAwareCurrencySuggestionsOutput = z.infer<typeof GeoAwareCurrencySuggestionsOutputSchema>;

export async function geoAwareCurrencySuggestions(
  input: GeoAwareCurrencySuggestionsInput
): Promise<GeoAwareCurrencySuggestionsOutput> {
  return geoAwareCurrencySuggestionsFlow(input);
}

const geoCurrencyPrompt = ai.definePrompt({
  name: 'geoCurrencyPrompt',
  input: {schema: GeoAwareCurrencySuggestionsInputSchema},
  output: {schema: GeoAwareCurrencySuggestionsOutputSchema},
  prompt: `Based on the user's current location (latitude: {{latitude}}, longitude: {{longitude}}), suggest up to 3 relevant currency codes that they might want to convert to or from. Explain why these currencies are relevant to the user's location. Return the currencies in an array of currency codes. For example: ["USD", "EUR", "JPY"].
`,
});

const geoAwareCurrencySuggestionsFlow = ai.defineFlow(
  {
    name: 'geoAwareCurrencySuggestionsFlow',
    inputSchema: GeoAwareCurrencySuggestionsInputSchema,
    outputSchema: GeoAwareCurrencySuggestionsOutputSchema,
  },
  async input => {
    const {output} = await geoCurrencyPrompt(input);
    return output!;
  }
);
