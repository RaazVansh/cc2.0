import type { FrankfurterHistoricalResponse, FrankfurterLatestResponse } from '@/lib/types';

const API_BASE_URL = 'https://api.frankfurter.app';

export async function getCurrencies(): Promise<{[key: string]: string}> {
  try {
    const response = await fetch(`${API_BASE_URL}/currencies`);
    if (!response.ok) {
      throw new Error('Failed to fetch currencies');
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching currencies:', error);
    return {}; // Return empty object on error
  }
}

export async function getLatestRates(from: string, to: string | string[]): Promise<FrankfurterLatestResponse | null> {
  try {
    const toParam = Array.isArray(to) ? to.join(',') : to;
    const response = await fetch(`${API_BASE_URL}/latest?from=${from}&to=${toParam}`);
    if (!response.ok) {
      const errorData = await response.text();
      console.error('Frankfurter API Error:', errorData);
      throw new Error(`Failed to fetch latest rates: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching latest rates:', error);
    return null;
  }
}

export async function getHistoricalRates(date: string, from: string, to: string): Promise<FrankfurterHistoricalResponse | null>;
export async function getHistoricalRates(startDate: string, endDate: string, from: string, to: string): Promise<FrankfurterHistoricalResponse | null>;
export async function getHistoricalRates(
  dateOrStartDate: string,
  fromOrEndDate: string,
  toOrFromCurrency?: string,
  toCurrency?: string
): Promise<FrankfurterHistoricalResponse | null> {
  try {
    let url: string;
    if (toCurrency && toOrFromCurrency) { // Range query
      const startDate = dateOrStartDate;
      const endDate = fromOrEndDate;
      const from = toOrFromCurrency;
      const to = toCurrency;
      url = `${API_BASE_URL}/${startDate}..${endDate}?from=${from}&to=${to}`;
    } else { // Single date query
      const date = dateOrStartDate;
      const from = fromOrEndDate;
      const to = toOrFromCurrency!;
      url = `${API_BASE_URL}/${date}?from=${from}&to=${to}`;
    }
    
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.text();
      console.error('Frankfurter API Error:', errorData, url);
      throw new Error(`Failed to fetch historical rates: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching historical rates:', error);
    return null;
  }
}
