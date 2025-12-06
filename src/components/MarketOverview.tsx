import React, { useState, useEffect } from 'react';
import { useGame } from '@/context/GameContext';
import Button from '@/components/Button';
import PriceGraph from '@/components/PriceGraph';
import Slider from '@/components/Slider';

export default function MarketOverview() {
    const { gameState, user, buyCoin, sellCoin, portfolio } = useGame();
    const [selectedCoinId, setSelectedCoinId] = useState<string | null>(gameState.coins[0]?.id || null);

    // Trading State
    const [tradeMode, setTradeMode] = useState<'BUY' | 'SELL'>('BUY');
    const [tradePercent, setTradePercent] = useState<number>(0);
    const [tradeAmount, setTradeAmount] = useState<number>(0);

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
            setTradeAmount(maxSellable * (tradePercent / 100)); // Allow decimals for selling?
        }
    }, [tradePercent, selectedCoin, user, holding, tradeMode]);

    const handleTrade = () => {
        if (!selectedCoin || tradeAmount <= 0) return;

        if (tradeMode === 'BUY') {
            buyCoin(selectedCoin.id, tradeAmount);
        } else {
            sellCoin(selectedCoin.id, tradeAmount);
        }
        setTradePercent(0); // Reset after trade
    };

    const getMaxAmount = () => {
        if (!selectedCoin || !user) return 0;
        if (tradeMode === 'BUY') return Math.floor(user.money / selectedCoin.price);
        return holding?.amount || 0;
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                                border: selectedCoinId === coin.id ? '2px solid var(--color-accent)' : '1px solid var(--border-color)',
                                cursor: 'pointer',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: 'bold' }}>{coin.name} ({coin.symbol})</span>
                                <span style={{ color: isUp ? 'var(--color-up)' : 'var(--color-down)' }}>
                                    {isUp ? '▲' : '▼'}
                                </span>
                            </div>
                            <div style={{ fontSize: '1.2rem' }}>
                                {coin.price.toLocaleString('ko-KR', { maximumFractionDigits: 2 })} 원
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedCoin && (
                <div style={{ backgroundColor: 'var(--bg-panel)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                    <h2 style={{ marginBottom: '1rem' }}>{selectedCoin.name} ({selectedCoin.symbol}) 거래</h2>

                    {/* Graph Section */}
                    <div style={{ marginBottom: '1rem', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '10px', backgroundColor: '#0a0b10' }}>
                        {selectedCoin.history.length > 0 ? (
                            <PriceGraph
                                history={selectedCoin.history}
                                averageBuyPrice={holding?.averageBuyPrice}
                                color={selectedCoin.price >= selectedCoin.previousPrice ? '#00ff9d' : '#ff0055'}
                            />
                        ) : (
                            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#555' }}>
                                데이터 수집 중...
                            </div>
                        )}
                    </div>

                    {/* Info Section */}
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
