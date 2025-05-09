'use server';

/**
 * @fileOverview An AI agent for predicting future exchange rates.
 *
 * - predictExchangeRate - A function that predicts future exchange rates.
 * - PredictExchangeRateInput - The input type for the predictExchangeRate function.
 * - PredictExchangeRateOutput - The return type for the predictExchangeRate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictExchangeRateInputSchema = z.object({
  baseCurrency: z.string().describe('The base currency (e.g., USD).'),
  targetCurrency: z.string().describe('The target currency (e.g., EUR).'),
  timeframe: z
    .string()
    .describe(
      'The timeframe for the prediction (e.g., 1 day, 1 week, 1 month).'
    ),
  amount: z
    .number()
    .describe('The amount of currency to convert (e.g. 100).')
    .optional(),
});
export type PredictExchangeRateInput = z.infer<
  typeof PredictExchangeRateInputSchema
>;

const PredictExchangeRateOutputSchema = z.object({
  predictedRate: z
    .number()
    .describe('The predicted exchange rate for the given timeframe.'),
  confidence: z
    .number()
    .describe(
      'A confidence score (0-1) indicating the reliability of the prediction.'
    ),
  reason: z
    .string()
    .describe(
      'A brief explanation of the factors influencing the prediction.'
    ),
});
export type PredictExchangeRateOutput = z.infer<
  typeof PredictExchangeRateOutputSchema
>;

export async function predictExchangeRate(
  input: PredictExchangeRateInput
): Promise<PredictExchangeRateOutput> {
  return predictExchangeRateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictExchangeRatePrompt',
  input: {schema: PredictExchangeRateInputSchema},
  output: {schema: PredictExchangeRateOutputSchema},
  prompt: `You are an expert financial analyst specializing in predicting currency exchange rates.

  Based on historical data, current market trends, and any relevant economic indicators, provide a prediction for the exchange rate between {{baseCurrency}} and {{targetCurrency}} over the next {{timeframe}}.

  Also provide a confidence score (0-1) indicating the reliability of your prediction, and a brief explanation of the factors influencing your prediction.

  Consider the amount to convert to be: {{amount}}
  Remember, this is AI-powered rate prediction, so return the data in a format which a machine can read.
  DO NOT return conversational text.
  `,
});

const predictExchangeRateFlow = ai.defineFlow(
  {
    name: 'predictExchangeRateFlow',
    inputSchema: PredictExchangeRateInputSchema,
    outputSchema: PredictExchangeRateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
