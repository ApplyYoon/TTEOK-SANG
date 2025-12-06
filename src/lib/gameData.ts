import { Coin, Investment, NewsItem } from '@/types/game';

export const INITIAL_COINS: Coin[] = [
    { id: '1', name: '비트클론', symbol: 'BTC', price: 50000, previousPrice: 50000, history: [], volatility: 0.02 },
    { id: '2', name: '이더리움', symbol: 'ETH', price: 3000, previousPrice: 3000, history: [], volatility: 0.03 },
    { id: '3', name: '도지밈', symbol: 'DOGE', price: 0.5, previousPrice: 0.5, history: [], volatility: 0.1 },
    { id: '4', name: '리플X', symbol: 'XRP', price: 1.2, previousPrice: 1.2, history: [], volatility: 0.05 },
    { id: '5', name: '솔라나V', symbol: 'SOL', price: 100, previousPrice: 100, history: [], volatility: 0.06 },
];

export const INITIAL_INVESTMENTS: Investment[] = [
    { id: '1', name: '레모네이드 가판대', type: 'COMPANY', cost: 1000, revenuePerTick: 5, riskFactor: 0.1 },
    { id: '2', name: '동네 카페', type: 'COMPANY', cost: 50000, revenuePerTick: 50, riskFactor: 0.2 },
    { id: '3', name: 'IT 스타트업', type: 'COMPANY', cost: 500000, revenuePerTick: 800, riskFactor: 0.6 },
    { id: '4', name: '소형 아파트', type: 'REAL_ESTATE', cost: 200000, revenuePerTick: 100, riskFactor: 0.05 },
    { id: '5', name: '강남 빌딩', type: 'REAL_ESTATE', cost: 10000000, revenuePerTick: 15000, riskFactor: 0.1 },
];

export const NEWS_EVENTS: NewsItem[] = [
    { id: '1', headline: "날씨가 좋습니다. 시장이 평온합니다.", risk: "LOW", effectDescription: "변동성 낮음, 안정적 성장 예상." },
    { id: '2', headline: "국제 정세가 불안정합니다.", risk: "MEDIUM", effectDescription: "변동성 보통." },
    { id: '3', headline: "대형 거래소 해킹 의혹!", risk: "HIGH", effectDescription: "높은 변동성, 가격 급등락 주의." },
    { id: '4', headline: "가상화폐 규제 법안 발표 임박.", risk: "CRASH", effectDescription: "가격 폭락 가능성 매우 높음." },
    { id: '5', headline: "블록체인 기술의 혁명적 발전!", risk: "MOON", effectDescription: "가격 폭등 가능성 매우 높음." },
];
