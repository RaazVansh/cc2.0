'use server';

/**
 * @fileOverview An AI agent for predicting future exchange rates using simulated machine learning analysis.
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
      'A confidence score (0-1) indicating the reliability of the prediction. This should reflect the certainty of the ML model.'
    ),
  reason: z
    .string()
    .describe(
      'A detailed explanation of the factors influencing the prediction, including simulated machine learning model insights, key indicators considered (e.g., moving averages, RSI, macroeconomic news), and potential scenarios. This should be an in-depth analysis.'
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
  prompt: `You are an advanced financial AI model simulating a sophisticated machine learning system for currency exchange rate prediction. Your analysis should be deep, insightful, and reflect common techniques used in financial forecasting (e.g., time series analysis like ARIMA, GARCH, or concepts from models like LSTMs, Prophet, or even simulated agent-based models for market sentiment).

  Your task is to predict the exchange rate between {{baseCurrency}} and {{targetCurrency}} for the next {{timeframe}}.
  If an amount is provided ({{amount}}), consider it in your contextual understanding but focus the prediction on the rate itself.

  Provide the following:
  1.  **Predicted Rate**: The forecasted exchange rate. This should be a specific numerical value.
  2.  **Confidence Score**: A numerical value between 0 (low confidence) and 1 (high confidence) representing the model's certainty. This score should be derived from simulated model performance metrics or uncertainty quantification (e.g., simulated backtesting results, standard deviation of prediction ensembles).
  3.  **Detailed Reason**: This is crucial. Provide an in-depth analysis explaining the prediction. Include:
      *   **Simulated Model Insights**: Briefly mention the type of ML approach being simulated (e.g., "Based on a simulated ensemble of time series models including ARIMA and LSTM components, integrated with a Transformer-based network for capturing non-linear dependencies..."). Be specific about the simulated techniques.
      *   **Key Indicators Considered**: Discuss the primary factors and technical indicators influencing the forecast. For example:
          *   "Analysis of recent volatility patterns using GARCH simulations, identifying periods of high/low market stress."
          *   "Cross-validation of 50-day and 200-day moving average crossovers on multiple time scales (daily, weekly)."
          *   "RSI levels for {{baseCurrency}} and {{targetCurrency}} indicating potential overbought/oversold conditions, correlated with historical reversal points."
          *   "Simulated impact analysis of recent macroeconomic news releases (e.g., inflation data, GDP growth figures, central bank policy statements for both {{baseCurrency}} and {{targetCurrency}} regions), quantifying their likely effect on market sentiment."
          *   "Analysis of order book imbalances and trading volumes from simulated exchange data to gauge short-term momentum."
      *   **Historical Trends & Patterns**: Reference any significant historical price movements, chart patterns (e.g., head and shoulders, double tops/bottoms), or cyclical behaviors identified by the simulated models.
      *   **Potential Scenarios & Risk Factors**: Briefly outline alternative scenarios or key risk factors that could significantly alter this forecast (e.g., "A sudden geopolitical event or an unexpected interest rate decision by the central bank of {{baseCurrency}} could invalidate this prediction. The model assigns a 15% probability to a sharp depreciation if key support levels are breached.").
      *   **Sentiment Analysis (Simulated)**: If relevant, mention simulated market sentiment derived from financial news, social media, and analyst reports (e.g., "Simulated sentiment analysis of financial news and social media suggests a cautiously optimistic outlook for {{targetCurrency}} against {{baseCurrency}} in the short term, with a sentiment score of 0.65 on a scale of 0 to 1.").
      *   **Forward Guidance (Simulated)**: If applicable, incorporate simulated forward guidance from central banks or major financial institutions.

  The output must be strictly in the JSON format defined by the output schema. Do not include any conversational text outside of the JSON structure. Focus on providing a data-rich, highly analytical, and technically detailed response suitable for a sophisticated financial application. The reasoning should be comprehensive and sound like it's coming from an expert financial analyst supported by advanced ML models.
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
