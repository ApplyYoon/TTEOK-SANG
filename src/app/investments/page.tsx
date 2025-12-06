'use client';

import React, { useMemo } from 'react';
import { useGame } from '@/context/GameContext';
import { useRouter } from 'next/navigation';
import Button from '@/components/Button';
import { INITIAL_INVESTMENTS } from '@/lib/gameData';

export default function InvestmentsPage() {
    const { gameState, user, buyInvestment, userInvestments, gameTime } = useGame();
    const router = useRouter();

    const formatMoney = (amount: number) => {
        return Math.floor(amount).toLocaleString('ko-KR') + ' 원';
    };

    // Calculate Assets
    const totalRevenuePerTick = useMemo(() => {
        let revenue = 0;
        Object.entries(userInvestments).forEach(([id, count]) => {
            const inv = INITIAL_INVESTMENTS.find(i => i.id === id);
            if (inv) revenue += inv.revenuePerTick * count;
        });
        return revenue;
    }, [userInvestments]);

    // Sort investments: Expensive ones first (Assuming Real Estate is pricey)
    const sortedInvestments = [...INITIAL_INVESTMENTS].sort((a, b) => b.cost - a.cost);
    const aptInvestment = sortedInvestments[0]; // Most expensive assumption
    const otherInvestments = sortedInvestments.slice(1);

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(180deg, #0a0a0a 0%, #111 100%)',
            color: '#fff',
            fontFamily: 'var(--font-pretendard)',
            paddingBottom: '4rem'
        }}>
            {/* Navigation Bar */}
            <div style={{
                position: 'sticky',
                top: 0,
                zIndex: 100,
                backgroundColor: 'rgba(10,10,10,0.8)',
                backdropFilter: 'blur(10px)',
                borderBottom: '1px solid rgba(255,255,255,0.1)',
                padding: '1rem 2rem'
            }}>
                <div style={{
                    maxWidth: '1200px',
                    margin: '0 auto',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>🏢</span>
                        <h1 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>자산 운용 (Assets)</h1>
                    </div>
                    <Button onClick={() => router.push('/dashboard')} variant="outline" style={{ border: '1px solid rgba(255,255,255,0.2)' }}>
                        ← 대시보드
                    </Button>
                </div>
            </div>

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>

                {/* Wealth Summary Card */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '1.5rem',
                    marginBottom: '3rem'
                }}>
                    <div className="wealth-card">
                        <div className="label">보유 현금 (Liquid Cash)</div>
                        <div className="value">{formatMoney(user?.money || 0)}</div>
                    </div>
                    <div className="wealth-card">
                        <div className="label">총 자산 가치 (Net Worth)</div>
                        <div className="value highlight">{formatMoney((user?.money || 0) + (Object.values(gameState.portfolio || {}).reduce((acc, item) => acc + (item.amount * (gameState.coins.find(c => c.id === item.coinId)?.price || 0)), 0)))}</div>
                        <div className="sub-value">코인 포함 추정치</div>
                    </div>
                    <div className="wealth-card">
                        <div className="label">총 초당 수익 (Passive Income)</div>
                        <div className="value up">+{formatMoney(totalRevenuePerTick / 3)} / sec</div>
                    </div>
                </div>

                {/* Main Feature: Premium Real Estate */}
                <section style={{ marginBottom: '4rem' }}>
                    <div style={{
                        position: 'relative',
                        borderRadius: '24px',
                        overflow: 'hidden',
                        height: '600px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                        <div style={{
                            backgroundImage: 'url("/apartment.png")',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            width: '100%',
                            height: '100%',
                            transition: 'transform 10s ease',
                        }} className="bg-animate" />

                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
                            padding: '4rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            gap: '1.5rem'
                        }}>
                            <div style={{
                                textTransform: 'uppercase',
                                letterSpacing: '2px',
                                color: 'var(--color-accent)',
                                fontWeight: 'bold',
                                fontSize: '0.9rem'
                            }}>
                                Premium Real Estate
                            </div>
                            <h2 style={{ fontSize: '3.5rem', margin: 0, lineHeight: 1.1 }}>
                                {aptInvestment.name}
                            </h2>
                            <p style={{ fontSize: '1.1rem', color: '#ccc', maxWidth: '500px', lineHeight: 1.6 }}>
                                {aptInvestment.description || "도시의 스카이라인을 소유하세요. 최고의 보안과 럭셔리한 편의시설을 갖춘 펜트하우스입니다."}
                            </p>

                            <div style={{ display: 'flex', gap: '3rem', margin: '1rem 0', borderTop: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '1.5rem 0' }}>
                                <div>
                                    <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>수익률</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--color-up)' }}>
                                        +{formatMoney(aptInvestment.revenuePerTick / 3)}/sec
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>현재 보유</div>
                                    <div style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>
                                        {userInvestments[aptInvestment.id] || 0} 채
                                    </div>
                                </div>
                            </div>

                            <Button
                                variant="primary"
                                style={{
                                    padding: '1.2rem 2.5rem',
                                    fontSize: '1.1rem',
                                    alignSelf: 'flex-start',
                                    marginTop: 'auto',
                                    borderRadius: '100px', // Pill shape
                                    background: 'linear-gradient(90deg, var(--color-accent), #00A676)'
                                }}
                                onClick={() => buyInvestment(aptInvestment.id)}
                            >
                                구매하기 &nbsp; | &nbsp; {formatMoney(aptInvestment.cost)}
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Other Investments Grid */}
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--color-accent)', paddingLeft: '1rem' }}>
                    기업 및 기타 투자 (Ventures)
                </h3>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '1.5rem'
                }}>
                    {otherInvestments.map(inv => (
                        <div key={inv.id} style={{
                            background: 'var(--bg-panel)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '16px',
                            padding: '1.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            transition: 'transform 0.2s, box-shadow 0.2s',
                            cursor: 'default'
                        }} className="investment-card">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{
                                        fontSize: '0.8rem',
                                        color: inv.type === 'COMPANY' ? '#4da6ff' : '#ffaa00',
                                        fontWeight: 'bold',
                                        marginBottom: '0.25rem',
                                        textTransform: 'uppercase'
                                    }}>
                                        {inv.type === 'COMPANY' ? 'Business' : 'Property'}
                                    </div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{inv.name}</h4>
                                </div>
                                <div style={{
                                    background: 'rgba(255,255,255,0.05)',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '4px',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold'
                                }}>
                                    x{userInvestments[inv.id] || 0}
                                </div>
                            </div>

                            <p style={{ fontSize: '0.9rem', color: '#888', margin: 0, lineHeight: 1.4, flex: 1 }}>
                                {inv.description}
                            </p>

                            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
                                <div>
                                    <div style={{ fontSize: '0.8rem', color: '#666' }}>수익/초</div>
                                    <div style={{ color: 'var(--color-up)', fontWeight: 'bold' }}>
                                        +{formatMoney(inv.revenuePerTick / 3)}
                                    </div>
                                </div>
                                <Button
                                    onClick={() => buyInvestment(inv.id)}
                                    style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
                                    variant="outline"
                                >
                                    구매 {formatMoney(inv.cost)}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <style jsx global>{`
                .wealth-card {
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.05);
                    border-radius: 16px;
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .wealth-card .label {
                    color: #888;
                    font-size: 0.9rem;
                }
                .wealth-card .value {
                    font-size: 1.8rem;
                    font-weight: bold;
                    letter-spacing: -0.5px;
                }
                .wealth-card .value.highlight {
                    color: #fff;
                    text-shadow: 0 0 20px rgba(255,255,255,0.2);
                }
                .wealth-card .value.up {
                    color: var(--color-up);
                }
                .wealth-card .sub-value {
                    font-size: 0.8rem;
                    color: #555;
                }
                
                @keyframes slowZoom {
                    0% { transform: scale(1); }
                    100% { transform: scale(1.05); }
                }
                .bg-animate {
                    animation: slowZoom 20s infinite alternate linear;
                }

                .investment-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 10px 20px rgba(0,0,0,0.3);
                    border-color: rgba(255,255,255,0.2) !important;
                }
            `}</style>
        </div>
    );
}
