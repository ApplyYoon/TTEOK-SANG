'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import Button from '@/components/Button';
import styles from './dashboard.module.css';
import NewsTicker from '@/components/NewsTicker';
import MarketOverview from '@/components/MarketOverview';
import InvestmentsPanel from '@/components/InvestmentsPanel';
import CalendarModal from '@/components/CalendarModal';

export default function DashboardPage() {
    const { user, logout, isLoading, gameTime, incomePerSecond, skipDay } = useGame();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!isLoading && !user && mounted) {
            router.push('/login');
        }
    }, [user, isLoading, router, mounted]);

    if (!mounted || isLoading || !user) {
        return <div className="p-10 text-center">시장 데이터 불러오는 중...</div>;
    }

    // Format currency
    const formatMoney = (amount: number) => {
        return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(amount);
    };

    // Format Time (MM:SS)
    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className={styles.container}>
            <CalendarModal
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                currentDate={gameTime.date}
                history={gameTime.dailyHistory || []}
            />
            {gameTime.isDayClosing && (
                <div style={{
                    gridColumn: '1 / -1',
                    backgroundColor: 'rgba(255, 0, 85, 0.2)',
                    border: '1px solid var(--color-down)',
                    color: 'var(--color-down)',
                    padding: '0.5rem',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    borderRadius: '4px',
                    animation: 'pulse 1s infinite'
                }}>
                    ⚠️ 장 마감 1분 전! 변동성에 주의하세요! (곧 다음 날로 넘어갑니다)
                </div>
            )}

            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <div className={styles.title} style={{ marginRight: '2rem' }}>떡상 (TTEOK-SANG)</div>

                    {/* Navigation Menu */}
                    <nav style={{ display: 'flex', gap: '1rem', marginRight: 'auto' }}>
                        <div
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '0.5rem 1rem',
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                borderRadius: '8px',
                                color: '#fff',
                                fontWeight: 'bold',
                                cursor: 'default'
                            }}
                        >
                            <span>📊</span> 대시보드
                        </div>
                        <div
                            onClick={() => router.push('/investments')}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '6px',
                                padding: '0.5rem 1rem',
                                borderRadius: '8px',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s',
                            }}
                            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; }}
                            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                        >
                            <span>🏢</span> 자산 관리
                        </div>
                    </nav>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginRight: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>보유 현금</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>{formatMoney(user.money)}</span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-up)' }}>
                            +{formatMoney(incomePerSecond)} / 초
                        </div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {user.username === 'admin' && (
                        <Button
                            variant="primary"
                            onClick={skipDay}
                            style={{
                                width: 'auto',
                                backgroundColor: '#ffbf00',
                                color: '#000',
                                fontWeight: 'bold'
                            }}
                        >
                            [Admin] Skip Day
                        </Button>
                    )}
                    <Button variant="outline" onClick={logout} style={{ width: 'auto' }}>
                        로그아웃
                    </Button>
                </div>
            </header>

            <aside className={styles.newsSection}>
                <h2 className={styles.sectionTitle}>일일 브리핑</h2>
                <NewsTicker />
            </aside>

            <main className={styles.marketSection}>
                <MarketOverview />
            </main>

            <aside className={styles.investSection}>
                <InvestmentsPanel />
            </aside>
        </div>
    );
}
