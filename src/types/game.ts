export type MarketRisk = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRASH' | 'MOON';

export interface NewsItem {
    id: string;
    headline: string;
    risk: MarketRisk;
    effectDescription: string;
    targetCoinId?: string; // Optional: specific to a coin
    date: string; // YYYY-MM-DD
}

export interface Coin {
    id: string;
    name: string;
    symbol: string;
    price: number;
    previousPrice: number;
    history: number[]; // Keep last 20 price points for graph
    volatility: number; // Inherited from coin nature + current market risk
    traits: string[]; // e.g., ["대장주", "안전 자산"]
    description: string;
    newsHistory: NewsItem[]; // Store recent news specific to this coin
}

export interface Investment {
    id: string;
    name: string;
    type: 'REAL_ESTATE' | 'COMPANY';
    cost: number;
    revenuePerTick: number; // Passive income
    riskFactor: number; // Chance of failure or bad event
    description?: string; // Optional description for UI
}

export interface PortfolioItem {
    coinId: string;
    amount: number;
    averageBuyPrice: number;
}

export interface TradeRecord {
    id: string;
    date: string; // YYYY-MM-DD
    type: 'BUY' | 'SELL';
    coinSymbol: string;
    amount: number;
    price: number;
    total: number;
    fee: number;
    profit?: number;    // Only for SELL
    profitRate?: number; // Only for SELL
}

export interface GameState {
    coins: Coin[];
    marketRisk: MarketRisk;
    news: NewsItem | null;
    investments: Investment[];
}
