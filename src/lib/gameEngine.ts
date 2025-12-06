import { Coin, GameState, MarketRisk, NewsItem } from '@/types/game';
import { NEWS_EVENTS } from './gameData';

export const generateNews = (): NewsItem => {
    const randomIndex = Math.floor(Math.random() * NEWS_EVENTS.length);
    return NEWS_EVENTS[randomIndex];
};

export const updateCoinPrice = (coin: Coin, risk: MarketRisk): number => {
    let change = 0;
    const baseVolatility = coin.volatility;
    let riskMultiplier = 1;
    let trendBias = 0; // 0 = Neutral, >0 = Up, <0 = Down

    switch (risk) {
        case 'LOW':
            riskMultiplier = 0.5;
            trendBias = 0.001; // Slight upward drift
            break;
        case 'MEDIUM':
            riskMultiplier = 1;
            break;
        case 'HIGH':
            riskMultiplier = 2.5;
            break;
        case 'CRASH':
            riskMultiplier = 3;
            trendBias = -0.05; // Heavy downward pressure
            break;
        case 'MOON':
            riskMultiplier = 3;
            trendBias = 0.05; // Heavy upward pressure
            break;
    }

    // Random movement: -1.0 to 1.0
    const randomMove = (Math.random() * 2) - 1;

    // Calculate percentage change
    const percentChange = (randomMove * baseVolatility * riskMultiplier) + trendBias;

    // Calculate new price
    let newPrice = coin.price * (1 + percentChange);

    // Prevent negative prices
    if (newPrice < 0.000001) newPrice = 0.000001;

    return newPrice;
};
