export interface Currency {
  code: string;
  name: string;
  symbol?: string; // Added symbol, optional for currencies not in our static list
}

export interface FrankfurterRate {
  [currencyCode: string]: number;
}

export interface FrankfurterLatestResponse {
  amount: number;
  base: string;
  date: string;
  rates: FrankfurterRate;
}

export interface FrankfurterHistoricalResponse {
  amount: number;
  base: string;
  start_date: string;
  end_date: string;
  rates: {
    [date: string]: FrankfurterRate;
  };
}

export interface FavoritePair {
  id: string;
  from: string;
  to: string;
}

export interface HistoricalDataPoint {
  date: string;
  rate: number;
}
