import React, { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import Button from '@/components/Button';
import PriceGraph from '@/components/PriceGraph';
import Slider from '@/components/Slider';

interface FloatingText {
    id: number;
    text: string;
    color: string;
    x: number;
    y: number;
}

type TimeRange = '1D' | '5D' | '1W' | '1M' | 'ALL';
type DetailTab = 'CHART' | 'INFO';

export default function MarketOverview() {
    const { gameState, user, buyCoin, sellCoin, portfolio, gameTime } = useGame(); // Add gameTime
    const [selectedCoinId, setSelectedCoinId] = useState<string | null>(gameState.coins[0]?.id || null);

    // Trading State
    const [tradeMode, setTradeMode] = useState<'BUY' | 'SELL'>('BUY');
    const [tradePercent, setTradePercent] = useState<number>(0);
    const [tradeAmount, setTradeAmount] = useState<number>(0);

    // Visual Effects State
    const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);

    // Chart State
    const [timeRange, setTimeRange] = useState<TimeRange>('ALL');
    const [activeTab, setActiveTab] = useState<DetailTab>('CHART');

    const selectedCoin = gameState.coins.find(c => c.id === selectedCoinId);
    const holding = selectedCoin ? portfolio[selectedCoin.id] : null;

    // Reset trade state when coin or mode changes
    useEffect(() => {
        setTradePercent(0);
        setTradeAmount(0);
    }, [selectedCoinId, tradeMode]);

    // Update amount when percent changes
    useEffect(() => {
        if (!selectedCoin || !user) return;

        if (tradeMode === 'BUY') {
            const maxBuyable = Math.floor(user.money / selectedCoin.price);
            setTradeAmount(Math.floor(maxBuyable * (tradePercent / 100)));
        } else {
            const maxSellable = holding?.amount || 0;
            setTradeAmount(maxSellable * (tradePercent / 100));
        }
    }, [tradePercent, selectedCoin, user, holding, tradeMode]);

    const triggerEffect = (text: string, color: string, x: number, y: number) => {
        const newEffect = {
            id: Date.now(),
            text,
            color,
            x: x,
            y: y
        };
        setFloatingTexts(prev => [...prev, newEffect]);
        setTimeout(() => {
            setFloatingTexts(prev => prev.filter(e => e.id !== newEffect.id));
        }, 5000);
    };

    const handleTrade = (e?: React.SyntheticEvent | MouseEvent) => {
        if (!selectedCoin || tradeAmount <= 0) return;

        // Determine coordinates for effect
        let clientX = window.innerWidth / 2;
        let clientY = window.innerHeight / 2;

        if (e && 'clientX' in e) {
            clientX = (e as React.MouseEvent).clientX;
            clientY = (e as React.MouseEvent).clientY;
        }

        if (tradeMode === 'BUY') {
            buyCoin(selectedCoin.id, tradeAmount);
            triggerEffect(`+${tradeAmount} ${selectedCoin.symbol}`, 'var(--color-up)', clientX, clientY);
        } else {
            // Calculate Profit
            const avgPrice = holding?.averageBuyPrice || 0;
            const sellPrice = selectedCoin.price;
            const profitPerCoin = sellPrice - avgPrice;
            const totalProfit = profitPerCoin * tradeAmount;
            const profitRate = avgPrice > 0 ? (profitPerCoin / avgPrice) * 100 : 0;

            const isGain = totalProfit >= 0;
            const color = isGain ? 'var(--color-up)' : 'var(--color-down)';
            const sign = isGain ? '+' : '';

            sellCoin(selectedCoin.id, tradeAmount);
            triggerEffect(`${sign}${profitRate.toFixed(2)}% (${sign}${Math.floor(totalProfit).toLocaleString()} 원)`, color, clientX, clientY);
        }
        setTradePercent(0);
    };

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault(); // Prevent scrolling for Space
                handleTrade(e as any); // Cast to suit the flexible handler
            } else if (e.key === '1') {
                setTradeMode('BUY');
            } else if (e.key === '2') {
                setTradeMode('SELL');
            } else if (e.key === '+' || e.key === '=') { // + needs Shift usually, = is unshifted +
                setTradePercent(prev => Math.min(100, prev + 10));
            } else if (e.key === '-' || e.key === '_') {
                setTradePercent(prev => Math.max(0, prev - 10));
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedCoin, tradeAmount, tradeMode]); // Dependencies are crucial here

    const getMaxAmount = () => {
        if (!selectedCoin || !user) return 0;
        if (tradeMode === 'BUY') return Math.floor(user.money / selectedCoin.price);
        return holding?.amount || 0;
    };

    // Filter History based on TimeRange
    const getFilteredHistory = () => {
        if (!selectedCoin) return [];
        const fullHistory = selectedCoin.history;
        const total = fullHistory.length;

        let limit = 0; // 0 means ALL
        switch (timeRange) {
            case '1D':
                // Calculate ticks passed in current day
                // Day duration 300s, tick 3s => 100 ticks max
                const totalTicks = 100;
                const ticksPassed = Math.floor((300 - gameTime.timeLeft) / 3);
                // Ensure at least 1 point
                limit = Math.max(1, ticksPassed);
                break;
            case '5D': limit = 500; break;
            case '1W': limit = 700; break;
            case '1M': limit = 3000; break;
            case 'ALL': limit = 0; break;
        }

        if (limit === 0) return fullHistory;

        return fullHistory.slice(Math.max(0, total - limit));
    };

    const getMaxDataPoints = () => {
        switch (timeRange) {
            case '1D': return 100;
            case '5D': return 500;
            case '1W': return 700;
            case '1M': return 3000;
            default: return undefined; // Auto for ALL
        }
    }

    const renderTimeRangeButton = (range: TimeRange, label: string) => (
        <button
            onClick={() => setTimeRange(range)}
            style={{
                background: timeRange === range ? 'var(--color-accent)' : 'transparent',
                color: timeRange === range ? '#000' : 'var(--text-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '0.8rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontWeight: timeRange === range ? 'bold' : 'normal'
            }}
        >
            {label}
        </button>
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Overlay for Effects */}
            {floatingTexts.map(ft => (
                <div key={ft.id} style={{
                    position: 'fixed',
                    left: ft.x,
                    top: ft.y,
                    color: ft.color,
                    fontWeight: 'bold',
                    fontSize: '1.2rem',
                    pointerEvents: 'none',
                    animation: 'slideUpFade 5s forwards',
                    zIndex: 9999,
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                }}>
                    {ft.text}
                </div>
            ))}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                {gameState.coins.map(coin => {
                    const isUp = coin.price >= coin.previousPrice;
                    return (
                        <div
                            key={coin.id}
                            onClick={() => setSelectedCoinId(coin.id)}
                            style={{
                                backgroundColor: 'var(--bg-panel)',
                                padding: '1rem',
                                borderRadius: '8px',
                                border: selectedCoinId === coin.id ? '2px solid var(--color-accent)' :
                                    (portfolio[coin.id]?.amount > 0 ? '1px solid var(--color-up)' : '1px solid var(--border-color)'),
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                position: 'relative' // For badge
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: 'bold' }}>{coin.name} ({coin.symbol})</span>
                                <span style={{ color: isUp ? 'var(--color-up)' : 'var(--color-down)' }}>
                                    {isUp ? '▲' : '▼'}
                                </span>
                            </div>
                            <div style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>
                                {coin.price.toLocaleString('ko-KR', { maximumFractionDigits: 2 })} 원
                            </div>
                            {portfolio[coin.id]?.amount > 0 && (
                                <div style={{
                                    fontSize: '0.8rem',
                                    color: 'var(--color-accent)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginTop: '0.5rem',
                                    borderTop: '1px solid #333',
                                    paddingTop: '0.3rem'
                                }}>
                                    <span>보유: {portfolio[coin.id].amount.toFixed(4)}</span>
                                    <span>({portfolio[coin.id].amount * coin.price > 0 ? '+' : ''}{Math.floor((coin.price - portfolio[coin.id].averageBuyPrice) / portfolio[coin.id].averageBuyPrice * 100)}%)</span>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {selectedCoin && (
                <div style={{ backgroundColor: 'var(--bg-panel)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <h2 style={{ margin: 0 }}>{selectedCoin.name} ({selectedCoin.symbol})</h2>
                            <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
                                {selectedCoin.traits?.map((trait, idx) => (
                                    <span key={idx} style={{ fontSize: '0.7rem', backgroundColor: '#333', padding: '2px 6px', borderRadius: '4px', color: '#ccc' }}>
                                        #{trait}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{ display: 'flex', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                <button
                                    onClick={() => setActiveTab('CHART')}
                                    style={{
                                        padding: '8px 16px',
                                        background: activeTab === 'CHART' ? 'var(--color-accent)' : 'transparent',
                                        color: activeTab === 'CHART' ? '#000' : '#fff',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    차트
                                </button>
                                <button
                                    onClick={() => setActiveTab('INFO')}
                                    style={{
                                        padding: '8px 16px',
                                        background: activeTab === 'INFO' ? 'var(--color-accent)' : 'transparent',
                                        color: activeTab === 'INFO' ? '#000' : '#fff',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontWeight: 'bold'
                                    }}
                                >
                                    정보/뉴스
                                </button>
                            </div>
                        </div>
                    </div>

                    {activeTab === 'CHART' ? (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '5px', marginBottom: '0.5rem' }}>
                                {renderTimeRangeButton('1D', 'Day')}
                                {renderTimeRangeButton('1W', 'Week')}
                                {renderTimeRangeButton('1M', 'Month')}
                                {renderTimeRangeButton('ALL', 'All')}
                            </div>

                            {/* Graph Section */}
                            <div style={{ marginBottom: '1rem', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '10px', backgroundColor: '#0a0b10' }}>
                                {selectedCoin.history.length > 0 ? (
                                    <PriceGraph
                                        history={getFilteredHistory()}
                                        maxDataPoints={getMaxDataPoints()}
                                        averageBuyPrice={holding?.averageBuyPrice}
                                        color={selectedCoin.price >= selectedCoin.previousPrice ? '#00ff9d' : '#ff0055'}
                                    />
                                ) : (
                                    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
                                        데이터 수집 중...
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div style={{ marginBottom: '1rem', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '1rem', backgroundColor: '#0a0b10', minHeight: '300px' }}>
                            <h3 style={{ marginTop: 0, borderBottom: '1px solid #333', paddingBottom: '0.5rem' }}>코인 정보</h3>
                            <p style={{ lineHeight: '1.6', color: '#ccc' }}>
                                {selectedCoin.description || "정보가 없습니다."}
                            </p>

                            <h3 style={{ marginTop: '1.5rem', borderBottom: '1px solid #333', paddingBottom: '0.5rem' }}>최근 뉴스</h3>
                            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                {selectedCoin.newsHistory && selectedCoin.newsHistory.length > 0 ? (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                        {selectedCoin.newsHistory.map((news, idx) => (
                                            <li key={idx} style={{ marginBottom: '0.8rem', paddingBottom: '0.8rem', borderBottom: '1px solid #222' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                                                    <span style={{ fontWeight: 'bold' }}>{news.headline}</span>
                                                    <span style={{ fontSize: '0.8rem', color: '#666' }}>{news.date}</span>
                                                </div>
                                                <div style={{
                                                    fontSize: '0.8rem', color:
                                                        news.risk === 'MOON' ? 'var(--color-up)' :
                                                            news.risk === 'CRASH' ? 'var(--color-down)' :
                                                                news.risk === 'HIGH' ? '#ffaa00' : '#888'
                                                }}>
                                                    {news.effectDescription}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div style={{ color: '#666', fontStyle: 'italic', padding: '1rem 0' }}>아직 관련 뉴스가 없습니다.</div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Info Section */}
                    {activeTab === 'CHART' && (
                        <div style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                                <div>보유량: <span style={{ color: '#fff' }}>{holding?.amount.toFixed(4) || 0} {selectedCoin.symbol}</span></div>
                                <div>평단가: <span style={{ color: '#fff' }}>{holding?.averageBuyPrice.toLocaleString('ko-KR', { maximumFractionDigits: 0 }) || 0} 원</span></div>
                                <div>평가금액: <span style={{ color: '#fff' }}>{((holding?.amount || 0) * selectedCoin.price).toLocaleString('ko-KR', { maximumFractionDigits: 0 })} 원</span></div>
                                <div>수익률:
                                    <span style={{ color: holding ? (((selectedCoin.price - holding.averageBuyPrice) / holding.averageBuyPrice) > 0 ? 'var(--color-up)' : 'var(--color-down)') : '#fff', fontWeight: 'bold', marginLeft: '0.5rem' }}>
                                        {holding ? (((selectedCoin.price - holding.averageBuyPrice) / holding.averageBuyPrice) * 100).toFixed(2) : 0}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Trading Section - New Slider UI */}
                    <div style={{ padding: '0 0.5rem' }}>
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                            <button
                                onClick={() => setTradeMode('BUY')}
                                style={{
                                    flex: 1,
                                    padding: '0.8rem',
                                    borderRadius: '4px',
                                    backgroundColor: tradeMode === 'BUY' ? 'var(--color-up)' : 'var(--bg-panel-hover)',
                                    color: tradeMode === 'BUY' ? '#000' : 'var(--text-secondary)',
                                    fontWeight: 'bold',
                                    transition: 'all 0.2s',
                                    border: '1px solid var(--border-color)'
                                }}
                            >
                                매수 (Buy)
                            </button>
                            <button
                                onClick={() => setTradeMode('SELL')}
                                style={{
                                    flex: 1,
                                    padding: '0.8rem',
                                    borderRadius: '4px',
                                    backgroundColor: tradeMode === 'SELL' ? 'var(--color-down)' : 'var(--bg-panel-hover)',
                                    color: tradeMode === 'SELL' ? '#fff' : 'var(--text-secondary)',
                                    fontWeight: 'bold',
                                    transition: 'all 0.2s',
                                    border: '1px solid var(--border-color)'
                                }}
                            >
                                매도 (Sell)
                            </button>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                <span>0%</span>
                                <span>50%</span>
                                <span>100%</span>
                            </div>
                            <Slider
                                value={tradePercent}
                                onChange={(e) => setTradePercent(Number(e.target.value))}
                                min={0}
                                max={100}
                                style={{ marginBottom: '0.5rem' }}
                            />
                            <div style={{ textAlign: 'center', marginTop: '0.5rem', fontWeight: 'bold', color: 'var(--color-accent)' }}>
                                {tradePercent}%
                            </div>
                        </div>

                        <div style={{
                            backgroundColor: 'var(--bg-app)',
                            padding: '1rem',
                            borderRadius: '8px',
                            marginBottom: '1rem',
                            border: '1px solid var(--border-color)'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span>수량</span>
                                <span>{tradeAmount.toFixed(4)} {selectedCoin.symbol}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                                <span>총액</span>
                                <span>{(tradeAmount * selectedCoin.price).toLocaleString('ko-KR', { maximumFractionDigits: 0 })} 원</span>
                            </div>
                        </div>

                        <Button
                            variant={tradeMode === 'BUY' ? 'primary' : 'danger'}
                            onClick={handleTrade}
                            disabled={tradeAmount <= 0}
                        >
                            {tradeMode === 'BUY' ? '매수하기' : '매도하기'}
                        </Button>

                        <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                            가능 수량: {getMaxAmount().toFixed(4)} {selectedCoin.symbol}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
}
