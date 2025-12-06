'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { User } from '@/types/auth';
import { Coin, GameState, Investment, MarketRisk, NewsItem, PortfolioItem, TradeRecord } from '@/types/game';
import { INITIAL_COINS, INITIAL_INVESTMENTS, GENERATE_COIN_NEWS } from '@/lib/gameData';
import { generateNews, updateCoinPrice } from '@/lib/gameEngine';
import { getStoredUser, setStoredUser, logout as authLogout, login as authLogin } from '@/lib/auth';

interface GameContextType {
    user: User | null;
    gameState: GameState;
    portfolio: Record<string, PortfolioItem>;
    userInvestments: Record<string, number>;
    gameTime: {
        day: number;
        timeLeft: number; // Seconds left in current day
        isDayClosing: boolean; // True if < 60s left
        date: string; // YYYY-MM-DD
        dailyHistory: any[];
    };
    tradeHistory: TradeRecord[];
    incomePerSecond: number;
    buyCoin: (coinId: string, amount: number) => void;
    sellCoin: (coinId: string, amount: number) => void;
    buyInvestment: (investmentId: string) => void;
    login: (username: string) => void;
    logout: () => void;
    skipDay: () => void;
    isLoading: boolean;
}

const GameContext = createContext<GameContextType | null>(null);

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) throw new Error('useGame must be used within a GameProvider');
    return context;
};

// Persistence Keys
const KEY_PREFIX = 'tteok_sang_';
const DAY_DURATION = 300; // 5 minutes in seconds

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Game State
    // Increase history storage limit
    const [coins, setCoins] = useState<Coin[]>(INITIAL_COINS);
    const [risk, setRisk] = useState<MarketRisk>('LOW');
    const [news, setNews] = useState<NewsItem | null>(null);

    // Time Logic
    const [day, setDay] = useState(1);
    const [timeLeft, setTimeLeft] = useState(DAY_DURATION);

    // User Holdings
    const [portfolio, setPortfolio] = useState<Record<string, PortfolioItem>>({});
    const [userInvestments, setUserInvestments] = useState<Record<string, number>>({});

    // Daily Performance History
    const [dailyHistory, setDailyHistory] = useState<any[]>([]);
    const [tradeHistory, setTradeHistory] = useState<TradeRecord[]>([]);
    const dayStartBalanceRef = useRef<number>(0);

    // Refs for loop access
    const coinsRef = useRef(coins);
    const riskRef = useRef(risk);
    const userRef = useRef(user);
    const timeLeftRef = useRef(timeLeft);

    const dayRef = useRef(day);
    const dayEndLockRef = useRef(false);

    // Sync refs
    useEffect(() => { coinsRef.current = coins; }, [coins]);
    useEffect(() => { riskRef.current = risk; }, [risk]);
    useEffect(() => { userRef.current = user; }, [user]);
    useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);
    useEffect(() => { dayRef.current = day; }, [day]);

    // Derived State
    const incomePerSecond = React.useMemo(() => {
        let tickIncome = 0;
        Object.entries(userInvestments).forEach(([invId, count]) => {
            const inv = INITIAL_INVESTMENTS.find(i => i.id === invId);
            if (inv) {
                tickIncome += inv.revenuePerTick * count;
            }
        });
        // 1 tick = 3 seconds
        return Math.floor(tickIncome / 3);
    }, [userInvestments]);


    // Load / Save Data
    useEffect(() => {
        const loadedUser = getStoredUser();
        if (loadedUser) {
            setUser(loadedUser);
            // We load data slightly differently to handle backfill
            const raw = localStorage.getItem(`${KEY_PREFIX}data_${loadedUser.username}`);
            if (raw) {
                const data = JSON.parse(raw);
                setPortfolio(data.portfolio || {});
                setUserInvestments(data.userInvestments || {});
                setDay(data.day || 1);
                setDailyHistory(data.dailyHistory || []);
                setTradeHistory(data.tradeHistory || []); // Helper for data consistency
                if (data.coins) setCoins(data.coins);
            } else {
                // New game or no data found but user exists (shouldn't happen often)
                setTradeHistory([]);
            }
            // Set initial start balance if not set? 
            // Actually we should set it on load.
            dayStartBalanceRef.current = loadedUser.money; // Approximation for reload, or we should save "currentDayStartBalance"
        } else {
            // Clean slate
            setTradeHistory([]);
        }
        setIsLoading(false);
    }, []);

    const saveGameData = (currentUser: User) => {
        const data = {
            user: currentUser,
            portfolio,
            userInvestments,
            day,
            dailyHistory,
            coins // Save coins (includes price history)
        };
        localStorage.setItem(`${KEY_PREFIX}data_${currentUser.username}`, JSON.stringify(data));
        setStoredUser(currentUser);
    };

    const loadGameData = (username: string) => {
        const raw = localStorage.getItem(`${KEY_PREFIX}data_${username}`);
        if (raw) {
            const data = JSON.parse(raw);
            setPortfolio(data.portfolio || {});
            setUserInvestments(data.userInvestments || {});
            setDay(data.day || 1);
            setDailyHistory(data.dailyHistory || []);
            setTradeHistory(data.tradeHistory || []); // Initialize safe default
            if (data.coins) setCoins(data.coins); // Load coins
        }
    };

    // Helper
    const calculateTotalEquity = () => {
        if (!userRef.current) return 0;
        let total = userRef.current.money;
        // Add Portfolio Value
        // We need 'coins' to calculate value. coinsRef.current has latest prices.
        Object.values(portfolio).forEach(item => {
            const coin = coinsRef.current.find(c => c.id === item.coinId);
            if (coin) {
                total += item.amount * coin.price;
            }
        });
        return total;
    };

    // Date Calculation (2030)
    const getGameDate = (dayCount: number) => {
        const startDate = new Date('2030-01-01'); // Changed to 2030
        const targetDate = new Date(startDate.getTime() + (dayCount - 1) * 24 * 60 * 60 * 1000);
        const year = targetDate.getFullYear();
        const month = String(targetDate.getMonth() + 1).padStart(2, '0');
        const date = String(targetDate.getDate()).padStart(2, '0');
        return `${year}-${month}-${date}`;
    };

    // Day End Logic Function
    const handleDayEnd = () => {
        if (dayEndLockRef.current) return;
        dayEndLockRef.current = true;

        // 1. Calculate Profit for the day
        const currentEquity = calculateTotalEquity();
        const startEquity = dayStartBalanceRef.current;
        const profitRate = startEquity > 0 ? ((currentEquity - startEquity) / startEquity) * 100 : 0;

        const historyEntry = {
            date: getGameDate(day),
            day: day,
            equity: currentEquity,
            profitRate: profitRate
        };

        setDailyHistory(prev => [...prev, historyEntry]);

        // Reset Start Equity for NEXT day
        dayStartBalanceRef.current = currentEquity;

        setDay(prev => prev + 1);

        // Reset Volatility or Change it
        const newNews = generateNews();
        setNews(newNews);
        setRisk(newNews.risk);

        // Reset Timer
        setTimeLeft(DAY_DURATION);

        // Unlock after a brief delay to ensure state updates propagate and we don't double-trigger
        setTimeout(() => {
            dayEndLockRef.current = false;
        }, 500);
    };

    // Game Loop (Ticks)
    useEffect(() => {
        if (!user) return;

        // Price & Income Loop (3s)
        const tickInterval = setInterval(() => {
            // Volatility Multiplier
            const newCoins = coinsRef.current.map(coin => {
                const newPrice = updateCoinPrice(coin, riskRef.current);
                const newHistory = [...coin.history, newPrice].slice(-5000);
                return {
                    ...coin,
                    previousPrice: coin.price,
                    price: newPrice,
                    history: newHistory
                };
            });
            setCoins(newCoins);

            // Passive Income
            const totalTickIncome = Object.entries(userInvestments).reduce((acc, [invId, count]) => {
                const inv = INITIAL_INVESTMENTS.find(i => i.id === invId);
                return acc + (inv ? inv.revenuePerTick * count : 0);
            }, 0);

            if (totalTickIncome > 0 && userRef.current) {
                const updatedUser = { ...userRef.current, money: userRef.current.money + totalTickIncome };
                setUser(updatedUser);
                saveGameData(updatedUser);
            }
        }, 3000);

        // Time Loop (1s) - Purely counts down
        const timeInterval = setInterval(() => {
            setTimeLeft(prev => Math.max(0, prev - 1));

            // Coin News Trigger (10% chance per second)
            if (Math.random() < 0.1) {
                setCoins(prevCoins => {
                    const targetIndex = Math.floor(Math.random() * prevCoins.length);
                    const targetCoin = prevCoins[targetIndex];

                    const startDate = new Date('2030-01-01');
                    const dayCount = dayRef.current;
                    const targetDate = new Date(startDate.getTime() + (dayCount - 1) * 24 * 60 * 60 * 1000);
                    const year = targetDate.getFullYear();
                    const month = String(targetDate.getMonth() + 1).padStart(2, '0');
                    const dateStr = String(targetDate.getDate()).padStart(2, '0');
                    const formattedDate = `${year}-${month}-${dateStr}`;

                    const newsItem = GENERATE_COIN_NEWS(targetCoin, formattedDate);

                    const updatedCoins = [...prevCoins];
                    updatedCoins[targetIndex] = {
                        ...targetCoin,
                        newsHistory: [newsItem, ...targetCoin.newsHistory].slice(0, 50)
                    };
                    return updatedCoins;
                });
            }
        }, 1000);

        return () => {
            clearInterval(tickInterval);
            clearInterval(timeInterval);
        };
    }, [user, userInvestments]); // Removed 'day' dependency to prevent restart on day change

    // Init Day Start Balance on first load/login if 0?
    useEffect(() => {
        if (user && dayStartBalanceRef.current === 0) {
            dayStartBalanceRef.current = calculateTotalEquity();
        }
    }, [user]);

    // Actions
    const login = (username: string) => {
        const loggedInUser = authLogin(username);
        setUser(loggedInUser);
        if (loggedInUser) {
            loadGameData(loggedInUser.username);
        }
    };

    const buyCoin = (coinId: string, amount: number) => {
        if (!user) return;
        const coin = coins.find(c => c.id === coinId);
        if (!coin) return;

        const price = coin.price;
        const cost = price * amount;
        const fee = cost * 0.0005; // 0.05% Fee
        const total = cost + fee;

        if (user.money < total) {
            alert("자금이 부족합니다.");
            return;
        }

        const newUser = { ...user, money: user.money - total };
        setUser(newUser);

        setPortfolio(prev => {
            const current = prev[coinId] || { amount: 0, averageBuyPrice: 0, coinId: coinId };
            const newAmount = current.amount + amount;
            // Weighted Average Price
            const newAvgPrice = ((current.amount * current.averageBuyPrice) + cost) / newAmount;

            return {
                ...prev,
                [coinId]: {
                    ...current,
                    amount: newAmount,
                    averageBuyPrice: newAvgPrice
                }
            };
        });

        // Log Trade
        const record: TradeRecord = {
            id: Math.random().toString(36).substr(2, 9),
            date: getGameDate(day),
            type: 'BUY',
            coinSymbol: coin.symbol,
            amount,
            price,
            total: cost, // Exclude fee for pure value, or include? Usually total paid. Let's strictly track cost basis. 
            // Actually log total paid including fee for user transparency? 
            // Let's stick to cost basis for P/L.
            // Wait, "Total" in history usually means total flow.
            fee
        };
        setTradeHistory(prev => [record, ...prev]);

        saveGameData(newUser);
    };

    const sellCoin = (coinId: string, amount: number) => {
        if (!user) return;
        const coin = coins.find(c => c.id === coinId);
        if (!coin) return;

        const currentHolding = portfolio[coinId];
        if (!currentHolding || currentHolding.amount < amount) {
            alert("보유 수량이 부족합니다.");
            return;
        }

        const price = coin.price;
        const revenue = price * amount;
        const fee = revenue * 0.0005; // 0.05% Fee
        const total = revenue - fee;

        const newUser = { ...user, money: user.money + total };
        setUser(newUser);

        // Calculate Profit
        const buyCost = currentHolding.averageBuyPrice * amount;
        const profit = revenue - buyCost - fee; // Net profit after fee
        const profitRate = (buyCost > 0) ? (profit / buyCost) * 100 : 0;

        setPortfolio(prev => {
            const newAmount = currentHolding.amount - amount;
            if (newAmount <= 0) {
                const { [coinId]: _, ...rest } = prev;
                return rest;
            }
            return {
                ...prev,
                [coinId]: {
                    ...currentHolding,
                    amount: newAmount
                }
            };
        });

        // Log Trade
        const record: TradeRecord = {
            id: Math.random().toString(36).substr(2, 9),
            date: getGameDate(day),
            type: 'SELL',
            coinSymbol: coin.symbol,
            amount,
            price,
            total, // Net received
            fee,
            profit,
            profitRate
        };
        setTradeHistory(prev => [record, ...prev]);

        saveGameData(newUser);
    };

    const buyInvestment = (investmentId: string) => {
        if (!user) return;
        const inv = INITIAL_INVESTMENTS.find(i => i.id === investmentId);
        if (!inv) return;

        if (user.money < inv.cost) {
            alert("잔액이 부족합니다!");
            return;
        }

        const currentCount = userInvestments[investmentId] || 0;
        const newInvestments = { ...userInvestments, [investmentId]: currentCount + 1 };

        const newUser = { ...user, money: user.money - inv.cost };

        setUser(newUser);
        setUserInvestments(newInvestments);
        saveGameData(newUser);
    };

    const logout = () => {
        authLogout();
        setUser(null);
        window.location.href = '/login';
    };

    const skipDay = () => {
        // 1. Simulate remaining time price movements
        const ticksRemaining = Math.max(0, Math.ceil(timeLeftRef.current / 3));

        if (ticksRemaining > 0) {
            let simulatedCoins = [...coinsRef.current];
            const currentRisk = riskRef.current;

            // We can optimize this by not creating array spread every inner loop for history
            // But 100 ticks is small enough for modern JS engines.
            for (let i = 0; i < ticksRemaining; i++) {
                simulatedCoins = simulatedCoins.map(coin => {
                    const newPrice = updateCoinPrice(coin, currentRisk);
                    // Append to history
                    // We only need to slice at the very end to save performance, but let's keep it simple logic first.
                    // Doing slice every tick is O(N^2) effectively for the history array length... 
                    // History is 5000. 100 * 5000 is 500k ops. It's fine.
                    // Actually, let's optimize slightly: just push, then slice once after loop?
                    // But map returns new object. 
                    // Let's just push to a local history array.
                    return {
                        ...coin,
                        previousPrice: coin.price,
                        price: newPrice,
                        history: [...coin.history, newPrice] // Allow it to grow, slice later? No, slice now to be safe.
                    };
                });
            }

            // Final slice
            simulatedCoins = simulatedCoins.map(c => ({
                ...c,
                history: c.history.slice(-5000)
            }));

            setCoins(simulatedCoins);
            coinsRef.current = simulatedCoins; // Sync ref immediately for handleDayEnd usage

            // 2. Grant remaining passive income
            const tickIncome = Object.entries(userInvestments).reduce((acc, [invId, count]) => {
                const inv = INITIAL_INVESTMENTS.find(i => i.id === invId);
                return acc + (inv ? inv.revenuePerTick * count : 0);
            }, 0);

            const totalAddedIncome = tickIncome * ticksRemaining;
            if (totalAddedIncome > 0 && user) {
                setUser(prev => prev ? ({ ...prev, money: prev.money + totalAddedIncome }) : null);
            }
        }

        setTimeLeft(0);
    };




    // Trigger Day End when timeLeft hits 0
    useEffect(() => {
        if (timeLeft === 0) {
            handleDayEnd();
        }
    }, [timeLeft]);

    const gameDate = getGameDate(day);

    return (
        <GameContext.Provider value={{
            user,
            gameState: { coins, marketRisk: risk, news, investments: INITIAL_INVESTMENTS },
            portfolio,
            userInvestments,
            gameTime: {
                day,
                timeLeft,
                isDayClosing: timeLeft <= 60,
                date: gameDate,
                dailyHistory
            },
            tradeHistory,
            incomePerSecond,
            buyCoin,
            sellCoin,
            buyInvestment,
            login,
            logout,
            skipDay,
            isLoading
        }}>
            {children}
        </GameContext.Provider>
    );
};
