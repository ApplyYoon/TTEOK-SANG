export type MarketRisk = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRASH' | 'MOON';

export interface Coin {
    id: string;
    name: string;
    symbol: string;
    price: number;
    previousPrice: number;
    history: number[]; // Keep last 20 price points for graph
    volatility: number; // Inherited from coin nature + current market risk
}

export interface NewsItem {
    id: string;
    headline: string;
    risk: MarketRisk;
    effectDescription: string;
}

export interface Investment {
    id: string;
    name: string;
    type: 'REAL_ESTATE' | 'COMPANY';
    cost: number;
    revenuePerTick: number; // Passive income
    riskFactor: number; // Chance of failure or bad event
}

export interface PortfolioItem {
    coinId: string;
    amount: number;
    averageBuyPrice: number;
}

export interface GameState {
    marketRisk: MarketRisk;
    news: NewsItem | null;
    coins: Coin[];
    investments: Investment[];
}
