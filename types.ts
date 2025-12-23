
export interface Token {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume: string;
  marketCap: string;
  high24h: number;
  low24h: number;
  support: number;
  resistance: number;
  futuresPrice: number;
  trend: string;
}

export interface ChartDataPoint {
  time: string;
  price: number;
  volume: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
}

export enum MarketTrend {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL'
}
